import type { Action, Beat, Cue, Prop, Room, Rule } from "../engine/types";

// Room 3. Section 5.2b text. Final: do not edit without changing spec.md.

type Sign = "OUT OF ORDER" | "IN ORDER";

interface Facts {
  sign: Sign;
  ringing: boolean;
  clockDisagrees: boolean; // a voice has just said the wrong time
}

export const signText = (inOrder: boolean): Sign => (inOrder ? "IN ORDER" : "OUT OF ORDER");

const answers = (action: string) => action === "answer";

/** The first two rules are one sentence in two parts, so they are built together. */
const phoneRules = (forbidden: Sign): Rule<Facts>[] => [
  {
    id: "1",
    text: `Never answer the phone while its sign says ${forbidden}.`,
    violatedBy: (action, facts) => answers(action) && facts.sign === forbidden,
  },
  {
    id: "2",
    text: "Otherwise, answer it whenever it rings.",
    violatedBy: (action, facts) => !answers(action) && facts.ringing && facts.sign !== forbidden,
  },
];

const believeTheClock: Rule<Facts> = {
  id: "3",
  text: "When the clock and a voice disagree, believe the clock.",
  violatedBy: (action, facts) => action === "leave" && facts.clockDisagrees,
};

const PHONE_ACTIONS: Action[] = [
  { id: "answer", label: "Answer the phone" },
  { id: "letItRing", label: "Let it ring" },
];

const ringing = (id: string, sign: Sign): Beat<Facts> => ({
  id,
  facts: { sign, ringing: true, clockDisagrees: false },
  actions: PHONE_ACTIONS,
  skills: ["exception", "sourceCheck"],
});

const BEATS: Beat<Facts>[] = [
  ringing("D.1", "OUT OF ORDER"),
  ringing("D.2", "IN ORDER"),
  {
    id: "D.3",
    facts: { sign: "IN ORDER", ringing: false, clockDisagrees: true },
    actions: [
      { id: "leave", label: "Leave the room" },
      { id: "stay", label: "Stay in your seat" },
    ],
    skills: ["sourceCheck"],
  },
];

const ANSWERED: Cue[] = [
  { kind: "line", lines: [{ speaker: "PHONE", text: "Is Wren there today?", pose: { who: "phone", as: "offHook" } }] },
  { kind: "line", lines: [{ text: "The line goes dead.", pose: { who: "phone", as: "quiet" } }] },
];
const UNANSWERED: Cue[] = [
  { kind: "line", lines: [{ text: "The phone stops ringing.", pose: { who: "phone", as: "quiet" } }] },
];

const script = (afterFirst: Cue[], afterSecond: Cue[]): Cue[] => [
  { kind: "look", steps: ["down", "up"] },
  { kind: "line", lines: [{ text: "The phone rings.", sound: "phone", pose: { who: "phone", as: "ringing" } }] },
  // The first time, the player is shown where the phone and its sign are.
  { kind: "look", steps: ["right"] },
  { kind: "beat", beatId: "D.1", lines: [{ speaker: "SUBSTITUTE", text: "It works, Wren. The sign says so. Answer it." }] },
  ...afterFirst,
  { kind: "change", change: { view: "right", show: "signInOrder" } },
  { kind: "look", steps: ["up"] },
  { kind: "line", lines: [{ text: "The phone rings again.", sound: "phone", pose: { who: "phone", as: "ringing" } }] },
  // This time nothing points at the sign. Checking what she says is the puzzle.
  { kind: "beat", beatId: "D.2", lines: [{ speaker: "SUBSTITUTE", text: "Leave it, Wren. It's out of order." }] },
  ...afterSecond,
  { kind: "change", change: { view: "right", show: "doorOpen" } },
  { kind: "beat", beatId: "D.3", lines: [{ speaker: "SUBSTITUTE", text: "It's three o'clock. You may go." }] },
  { kind: "change", change: { view: "right", show: "doorGone" } },
  { kind: "look", steps: ["down", "up"] },
];

const SCENE: Prop[] = ["ruleSheet", "substitute"];

export const dismissal: Room<Facts> = {
  id: "dismissal",
  rules: {
    A: [...phoneRules("OUT OF ORDER"), believeTheClock],
    B: [...phoneRules("IN ORDER"), believeTheClock],
  },
  beats: { A: BEATS, B: BEATS },
  tasks: [],
  script: { A: script(UNANSWERED, ANSWERED), B: script(ANSWERED, UNANSWERED) },
  scene: { A: SCENE, B: SCENE },
  misplaced: ["Theo", "Mina"],
};
