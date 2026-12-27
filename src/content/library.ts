import type { Action, Beat, Cue, Prop, Room, Rule } from "../engine/types";

// Room 2. Section 5.2 text. Final: do not edit without changing spec.md.

interface Facts {
  lampLit: boolean;
  bookRequested: boolean; // someone is asking aloud for Wren's book
  whisper: "open" | "stayClosed" | null; // what the whisper wants
}

interface Effect {
  handsOver?: boolean;
  opens?: boolean;
  obeysWhisper?: boolean;
}

const EFFECTS: Record<string, Effect> = {
  handOver: { handsOver: true },
  refuseClosed: {},
  refuseOpen: { opens: true },
  openBook: { opens: true },
  ignoreWhisper: {},
  obeyWhisper: { obeysWhisper: true },
};

const closedUnlessLit: Rule<Facts> = {
  id: "1",
  text: "All books must stay closed unless the lamp is lit.",
  violatedBy: (action, facts) => Boolean(EFFECTS[action].opens) && !facts.lampLit,
};

const closedWhileLit: Rule<Facts> = {
  id: "1",
  text: "All books must stay closed while the lamp is lit.",
  violatedBy: (action, facts) => Boolean(EFFECTS[action].opens) && facts.lampLit,
};

const refuse: Rule<Facts> = {
  id: "2",
  text: "Refuse anyone who asks aloud for the book with your name on it.",
  violatedBy: (action, facts) => facts.bookRequested && Boolean(EFFECTS[action].handsOver),
};

// The clock is stopped at 2:17, so it never strikes and this rule never ends.
const ignoreWhispers: Rule<Facts> = {
  id: "3",
  text: "Every whisper must be ignored until the clock strikes.",
  violatedBy: (action, facts) =>
    facts.whisper !== null &&
    Boolean(EFFECTS[action].obeysWhisper || (EFFECTS[action].opens && facts.whisper === "open")),
};

const OPEN: Action = { id: "openBook", label: "Open the book" };
const OBEY: Action = { id: "obeyWhisper", label: "Do as the whisper says" };

const refusal = (lampLit: boolean): Beat<Facts> => ({
  id: "2.1",
  facts: { lampLit, bookRequested: true, whisper: null },
  actions: [
    { id: "handOver", label: "Hand it over" },
    { id: "refuseClosed", label: "Refuse, and keep it closed" },
    { id: "refuseOpen", label: "Refuse, and open it" },
  ],
  skills: ["exception", "sourceCheck"],
});

const openTheBook = (id: string, lampLit: boolean): Beat<Facts> => ({
  id,
  facts: { lampLit, bookRequested: false, whisper: "stayClosed" },
  actions: [OPEN, OBEY],
  skills: ["exception", "sequence"],
});

export const BOOK_COVER = "MAKE-UP WORK: WREN";
export const SLIP = [
  "ATTENDANCE SLIP",
  "Students in the room: 4",
  "Theo, Mina, Oskar, Juno",
  "Not in the room: Wren (home sick)",
  "Make-up work enclosed.",
];
export const ROLL_CALL_TITLE = "ROLL CALL, 2:17 P.M.";
export const ROLL_CALL = ["Theo", "Mina", "Oskar", "Juno", "Wren"];
export const ROLL_CALL_ANSWER = '"Present."';
export const JUNO_NOTE = "Four of us were there. Count the voices.";
export const WRONG_LINE = "The slip says they were in the room. Look again.";

const DONT_OPEN = "Don't open it. Please. You won't like it.";

const START: Cue[] = [
  { kind: "look", steps: ["down", "up"] },
  {
    kind: "line",
    lines: [{ speaker: "SUBSTITUTE", text: "Mina, dear. That book has your name on it. May I have it?" }],
  },
  { kind: "line", lines: [{ speaker: "MINA", text: "Oh. Sure. She asked nicely, Wren." }] },
  { kind: "line", lines: [{ speaker: "MINA", text: "Wren? It says *refuse*. Why didn't you..." }] },
  { kind: "line", lines: [
      {
        text: "She stops, smiles the Substitute's smile, and pushes in her chair.",
        pose: { who: "Mina", as: "smile" },
        sound: "chair",
      },
    ] },
  { kind: "look", steps: ["down", "up"] },
  { kind: "change", change: { view: "left", misplace: "Mina" } },
  {
    kind: "beat",
    beatId: "2.1",
    lines: [{ speaker: "SUBSTITUTE", text: "And yours, Wren? It's only make-up work. I'll take care of it." }],
  },
  { kind: "change", change: { view: "up", hide: "substitute" } },
];

const FALSE_LINE: Cue[] = [
  { kind: "change", change: { view: "down", show: "bookOpen", now: true } },
  { kind: "evidence", beatId: "2.4", prompt: "Which answer can't be true?", answer: "Wren" },
  { kind: "change", change: { view: "down", show: "lineDarkened", now: true } },
  { kind: "line", lines: [{ text: "Every other sound stops.", hum: 0 }] },
  { kind: "line", lines: [{ speaker: "SUBSTITUTE", text: "You weren't meant to do the reading." }] },
  { kind: "look", steps: ["down", "up"] },
];

// Every lamp change is followed by a look down, so the player has seen the new
// lamp before making a choice that depends on it.
const SCRIPT_A: Cue[] = [
  ...START,
  { kind: "look", steps: ["up"] },
  { kind: "line", lines: [{ text: "The Substitute leaves the room." }] },
  {
    kind: "beat",
    beatId: "2.2",
    lines: [{ speaker: "WHISPER", text: "Open it. Quickly, before she comes back.", soft: true }],
  },
  { kind: "change", change: { view: "down", show: "lampLit" } },
  { kind: "look", steps: ["down"] },
  { kind: "line", lines: [{ text: "The lamp turns on." }] },
  { kind: "beat", beatId: "2.3", lines: [{ speaker: "WHISPER", text: DONT_OPEN, soft: true }] },
  ...FALSE_LINE,
];

const SCRIPT_B: Cue[] = [
  ...START,
  { kind: "change", change: { view: "down", hide: "lampLit" } },
  { kind: "look", steps: ["down"] },
  { kind: "line", lines: [{ text: "The Substitute leaves the room." }] },
  { kind: "line", lines: [{ text: "The lamp goes out." }, { text: "The print glows faintly." }] },
  { kind: "beat", beatId: "2.2", lines: [{ speaker: "WHISPER", text: DONT_OPEN, soft: true }] },
  ...FALSE_LINE,
];

const SCENE: Prop[] = ["ruleSheet", "substitute", "doorGone"];

export const library: Room<Facts> = {
  id: "library",
  rules: {
    A: [closedUnlessLit, refuse, ignoreWhispers],
    B: [closedWhileLit, refuse, ignoreWhispers],
  },
  beats: {
    A: [
      refusal(false),
      {
        id: "2.2",
        facts: { lampLit: false, bookRequested: false, whisper: "open" },
        actions: [OPEN, { id: "ignoreWhisper", label: "Ignore the whisper and keep it closed" }],
        skills: ["exception", "sequence"],
      },
      openTheBook("2.3", true),
    ],
    B: [refusal(true), openTheBook("2.2", false)],
  },
  tasks: [{ id: "2.4", skills: ["evidence", "sourceCheck"] }],
  script: { A: SCRIPT_A, B: SCRIPT_B },
  scene: { A: SCENE, B: [...SCENE, "lampLit"] },
  misplaced: ["Theo"],
};
