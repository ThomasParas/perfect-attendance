import { CLASSMATES, OPENING } from "../content/common";
import { BAD_ENDING, TRUE_ENDING } from "../content/endings";
import { HINT_COUNT, TILES, WRONG_NAME, WRONG_WORD } from "../content/finalExam";
import { ROLL_CALL, WRONG_LINE } from "../content/library";
import { ROOM_ORDER, ROOMS } from "../content/rooms";
import { violations } from "./rules";
import type { Change, Cue, GameEvent, GameState, RoomId, Speaker, Variant, View } from "./types";

const MAX_STEPS = 4;
const MAX_SMILE = 5;

export function initialState(): GameState {
  return {
    room: "attendance",
    variant: "A",
    beatIndex: 0,
    view: "down",
    depth: 0,
    smile: 1,
    hostSteps: 0,
    hintsShown: 0,
    misplaced: [],
    attempts: {},
    phase: "contentNote",
    segment: "opening",
    cueIndex: 0,
    lookIndex: 0,
    stage: "room",
    scene: [],
    pending: [],
    hostStepsBeat: null,
    brokenRuleId: null,
    missed: [],
    feedback: [],
    register: [],
    faded: [],
    sheets: { attendance: "A", library: "A", dismissal: "A", finalExam: "A" },
  };
}

export function scriptOf(s: GameState): Cue[] {
  switch (s.segment) {
    case "opening":
      return OPENING;
    case "room":
      return ROOMS[s.room].script[s.variant];
    case "trueEnding":
      return TRUE_ENDING;
    case "badEnding":
      return BAD_ENDING;
  }
}

export function currentCue(s: GameState): Cue | undefined {
  return scriptOf(s)[s.cueIndex];
}

/** The view the script is waiting for, so the UI can point at the right button. */
export function wantedView(s: GameState): View | null {
  const cue = currentCue(s);
  if (s.phase !== "playing" || !cue) return null;
  if (cue.kind === "look") {
    const step = cue.steps[s.lookIndex];
    if (step !== s.view) return step;
    // Already looking there, but the change is waiting for them to look away.
    return step === "up" ? "down" : "up";
  }
  const onTheDesk = cue.kind === "evidence" || cue.kind === "register" || cue.kind === "lastLine";
  return onTheDesk && s.view !== "down" ? "down" : null;
}

/** What a word written beside Wren's name does. */
export function judgeWord(word: string): "absent" | "present" | null {
  const clean = word.trim().toLowerCase();
  return clean === "absent" || clean === "present" ? clean : null;
}

export function reduce(s: GameState, event: GameEvent): GameState {
  if (event.type === "CONTINUE") {
    if (s.phase === "contentNote") return { ...s, phase: "title" };
    if (s.phase === "title") return run({ ...s, phase: "playing" });
    if (s.phase === "failure") return enterRoom(s, s.room, s.variant === "A" ? "B" : "A", "down");
  }
  const cue = currentCue(s);
  if (s.phase !== "playing" || !cue) return s;

  switch (event.type) {
    case "CONTINUE":
      return cue.kind === "line" ? advance(s) : s;
    case "PAUSE_OVER":
      return cue.kind === "pause" ? advance(s) : s;
    case "LOOK":
      return s.stage === "room" && event.view !== s.view ? lookAt(s, event.view) : s;
    case "ACT":
      return cue.kind === "beat" ? act(s, cue.beatId, event.actionId) : s;
    case "PICK_LINE":
      if (cue.kind !== "evidence" || !ROLL_CALL.includes(event.name)) return s;
      return event.name === cue.answer
        ? completeBeat(attempt(s, cue.beatId))
        : miss(s, cue.beatId, WRONG_LINE);
    case "PLACE_NAME":
      return cue.kind === "register" ? placeName(s, cue.beatId, event.name) : s;
    case "READ_NAME":
      return cue.kind === "register" ? readName(s, event.name) : s;
    case "WRITE_WORD":
      return cue.kind === "lastLine" ? writeWord(s, cue.beatId, event.word) : s;
    case "FIND_NOTE":
      return cue.kind === "lastLine" && s.hintsShown < HINT_COUNT ? { ...nextHint(s), feedback: [] } : s;
    case "END_CHOICE":
      if (cue.kind !== "endChoice") return s;
      return event.choice === "results" ? { ...s, phase: "results" } : backToLastLine(s);
  }
}

// ---- Script ----

function advance(s: GameState): GameState {
  return run({ ...s, cueIndex: s.cueIndex + 1, lookIndex: 0, feedback: [] });
}

/** Moves through the script until it needs something from the player. */
function run(state: GameState): GameState {
  let s = applyPending(state);
  for (;;) {
    const cue = currentCue(s);
    if (!cue) {
      if (s.segment === "trueEnding") return { ...s, phase: "results" };
      if (s.segment === "room") return nextRoom(s);
      s = { ...s, segment: "room", cueIndex: 0, lookIndex: 0 };
    } else if (cue.kind === "change") {
      s = { ...s, cueIndex: s.cueIndex + 1 };
      s = cue.change.now
        ? applyChange(s, cue.change)
        : applyPending({ ...s, pending: [...s.pending, cue.change] });
    } else if (cue.kind === "stage") {
      s = { ...s, cueIndex: s.cueIndex + 1, stage: cue.stage };
    } else if (cue.kind === "look") {
      const seen = cue.steps[s.lookIndex] === s.view && !s.pending.some((c) => c.view === s.view);
      if (!seen) return s;
      const done = s.lookIndex + 1 === cue.steps.length;
      s = done ? { ...s, cueIndex: s.cueIndex + 1, lookIndex: 0 } : { ...s, lookIndex: s.lookIndex + 1 };
    } else {
      return s;
    }
  }
}

function startSegment(s: GameState, segment: "trueEnding" | "badEnding"): GameState {
  return run({ ...s, segment, cueIndex: 0, lookIndex: 0, feedback: [] });
}

// ---- Rooms ----

function nextRoom(s: GameState): GameState {
  const room = ROOM_ORDER[ROOM_ORDER.indexOf(s.room) + 1];
  // Every room's script ends as the player looks up, so she can take her place unseen.
  return enterRoom({ ...s, smile: grow(s.smile), hostSteps: 0 }, room, "A", s.view);
}

/** The start of a room, whether arriving or returning after a failure. */
function enterRoom(s: GameState, id: RoomId, variant: Variant, view: View): GameState {
  const room = ROOMS[id];
  return run({
    ...s,
    phase: "playing",
    room: id,
    variant,
    view,
    segment: "room",
    cueIndex: 0,
    lookIndex: 0,
    beatIndex: 0,
    misplaced: room.misplaced,
    scene: room.scene[variant],
    pending: [],
    register: [],
    faded: [],
    feedback: [],
    sheets: { ...s.sheets, [id]: variant },
    // After a failure hostSteps is left alone: she may not move while the
    // player looks down. The next look up finds her at the front.
    hostStepsBeat: view === "down" ? null : 0,
    brokenRuleId: null,
  });
}

const grow = (smile: number) => Math.min(MAX_SMILE, smile + 1);

// ---- Looking ----

/** Applies every waiting change except those in the view being looked at. */
function applyPending(s: GameState): GameState {
  const ready = s.pending.filter((c) => c.view !== s.view);
  if (ready.length === 0) return s;
  return ready.reduce(applyChange, { ...s, pending: s.pending.filter((c) => c.view === s.view) });
}

function applyChange(s: GameState, change: Change): GameState {
  if ("show" in change) return { ...s, scene: [...s.scene, change.show] };
  if ("hide" in change) return { ...s, scene: s.scene.filter((p) => p !== change.hide) };
  if ("misplace" in change) return { ...s, misplaced: [...s.misplaced, change.misplace] };
  return { ...s, misplaced: s.misplaced.filter((n) => n !== change.restore) };
}

function lookAt(s: GameState, view: View): GameState {
  return run({ ...(s.view === "down" ? stepCloser(s) : s), view });
}

/** She moves only as the player looks up from the page, at most four steps per beat. */
function stepCloser(s: GameState): GameState {
  if (!s.scene.includes("substitute")) return s;
  // The first look of the room finds her at the front.
  if (s.hostStepsBeat === null) return { ...s, hostSteps: 0, hostStepsBeat: s.beatIndex };
  const soFar = s.hostStepsBeat === s.beatIndex ? s.hostSteps : 0;
  return { ...s, hostSteps: Math.min(MAX_STEPS, soFar + 1), hostStepsBeat: s.beatIndex };
}

// ---- Beats ----

function attempt(s: GameState, beatId: string): GameState {
  return { ...s, attempts: { ...s.attempts, [beatId]: (s.attempts[beatId] ?? 0) + 1 } };
}

/** A wrong answer. On its own this costs nothing; only `act` turns it into a failure. */
function miss(s: GameState, beatId: string, reply?: string): GameState {
  return {
    ...attempt(s, beatId),
    missed: s.missed.includes(beatId) ? s.missed : [...s.missed, beatId],
    feedback: reply ? [{ text: reply }] : [],
  };
}

function completeBeat(s: GameState): GameState {
  return advance({ ...s, beatIndex: s.beatIndex + 1 });
}

function act(s: GameState, beatId: string, actionId: string): GameState {
  const room = ROOMS[s.room];
  const beat = room.beats[s.variant].find((b) => b.id === beatId);
  if (!beat?.actions.some((a) => a.id === actionId)) return s;

  const [broken] = violations(room.rules[s.variant], beat, actionId);
  if (!broken) return completeBeat(attempt(s, beatId));
  return {
    ...miss(s, beatId),
    phase: "failure",
    brokenRuleId: broken.id,
    depth: s.depth + 1,
    smile: grow(s.smile),
  };
}

function placeName(s: GameState, beatId: string, name: string): GameState {
  const used = s.faded.includes(name) || s.register.some((r) => r.name === name);
  if (!TILES.includes(name) || used) return s;
  if (!CLASSMATES.includes(name)) return { ...miss(s, beatId, WRONG_NAME), faded: [...s.faded, name] };
  return { ...attempt(s, beatId), register: [...s.register, { name, marked: false }], feedback: [] };
}

function readName(s: GameState, name: string): GameState {
  if (!s.register.some((r) => r.name === name && !r.marked)) return s;
  const register = s.register.map((r) => (r.name === name ? { name, marked: true } : r));
  const next = applyPending({ ...s, register, pending: [...s.pending, { view: "left", restore: name }] });
  const complete = register.length === CLASSMATES.length && register.every((r) => r.marked);
  // The last voice still answers as the final line opens.
  return {
    ...(complete ? completeBeat(next) : next),
    feedback: [{ speaker: name.toUpperCase() as Speaker, text: "Present." }],
  };
}

function writeWord(s: GameState, beatId: string, word: string): GameState {
  if (word.trim() === "") return s;
  switch (judgeWord(word)) {
    case "absent":
      return startSegment({ ...attempt(s, beatId), smile: grow(s.smile) }, "trueEnding");
    case "present":
      return startSegment(miss(s, beatId), "badEnding");
    case null:
      return nextHint(miss(s, beatId, WRONG_WORD));
  }
}

function nextHint(s: GameState): GameState {
  return { ...s, hintsShown: Math.min(HINT_COUNT, s.hintsShown + 1) };
}

function backToLastLine(s: GameState): GameState {
  const cueIndex = ROOMS.finalExam.script[s.variant].findIndex((c) => c.kind === "lastLine");
  return nextHint({ ...s, segment: "room", stage: "room", view: "down", cueIndex, lookIndex: 0, feedback: [] });
}
