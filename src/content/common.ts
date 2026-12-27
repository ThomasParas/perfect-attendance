import type { Cue } from "../engine/types";

// Section 5 text. Final: do not edit without changing spec.md.

export const CONTENT_NOTE =
  "This game contains unsettling images, an eerie teacher figure and themes of disappearance. There is no violence and there are no jump scares.";
export const TITLE = "PERFECT ATTENDANCE";
export const CARVING = ["WHAT IS WRITTEN IS BINDING.", "WHAT IS SPOKEN MAY BE A LIE."];
export const BOARD = "YOUR TEACHER IS ABSENT TODAY";
export const COUNT_US_NOTE = "Count us. Not out loud.";

export const FAILURE_HUM = "The hum stops.";
export const FAILURE_BELL = "The bell rings.";
export const FAILURE_LINE = "Read it again. You have time.";

/** In desk order. */
export const CLASSMATES = ["Theo", "Mina", "Oskar", "Juno"];

/** Desk, board, then the desk again. The Substitute is there the next time the player looks up. */
export const OPENING: Cue[] = [
  { kind: "change", change: { view: "down", show: "countUsNote" } },
  { kind: "change", change: { view: "down", show: "ruleSheet" } },
  { kind: "look", steps: ["up", "down"] },
  { kind: "change", change: { view: "up", show: "substitute" } },
];
