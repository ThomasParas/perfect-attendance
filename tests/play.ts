import { ROOMS } from "../src/content/rooms";
import { currentCue, reduce, wantedView } from "../src/engine/reducer";
import { safeActions } from "../src/engine/rules";
import type { GameEvent, GameState, View } from "../src/engine/types";

export const look = (view: View): GameEvent => ({ type: "LOOK", view });
export const act = (actionId: string): GameEvent => ({ type: "ACT", actionId });
export const go: GameEvent = { type: "CONTINUE" };
export const send = (s: GameState, ...events: GameEvent[]) => events.reduce(reduce, s);

const CLASSMATES = ["Theo", "Mina", "Oskar", "Juno"];

/** The next event of a player who reads everything correctly. */
export function correctMove(s: GameState): GameEvent {
  const cue = currentCue(s);
  if (s.phase !== "playing" || cue?.kind === "line") return go;
  switch (cue?.kind) {
    case "pause":
      return { type: "PAUSE_OVER" };
    case "beat": {
      const room = ROOMS[s.room];
      const beat = room.beats[s.variant].find((b) => b.id === cue.beatId)!;
      return act(safeActions(room.rules[s.variant], beat)[0].id);
    }
    case "evidence":
      return { type: "PICK_LINE", name: "Wren" };
    case "register": {
      const unread = s.register.find((r) => !r.marked);
      if (unread) return { type: "READ_NAME", name: unread.name };
      return { type: "PLACE_NAME", name: CLASSMATES[s.register.length] };
    }
    case "lastLine":
      return { type: "WRITE_WORD", word: "absent" };
    default: {
      const view = wantedView(s);
      if (!view) throw new Error(`stuck at ${JSON.stringify(cue)}`);
      return look(view);
    }
  }
}

export function until(s: GameState, done: (s: GameState) => boolean): GameState {
  for (let i = 0; i < 400; i++) {
    if (done(s)) return s;
    s = reduce(s, correctMove(s));
  }
  throw new Error("never got there");
}

export const atBeat = (id: string) => (s: GameState) => {
  const cue = currentCue(s);
  return s.phase === "playing" && !!cue && "beatId" in cue && cue.beatId === id;
};
export const showing = (text: string) => (s: GameState) => {
  const cue = currentCue(s);
  return s.phase === "playing" && !!cue && "lines" in cue && !!cue.lines?.some((l) => l.text === text);
};
