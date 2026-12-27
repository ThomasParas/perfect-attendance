import type { Cue } from "../engine/types";

// Section 5.4 text. Final: do not edit without changing spec.md.

export const READ_AGAIN = "Read it again";
export const SEE_RESULTS = "See results";

export const TRUE_ENDING: Cue[] = [
  { kind: "line", lines: [{ speaker: "WREN", text: "Wren." }] },
  // Whatever happens next happens on her face.
  { kind: "look", steps: ["up"] },
  { kind: "pause", ms: 4000, lines: [{ text: "Nobody answers.", hum: 0 }] },
  { kind: "line", lines: [{ text: "The Substitute opens her mouth.", pose: { who: "Substitute", as: "open" } }, { text: "Nothing comes out." }] },
  { kind: "line", lines: [{ text: "Her smile closes for the first time.", pose: { who: "Substitute", as: "closed" } }] },
  { kind: "look", steps: ["down"] },
  { kind: "change", change: { view: "up", hide: "substitute" } },
  { kind: "look", steps: ["up"] },
  { kind: "change", change: { view: "right", show: "clockMoved" } },
  { kind: "change", change: { view: "right", hide: "doorGone" } },
  { kind: "look", steps: ["right"] },
  { kind: "line", lines: [{ text: "The clock moves to 2:18." }, { text: "The bell rings normally.", sound: "bell" }] },
  { kind: "change", change: { view: "right", show: "doorOpen", now: true } },
  { kind: "change", change: { view: "left", show: "classLeft" } },
  { kind: "line", lines: [{ text: "Four students leave through an ordinary door.", pose: { who: "class", as: "leaving" } }] },
  { kind: "line", lines: [{ text: "Theo looks back.", pose: { who: "Theo", as: "lookBack" } }] },
  { kind: "stage", stage: "bedroom" },
  { kind: "line", lines: [{ text: "A phone rings.", sound: "phone" }] },
  {
    kind: "line",
    lines: [
      { speaker: "PHONE", text: "Hello, this is the school. We're calling about Wren's absence today." },
    ],
  },
  { kind: "stage", stage: "title" },
  { kind: "line", lines: [] },
];

export const BAD_ENDING: Cue[] = [
  { kind: "line", lines: [{ speaker: "WREN", text: "Wren." }] },
  // Whatever happens next happens on her face.
  { kind: "look", steps: ["up"] },
  { kind: "line", lines: [{ speaker: "SUBSTITUTE", text: "Present.", pose: { who: "Substitute", as: "delighted" } }] },
  { kind: "line", lines: [{ text: "Her smile shrinks to an ordinary, human one.", hum: 0.3, pose: { who: "Substitute", as: "human" } }] },
  { kind: "line", lines: [{ text: "She has Wren's face and leaves with the others." }] },
  { kind: "stage", stage: "front" },
  {
    kind: "line",
    lines: [{ text: "In the dark window, Wren's reflection begins to smile and doesn't stop." }],
  },
  { kind: "endChoice" },
];
