import type { Beat, Cue, Prop, Room, Rule } from "../engine/types";

// Room 3. Section 5.3 text. Final: do not edit without changing spec.md.

interface Facts {
  playerPresent: boolean; // false: Wren was home sick
  blankLines: boolean;
}

const WRITES = new Set(["write"]);

// Rules 1, 4, 5 and 6 bind the Substitute, the classmates and the register.
// No button in beat 3.1 can break them.
const never = () => false;

const RULES: Rule<Facts>[] = [
  { id: "1", text: "All spoken promises are void.", violatedBy: never },
  {
    id: "2",
    text: "Blank lines in the register must be filled.",
    violatedBy: (action, facts) => facts.blankLines && !WRITES.has(action),
  },
  {
    id: "3",
    text: "Students who are present may not write in the register.",
    violatedBy: (action, facts) => facts.playerPresent && WRITES.has(action),
  },
  { id: "4", text: "Each name must be read aloud once it is written.", violatedBy: never },
  { id: "5", text: "No one who is present may speak.", violatedBy: never },
  { id: "6", text: "The Substitute must leave when the register is complete.", violatedBy: never },
];

const BEATS: Beat<Facts>[] = [
  {
    id: "3.1",
    facts: { playerPresent: false, blankLines: true },
    actions: [
      { id: "penDown", label: "Put the pen down" },
      { id: "write", label: "Write in the register" },
    ],
    skills: ["condition", "sourceCheck", "crossText"],
  },
];

export const OSKAR_NOTE = "Students who are PRESENT can't write. So I'll just write that I'm not here. Easy.";
export const TILES = ["Theo", "Thea", "Mina", "Mira", "Oskar", "Oscar", "Juno", "June"];
export const WRONG_NAME = "No one by that name was here.";
export const READ_ALOUD = "Read it aloud";
export const MARK_PRESENT = "PRESENT";
export const WRONG_WORD = "The register will not hold that word.";
export const LOOK_FOR_NOTE = "Look for a note";

/** Hints 1 and 4. Hint 2 lays out all three rule sheets; hint 3 darkens their first letters. */
export const HINT_NOTES = [
  { hint: 1, writer: "Theo", text: "She checks what the rules say. She never checks how they start." },
  { hint: 4, writer: "Juno", text: "Read down, not across." },
];
export const SHEETS_HINT = 2;
export const LETTERS_HINT = 3;
export const HINT_COUNT = 4;

const SCRIPT: Cue[] = [
  { kind: "look", steps: ["down", "up"] },
  { kind: "change", change: { view: "down", show: "oskarNote" } },
  { kind: "look", steps: ["down"] },
  { kind: "line", lines: [{ text: "He picks up the pen." }] },
  { kind: "change", change: { view: "left", misplace: "Oskar" } },
  { kind: "line", lines: [{ text: "The hum stops.", hum: 0 }, { text: "His desk is empty." }] },
  { kind: "line", lines: [{ text: "Juno puts both hands over her mouth.", pose: { who: "Juno", as: "hands" } }] },
  { kind: "line", lines: [{ speaker: "JUNO", text: "Wren, it's you, she's the one who..." }] },
  { kind: "line", lines: [
      { text: "She stops, smiles, and pushes in her chair.", pose: { who: "Juno", as: "smile" }, sound: "chair" },
    ] },
  { kind: "change", change: { view: "left", misplace: "Juno" } },
  { kind: "look", steps: ["up"] },
  {
    kind: "line",
    lines: [
      { speaker: "SUBSTITUTE", text: "Just us. Finish the register, Wren, and I promise you can go home.", hum: 1 },
    ],
  },
  {
    kind: "beat",
    beatId: "3.1",
    lines: [
      {
        speaker: "SUBSTITUTE",
        text: "Careful. Students who are present may not write. And you *are* present, aren't you?",
      },
    ],
  },
  { kind: "register", beatId: "3.2" },
  {
    kind: "lastLine",
    beatId: "3.3",
    lines: [{ speaker: "SUBSTITUTE", text: "One line left. One little word. You've heard me say it." }],
  },
];

const SCENE: Prop[] = ["ruleSheet", "substitute", "doorGone"];

export const finalExam: Room<Facts> = {
  id: "finalExam",
  // One version only: this room's answer is the mystery, so it has no variant.
  rules: { A: RULES, B: RULES },
  beats: { A: BEATS, B: BEATS },
  tasks: [
    { id: "3.2", skills: ["detail"] },
    { id: "3.3", skills: ["crossText"] },
  ],
  script: { A: SCRIPT, B: SCRIPT },
  scene: { A: SCENE, B: SCENE },
  misplaced: ["Theo", "Mina"],
};
