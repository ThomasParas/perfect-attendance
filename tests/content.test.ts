import { describe, expect, test } from "vitest";
import spec from "../spec.md?raw";
import * as attendance from "../src/content/attendance";
import * as common from "../src/content/common";
import * as dismissal from "../src/content/dismissal";
import * as endings from "../src/content/endings";
import * as finalExam from "../src/content/finalExam";
import * as library from "../src/content/library";
import * as results from "../src/content/results";
import { ROOM_ORDER, ROOMS } from "../src/content/rooms";
import { safeActions, violations } from "../src/engine/rules";
import type { Cue, RoomId, Variant } from "../src/engine/types";

type Table = Record<string, Record<string, string | null>>;

// The tables in spec section 5. null means SAFE; otherwise the rule the table names.
const CASES: [RoomId, Variant, string, Table][] = [
  ["attendance", "A", "YOU", {
    "1.1": { 'Say "Present"': "2", "Stay silent and still": null, "Raise a hand, silently": "2" },
    "1.2": { "Leave the room": "3", "Stay in your seat": null },
  }],
  ["attendance", "B", "YOU", {
    "1.1": { 'Say "Present"': "2", "Stay silent and still": "2", "Raise a hand, silently": null },
    "1.2": { "Leave the room": "3", "Stay in your seat": null },
  }],
  ["library", "A", "ARE", {
    "2.1": { "Hand it over": "2", "Refuse, and keep it closed": null, "Refuse, and open it": "1" },
    "2.2": { "Open the book": "1", "Ignore the whisper and keep it closed": null },
    "2.3": { "Open the book": null, "Do as the whisper says": "3" },
  }],
  ["library", "B", "ARE", {
    "2.1": { "Hand it over": "2", "Refuse, and keep it closed": null, "Refuse, and open it": "1" },
    "2.2": { "Open the book": null, "Do as the whisper says": "3" },
  }],
  ["dismissal", "A", "NOW", {
    "D.1": { "Answer the phone": "1", "Let it ring": null },
    "D.2": { "Answer the phone": null, "Let it ring": "2" },
    "D.3": { "Leave the room": "3", "Stay in your seat": null },
  }],
  ["dismissal", "B", "NOW", {
    "D.1": { "Answer the phone": null, "Let it ring": "2" },
    "D.2": { "Answer the phone": "1", "Let it ring": null },
    "D.3": { "Leave the room": "3", "Stay in your seat": null },
  }],
  ["finalExam", "A", "ABSENT", { "3.1": { "Put the pen down": "2", "Write in the register": null } }],
  ["finalExam", "B", "ABSENT", { "3.1": { "Put the pen down": "2", "Write in the register": null } }],
];

describe.each(CASES)("%s, variant %s", (roomId, variant, letters, table) => {
  const room = ROOMS[roomId];
  const beats = room.beats[variant];
  const rules = room.rules[variant];

  test("has the beats and buttons the spec lists", () => {
    const actual = Object.fromEntries(beats.map((b) => [b.id, b.actions.map((a) => a.label)]));
    expect(actual).toEqual(Object.fromEntries(Object.entries(table).map(([id, rows]) => [id, Object.keys(rows)])));
  });

  test("required test 1: each beat has exactly one safe action", () => {
    for (const beat of beats) expect(safeActions(rules, beat), beat.id).toHaveLength(1);
  });

  test("required test 2: calculated results match the section 5 tables", () => {
    for (const beat of beats) {
      for (const action of beat.actions) {
        // The table names one rule; that is the first one broken, and the one shown.
        const shown = violations(rules, beat, action.id)[0]?.id ?? null;
        expect(shown, `${beat.id} ${action.label}`).toBe(table[beat.id][action.label]);
      }
    }
  });

  test("required test 3: first letters spell the hidden message", () => {
    expect(rules.map((r) => r.text[0]).join("")).toBe(letters);
  });
});

test.each(["attendance", "library", "dismissal"] as const)(
  "required test 4: %s has a beat whose safe action differs between A and B",
  (roomId) => {
    const room = ROOMS[roomId];
    const safe = (v: Variant) =>
      Object.fromEntries(room.beats[v].map((b) => [b.id, safeActions(room.rules[v], b)[0].id]));
    const [a, b] = [safe("A"), safe("B")];
    expect(Object.keys(b).some((id) => a[id] !== b[id])).toBe(true);
  },
);

test("the rule sheets, in the order the rooms are played, spell the whole message", () => {
  const letters = ROOM_ORDER.map((id) => ROOMS[id].rules.A.map((r) => r.text[0]).join(""));
  expect(letters.join(" ")).toBe("YOU ARE NOW ABSENT");
});

test("every player-facing string from the story appears word for word in spec.md", () => {
  // Drop markdown emphasis and quote markers, then collapse whitespace.
  const plain = (s: string) => s.replace(/[*>]/g, "").replace(/\s+/g, " ");
  const source = plain(spec);
  const strings: string[] = [];
  const captions: string[] = [];

  // Every exported string, string list or note in the content files.
  for (const module of [common, attendance, library, dismissal, finalExam, endings, results]) {
    for (const value of Object.values(module as Record<string, unknown>)) {
      if (typeof value === "string") strings.push(value);
      if (Array.isArray(value)) strings.push(...value.filter((v) => typeof v === "string"));
    }
  }
  strings.push(...finalExam.HINT_NOTES.map((n) => n.text));
  strings.push(...Object.values(results.SKILL_LABELS).map((l) => l[0].toLowerCase() + l.slice(1)));

  const scripts: Cue[][] = [common.OPENING, endings.TRUE_ENDING, endings.BAD_ENDING];
  for (const room of Object.values(ROOMS)) {
    for (const v of ["A", "B"] as const) {
      scripts.push(room.script[v]);
      strings.push(...room.rules[v].map((r) => r.text));
      strings.push(...room.beats[v].flatMap((b) => b.actions.map((a) => `[${a.label}]`)));
    }
  }
  for (const cue of scripts.flat()) {
    if ("lines" in cue) for (const l of cue.lines ?? []) (l.speaker ? strings : captions).push(l.text);
    if (cue.kind === "look" && cue.disabledAction) strings.push(`[${cue.disabledAction}]`);
    if (cue.kind === "evidence") strings.push(cue.prompt);
  }

  expect(strings.length).toBeGreaterThan(100);
  for (const s of strings) expect(source, s).toContain(plain(s));
  // Captions quote stage directions, which may start mid-sentence in the spec.
  for (const s of captions) expect(source.toLowerCase(), s).toContain(plain(s).toLowerCase());
});
