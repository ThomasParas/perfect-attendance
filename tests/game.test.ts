import { describe, expect, test } from "vitest";
import { currentCue, initialState, reduce, wantedView } from "../src/engine/reducer";
import { readingRecord } from "../src/engine/record";
import type { GameEvent, GameState } from "../src/engine/types";
import { act, atBeat, correctMove, go, look, send, showing, until } from "./play";

const write = (word: string): GameEvent => ({ type: "WRITE_WORD", word });
const place = (name: string): GameEvent => ({ type: "PLACE_NAME", name });
const read = (name: string): GameEvent => ({ type: "READ_NAME", name });
const pick = (name: string): GameEvent => ({ type: "PICK_LINE", name });
const at = (id: string) => until(initialState(), atBeat(id));
const inRoom = (id: string) => (s: GameState) => s.room === id;
/** Fails at a beat, then plays correctly back to it in variant B. */
const inVariantB = (id: string, wrong: string) => until(send(at(id), act(wrong), go), atBeat(id));

describe("Library", () => {
  test("the player must see the new rules before Mina is asked", () => {
    const s = until(initialState(), inRoom("library"));
    expect(s).toMatchObject({ view: "up", misplaced: ["Theo"], hostSteps: 0, beatIndex: 0 });
    expect(wantedView(s)).toBe("down");
  });

  test("Mina is gone after the player looks down and up", () => {
    const s = until(initialState(), showing("She stops, smiles the Substitute's smile, and pushes in her chair."));
    expect(send(s, go).misplaced).toEqual(["Theo"]);
    expect(send(s, go, look("down"), look("up")).misplaced).toEqual(["Theo", "Mina"]);
  });

  test("the lamp starts off in A and lit in B", () => {
    expect(at("2.1").scene).not.toContain("lampLit");
    expect(inVariantB("2.1", "handOver").scene).toContain("lampLit");
  });

  test("a failure restarts the Library, not the whole game", () => {
    const s = send(at("2.1"), act("handOver"));
    expect(s).toMatchObject({ phase: "failure", brokenRuleId: "2" });
    expect(send(s, go)).toMatchObject({ room: "library", variant: "B", view: "down", misplaced: ["Theo"], depth: 1 });
  });

  test("the Substitute leaves after the refusal", () => {
    expect(at("2.1").scene).toContain("substitute");
    expect(at("2.2").scene).not.toContain("substitute");
  });

  test("the lamp's change is always seen before the choice that depends on it", () => {
    // Variant A: chosen while looking straight at the lamp.
    let s = send(at("2.2"), look("down"), act("ignoreWhisper"));
    expect(s.scene).not.toContain("lampLit");
    s = send(s, look("up"));
    expect(atBeat("2.3")(s)).toBe(false);
    s = send(s, look("down"));
    expect(s.scene).toContain("lampLit");
    expect(atBeat("2.3")(send(s, go))).toBe(true);

    // Variant B: the lamp goes out instead, and there is no beat 2.3.
    const b = until(inVariantB("2.1", "handOver"), atBeat("2.2"));
    expect(b.scene).not.toContain("lampLit");
    expect(atBeat("2.4")(until(send(b, act("openBook")), (s) => !atBeat("2.2")(s) && currentCue(s)?.kind !== "look"))).toBe(true);
  });

  test("the book opens at once in the player's own hands", () => {
    const s = send(at("2.3"), look("down"), act("openBook"));
    expect(s.scene).toContain("bookOpen");
    expect(atBeat("2.4")(s)).toBe(true);
  });

  test("a wrong line is not a failure; the Wren line is the false one", () => {
    let s = send(at("2.4"), pick("Theo"));
    expect(s).toMatchObject({ phase: "playing", depth: 0, missed: ["2.4"] });
    expect(s.feedback[0].text).toBe("The slip says they were in the room. Look again.");
    s = send(s, pick("Wren"));
    expect(s.scene).toContain("lineDarkened");
    expect(s.feedback).toEqual([]);
    expect(until(s, inRoom("dismissal"))).toMatchObject({ view: "up", smile: 3 });
  });
});

describe("Dismissal", () => {
  test("the player must see the new rules, then the phone and its sign, before the first choice", () => {
    const s = until(initialState(), inRoom("dismissal"));
    expect(s).toMatchObject({ view: "up", misplaced: ["Theo", "Mina"], hostSteps: 0 });
    expect(wantedView(s)).toBe("down");
    const ringing = until(s, showing("The phone rings."));
    expect(wantedView(send(ringing, go))).toBe("right");
    expect(at("D.1").view).toBe("right");
    expect(at("D.1").scene).not.toContain("signInOrder");
  });

  test("the sign changes only while the player looks away, and nobody points it out", () => {
    let s = send(at("D.1"), act("letItRing"));
    s = until(s, (s) => currentCue(s)?.kind === "look" || atBeat("D.2")(s));
    expect(s.view).toBe("right");
    expect(s.scene).not.toContain("signInOrder");
    s = send(s, look("up"));
    expect(s.scene).toContain("signInOrder");
    s = until(s, atBeat("D.2"));
    expect(s.view).toBe("up");
    expect(wantedView(s)).toBeNull(); // they have to think of checking it themselves
  });

  test("the phone speaks only to a player who answers", () => {
    const heard = (s: GameState, id: string) => {
      const lines: string[] = [];
      while (!atBeat(id)(s)) {
        const cue = currentCue(s);
        if (cue && "lines" in cue) lines.push(...(cue.lines ?? []).map((l) => l.text));
        s = reduce(s, correctMove(s));
      }
      return lines;
    };
    expect(heard(send(at("D.1"), act("letItRing")), "D.2")).toContain("The phone stops ringing.");
    expect(heard(send(at("D.2"), act("answer")), "D.3")).toContain("Is Wren there today?");
    const b = inVariantB("D.1", "answer");
    expect(heard(send(b, act("answer")), "D.2")).toContain("Is Wren there today?");
    expect(heard(send(until(b, atBeat("D.2")), act("letItRing")), "D.3")).toContain("The phone stops ringing.");
  });

  test("the door stands open while she says it is three o'clock, and leaving breaks rule 3", () => {
    const s = send(at("D.3"), look("up"));
    expect(s.scene).toContain("doorOpen");
    expect(send(s, act("leave"))).toMatchObject({ phase: "failure", brokenRuleId: "3" });
    expect(until(send(s, act("stay")), inRoom("finalExam"))).toMatchObject({ view: "up", smile: 4 });
  });
});

describe("Final Exam", () => {
  test("Oskar and Juno are lost, leaving the player alone with her", () => {
    expect(at("3.1").misplaced).toEqual(["Theo", "Mina", "Oskar", "Juno"]);
  });

  test("putting the pen down fails and restarts the exam", () => {
    const s = send(at("3.1"), act("penDown"));
    expect(s).toMatchObject({ phase: "failure", brokenRuleId: "2" });
    expect(send(s, go)).toMatchObject({ room: "finalExam", misplaced: ["Theo", "Mina"], register: [] });
  });

  test("a wrong tile fades with no failure and cannot be used again", () => {
    const s = send(at("3.2"), place("Thea"));
    expect(s).toMatchObject({ phase: "playing", faded: ["Thea"], register: [], depth: 0, missed: ["3.2"] });
    expect(s.feedback[0].text).toBe("No one by that name was here.");
    expect(send(s, place("Thea"))).toBe(s);
  });

  test("names go in in any order, and only a name on the page can be read", () => {
    const s = send(at("3.2"), place("Juno"), place("Theo"));
    expect(s.register).toEqual([{ name: "Juno", marked: false }, { name: "Theo", marked: false }]);
    expect(send(s, read("Mina"))).toBe(s);
    expect(send(s, place("Juno"))).toBe(s);
  });

  test("reading a name aloud marks it and returns the classmate once out of view", () => {
    let s = send(at("3.2"), look("left"), place("Theo"), read("Theo"));
    expect(s.register).toEqual([{ name: "Theo", marked: true }]);
    expect(s.feedback).toEqual([{ speaker: "THEO", text: "Present." }]);
    expect(s.misplaced).toContain("Theo");
    s = send(s, look("down"));
    expect(s.misplaced).not.toContain("Theo");
  });

  test("the last line opens only when all four names are read", () => {
    let s = send(at("3.2"), ...["Theo", "Mina", "Oskar", "Juno"].map(place));
    expect(atBeat("3.2")(s)).toBe(true);
    s = send(s, ...["Theo", "Mina", "Oskar", "Juno"].map(read));
    expect(atBeat("3.3")(s)).toBe(true);
    expect(s.feedback).toEqual([{ speaker: "JUNO", text: "Present." }]);
  });
});

describe("the last line", () => {
  test.each(["absent", " ABSENT ", "Absent"])("required test 5: %j reaches the true ending", (word) => {
    expect(send(at("3.3"), write(word)).segment).toBe("trueEnding");
  });

  test("required test 5: present reaches the bad ending", () => {
    expect(send(at("3.3"), write(" Present")).segment).toBe("badEnding");
  });

  test.each(["here", "absentt", "not present", "wren"])("required test 5: %j reaches neither", (word) => {
    const s = send(at("3.3"), write(word));
    expect(s).toMatchObject({ segment: "room", hintsShown: 1, depth: 0, missed: ["3.3"] });
    expect(s.feedback[0].text).toBe("The register will not hold that word.");
  });

  test("a blank entry does nothing", () => {
    const s = at("3.3");
    expect(send(s, write("   "))).toBe(s);
  });

  test("looking for a note reveals hints without a penalty, up to four", () => {
    const s = send(at("3.3"), ...Array<GameEvent>(6).fill({ type: "FIND_NOTE" }));
    expect(s).toMatchObject({ hintsShown: 4, missed: [], depth: 0 });
  });
});

describe("endings", () => {
  test("true: she is gone only after the player looks down and up", () => {
    let s = until(send(at("3.3"), write("absent")), showing("Her smile closes for the first time."));
    expect(s.scene).toContain("substitute");
    s = send(s, go, look("down"), look("up"));
    expect(s.scene).not.toContain("substitute");
  });

  test("true: the clock moves on, the class leaves, and it ends at results", () => {
    const start = send(at("3.3"), write("absent"));
    const s = until(start, showing("The clock moves to 2:18."));
    expect(s).toMatchObject({ view: "right", stage: "room" });
    expect(s.scene).toContain("clockMoved");
    const phone = until(s, showing("A phone rings."));
    expect(phone.stage).toBe("bedroom");
    expect(send(phone, look("left"))).toBe(phone);
    expect(until(phone, (s) => s.phase === "results").phase).toBe("results");
  });

  test("bad: reading it again returns to the last line with the next hint", () => {
    const end = (s: GameState) => currentCue(s)?.kind === "endChoice";
    let s = until(send(at("3.3"), write("present")), end);
    expect(s.stage).toBe("front");
    s = send(s, { type: "END_CHOICE", choice: "readAgain" });
    expect(atBeat("3.3")(s)).toBe(true);
    expect(s).toMatchObject({ stage: "room", view: "down", hintsShown: 1, missed: ["3.3"] });
    expect(s.register).toHaveLength(4);
    expect(send(s, write("absent")).segment).toBe("trueEnding");
  });

  test("bad: results are available straight away", () => {
    const s = until(send(at("3.3"), write("present")), (s) => currentCue(s)?.kind === "endChoice");
    expect(send(s, { type: "END_CHOICE", choice: "results" }).phase).toBe("results");
  });
});

describe("required test 7: full run", () => {
  test("the shortest correct path reaches the true ending from the first screen", () => {
    let s = initialState();
    const rooms = [s.room];
    let sawTrueEnding = false;
    for (let i = 0; i < 400 && s.phase !== "results"; i++) {
      s = reduce(s, correctMove(s));
      if (s.room !== rooms.at(-1)) rooms.push(s.room);
      sawTrueEnding ||= s.segment === "trueEnding";
    }
    expect(s).toMatchObject({ phase: "results", depth: 0, hintsShown: 0, missed: [] });
    expect(rooms).toEqual(["attendance", "library", "dismissal", "finalExam"]);
    expect(sawTrueEnding).toBe(true);
  });
});

describe("reading record", () => {
  const firstTime = (s: GameState) => readingRecord(s).filter((r) => r.firstTime).map((r) => r.skill);

  test("covers all seven skills, all first time on a clean run", () => {
    const s = until(initialState(), (s) => s.phase === "results");
    expect(readingRecord(s)).toHaveLength(7);
    expect(firstTime(s)).toHaveLength(7);
  });

  test("a failure marks only the skills of the beat that was missed", () => {
    // Beat 1.1 was read correctly; replaying it after failing 1.2 must not count against it.
    const s = until(send(at("1.2"), act("leave")), (s) => s.phase === "results");
    expect(s.attempts["1.1"]).toBe(2);
    expect(firstTime(s)).toContain("condition");
    expect(firstTime(s)).not.toContain("sequence");
  });
});
