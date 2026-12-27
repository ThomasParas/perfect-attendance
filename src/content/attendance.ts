import type { Beat, Cue, Prop, Room, Rule } from "../engine/types";

// Room 1. Section 5.1 text. Final: do not edit without changing spec.md.

interface Facts {
  list: readonly (string | null)[]; // null is a blank line
  called: string | null; // the name being called right now, if any
}

/** What each action amounts to, so rules judge behavior and not button names. */
interface Effect {
  speaks?: boolean;
  moves?: boolean;
  raisesHand?: boolean;
  leaves?: boolean;
}

const EFFECTS: Record<string, Effect> = {
  sayPresent: { speaks: true },
  staySilentStill: {},
  raiseHand: { moves: true, raisesHand: true },
  leave: { moves: true, leaves: true },
  stay: {},
};

export const LIST: readonly (string | null)[] = ["Mina", "Oskar", "Juno", null, null];

// Rules 1 and 2 are a pair about being called: rule 1 covers names on the list,
// and rule 2 covers the "others". Neither applies when nobody is being called.
const calledFromList = (f: Facts) => f.called !== null && f.list.includes(f.called);
const calledButNotListed = (f: Facts) => f.called !== null && !f.list.includes(f.called);

const mustAnswer: Rule<Facts> = {
  id: "1",
  text: "You must answer when called, if your name is on the list.",
  violatedBy: (action, facts) => calledFromList(facts) && !EFFECTS[action].speaks,
};

const staySilentAndStill: Rule<Facts> = {
  id: "2",
  text: "Others must stay silent and still, whatever they are asked.",
  violatedBy: (action, facts) =>
    calledButNotListed(facts) && Boolean(EFFECTS[action].speaks || EFFECTS[action].moves),
};

const raiseAHand: Rule<Facts> = {
  id: "2",
  text: "Others must raise a hand and say nothing.",
  violatedBy: (action, facts) =>
    calledButNotListed(facts) && Boolean(EFFECTS[action].speaks || !EFFECTS[action].raisesHand),
};

const noOneMayLeave: Rule<Facts> = {
  id: "3",
  text: "Until every name is marked, no one may leave.",
  violatedBy: (action, facts) => Boolean(EFFECTS[action].leaves) && facts.list.includes(null),
};

const BEATS: Beat<Facts>[] = [
  {
    id: "1.1",
    facts: { list: LIST, called: "Wren" },
    actions: [
      { id: "sayPresent", label: 'Say "Present"' },
      { id: "staySilentStill", label: "Stay silent and still" },
      { id: "raiseHand", label: "Raise a hand, silently" },
    ],
    skills: ["condition"],
  },
  {
    id: "1.2",
    facts: { list: LIST, called: null },
    actions: [
      { id: "leave", label: "Leave the room" },
      { id: "stay", label: "Stay in your seat" },
    ],
    skills: ["sequence", "sourceCheck"],
  },
];

export const THEO_NOTE = "I can still hear the class. I'm in the next room. It's this room. — Theo";

const SCRIPT: Cue[] = [
  { kind: "look", steps: ["up"] },
  {
    kind: "line",
    lines: [{ speaker: "SUBSTITUTE", text: "Good afternoon. Your teacher is absent today. You have me." }],
  },
  { kind: "line", lines: [{ speaker: "SUBSTITUTE", text: "Mina?" }] },
  { kind: "line", lines: [{ speaker: "MINA", text: "Present." }] },
  { kind: "line", lines: [{ speaker: "SUBSTITUTE", text: "Oskar?" }] },
  { kind: "line", lines: [{ speaker: "OSKAR", text: "Present." }] },
  { kind: "line", lines: [{ speaker: "SUBSTITUTE", text: "Juno?" }] },
  { kind: "line", lines: [{ speaker: "JUNO", text: "...Present." }] },
  { kind: "line", lines: [{ speaker: "SUBSTITUTE", text: "Theo?" }] },
  { kind: "line", lines: [{ speaker: "THEO", text: "Here! I mean, present." }] },
  {
    kind: "line",
    lines: [{ text: "The hum dips.", hum: 0.3 }, { speaker: "THEO", text: "Wait. Why isn't my name on this?" }],
  },
  { kind: "line", lines: [{ speaker: "THEO", text: "Wren. You read it too. Tell her what it says." }] },
  {
    kind: "look",
    steps: ["down", "up"],
    disabledAction: "Help Theo",
    lines: [{ speaker: "SUBSTITUTE", text: "You may not speak, Wren." }],
  },
  { kind: "change", change: { view: "left", misplace: "Theo" } },
  { kind: "line", lines: [{ text: "His pencil is still rolling.", hum: 1, sound: "pencil" }] },

  { kind: "pause", ms: 1500, lines: [{ text: "She pauses" }] },
  { kind: "beat", beatId: "1.1", lines: [{ speaker: "SUBSTITUTE", text: "Wren?" }] },
  { kind: "pause", ms: 5000, lines: [{ text: "near silence", hum: 0.06 }] },
  { kind: "line", lines: [{ speaker: "SUBSTITUTE", text: "Present.", soft: true }] },

  { kind: "change", change: { view: "right", show: "doorOpen" } },
  {
    kind: "beat",
    beatId: "1.2",
    lines: [
      { speaker: "SUBSTITUTE", text: "Lovely. Everyone is accounted for. You may go.", hum: 1 },
      { text: "The door opens." },
    ],
  },
  { kind: "change", change: { view: "right", show: "doorGone" } },
  { kind: "change", change: { view: "down", show: "theoNote" } },
  { kind: "look", steps: ["down", "up"] },
];

const SCENE: Prop[] = ["countUsNote", "ruleSheet", "substitute"];

export const attendance: Room<Facts> = {
  id: "attendance",
  rules: {
    A: [mustAnswer, staySilentAndStill, noOneMayLeave],
    B: [mustAnswer, raiseAHand, noOneMayLeave],
  },
  beats: { A: BEATS, B: BEATS },
  tasks: [],
  script: { A: SCRIPT, B: SCRIPT },
  scene: { A: SCENE, B: SCENE },
  misplaced: [],
};
