import { describe, expect, test } from "vitest";
import { ROOMS } from "../src/content/rooms";
import { currentCue, initialState, reduce, wantedView } from "../src/engine/reducer";
import type { GameEvent, View } from "../src/engine/types";
import { act, atBeat, correctMove, look, send, showing, until } from "./play";

const VIEWS: View[] = ["down", "up", "left", "right"];

describe("opening", () => {
  test("goes from content note to title to the desk, looking down", () => {
    const s = initialState();
    expect(s.phase).toBe("contentNote");
    expect(send(s, { type: "CONTINUE" }).phase).toBe("title");
    const playing = send(s, { type: "CONTINUE" }, { type: "CONTINUE" });
    expect(playing).toMatchObject({ phase: "playing", view: "down", variant: "A", scene: [] });
  });

  test("the pencil note and rule sheet appear only after looking up and down again", () => {
    let s = until(initialState(), (s) => s.phase === "playing");
    s = send(s, look("up"));
    expect(s.scene).not.toContain("substitute");
    s = send(s, look("down"));
    expect(s.scene).toEqual(expect.arrayContaining(["countUsNote", "ruleSheet"]));
    expect(send(s, look("up")).scene).toContain("substitute");
  });
});

describe("Theo", () => {
  const plea = () => until(initialState(), showing("You may not speak, Wren."));

  test("stays at his desk until the player looks down and then up", () => {
    let s = send(plea(), look("left"), look("up"), look("right"), look("up"));
    expect(s.misplaced).toEqual([]);
    s = send(s, look("down"), look("left"));
    expect(s.misplaced).toEqual([]);
    s = send(s, look("up"));
    expect(s.misplaced).toEqual(["Theo"]);
  });

  test("cannot be helped: the disabled button is not an action", () => {
    const s = plea();
    expect(send(s, act("Help Theo"))).toBe(s);
  });
});

describe("beat 1.1", () => {
  const start = () => until(initialState(), atBeat("1.1"));

  test("the safe action leads to silence, then the Substitute answers for Wren", () => {
    let s = send(start(), act("staySilentStill"));
    expect(currentCue(s)).toMatchObject({ kind: "pause", ms: 5000 });
    expect(send(s, { type: "CONTINUE" })).toBe(s);
    s = send(s, { type: "PAUSE_OVER" });
    expect(currentCue(s)).toMatchObject({
      kind: "line",
      lines: [{ speaker: "SUBSTITUTE", text: "Present." }],
    });
  });

  test("ignores actions that belong to another beat", () => {
    const s = start();
    expect(send(s, act("leave"))).toBe(s);
  });
});

describe("failure and retry", () => {
  const failed = () => send(until(initialState(), atBeat("1.1")), act("sayPresent"));

  test("records the broken rule and goes one deeper", () => {
    expect(failed()).toMatchObject({
      phase: "failure",
      brokenRuleId: "2",
      variant: "A", // still A, so the rule shown is the one that was broken
      depth: 1,
      smile: 2,
      attempts: { "1.1": 1 },
    });
  });

  test("restarts the whole room at the desk with the other variant", () => {
    const s = send(failed(), { type: "CONTINUE" });
    expect(s).toMatchObject({ phase: "playing", view: "down", variant: "B", beatIndex: 0, misplaced: [], pending: [] });
    expect(s.scene).toEqual(expect.arrayContaining(["ruleSheet", "substitute"]));
    expect(currentCue(send(s, look("up")))).toMatchObject({
      lines: [{ text: "Good afternoon. Your teacher is absent today. You have me." }],
    });
  });

  test("in variant B the old answer fails and raising a hand is safe", () => {
    const s = until(send(failed(), { type: "CONTINUE" }), atBeat("1.1"));
    expect(send(s, act("staySilentStill"))).toMatchObject({ phase: "failure", brokenRuleId: "2" });
    expect(send(s, act("raiseHand")).phase).toBe("playing");
  });

  test("can be retried without limit, swapping variant each time, with smile capped at 5", () => {
    let s = initialState();
    for (let i = 0; i < 9; i++) {
      s = send(until(s, atBeat("1.1")), act("sayPresent"));
      expect(s.variant).toBe(i % 2 === 0 ? "A" : "B");
    }
    expect(s).toMatchObject({ depth: 9, smile: 5, attempts: { "1.1": 9 } });
  });

  test("leaving in beat 1.2 breaks rule 3 and closes the door again", () => {
    let s = send(until(initialState(), atBeat("1.1")), act("staySilentStill"));
    s = until(s, atBeat("1.2"));
    expect(s.scene).toContain("doorOpen");
    s = send(s, act("leave"));
    expect(s).toMatchObject({ phase: "failure", brokenRuleId: "3" });
    expect(send(s, { type: "CONTINUE" }).scene).not.toContain("doorOpen");
  });
});

describe("the room changes only out of view", () => {
  const beat12 = () => until(send(until(initialState(), atBeat("1.1")), act("staySilentStill")), atBeat("1.2"));

  test("a watched door opens only once the player looks away", () => {
    let s = send(until(initialState(), atBeat("1.1")), act("staySilentStill"), look("right"));
    s = until(s, atBeat("1.2"));
    expect(s.view).toBe("right");
    expect(s.scene).not.toContain("doorOpen");
    expect(send(s, look("up")).scene).toContain("doorOpen");
  });

  test("a watched door disappears only once the player looks away", () => {
    let s = send(beat12(), look("right"), act("stay"));
    expect(s.scene).not.toContain("doorGone");
    s = send(s, look("left"), look("right"));
    expect(s.scene).toContain("doorGone");
  });

  test("Theo's note must be seen before the room ends", () => {
    let s = send(beat12(), look("down"), act("stay"));
    expect(s.scene).not.toContain("theoNote"); // they are looking at the desk
    expect(wantedView(s)).toBe("up");
    s = send(s, look("up"));
    expect(s.phase).toBe("playing");
    s = send(s, look("down"));
    expect(s.scene).toContain("theoNote");
    s = send(s, look("up"));
    expect(s).toMatchObject({ phase: "playing", room: "library", view: "up", variant: "A", depth: 0, smile: 2 });
  });
});

describe("the Substitute's steps", () => {
  const start = () => until(initialState(), atBeat("1.1"));

  test("she comes at most four steps closer in a beat, and it never causes failure", () => {
    let s = start();
    for (let i = 0; i < 10; i++) s = send(s, look("down"), look("up"));
    expect(s).toMatchObject({ hostSteps: 4, phase: "playing" });
  });

  test("she is at the front of the room when first seen, and again after a retry", () => {
    const greeting = showing("Good afternoon. Your teacher is absent today. You have me.");
    let s = until(initialState(), greeting);
    expect(s.hostSteps).toBe(0);
    s = send(s, look("down"), look("up"));
    expect(s.hostSteps).toBe(1);
    s = send(until(s, atBeat("1.1")), act("sayPresent"), { type: "CONTINUE" });
    expect(until(s, greeting).hostSteps).toBe(0);
  });

  test("moving between views other than down does not bring her closer", () => {
    const s = start();
    expect(send(s, look("left"), look("right"), look("up")).hostSteps).toBe(s.hostSteps);
  });

  test("required test 6: she never moves while the player is in the down view, over 200 random games", () => {
    let seed = 1;
    const random = (n: number) => {
      seed = (seed * 48271) % 2147483647;
      return seed % n;
    };
    const actions = Object.values(ROOMS).flatMap((r) => r.beats.A.flatMap((b) => b.actions.map((a) => a.id)));
    const names = ["Theo", "Thea", "Mina", "Oskar", "Juno", "Wren"];
    const roomsSeen = new Set<string>();
    const segmentsSeen = new Set<string>();
    let moved = 0;
    let failures = 0;
    for (let game = 0; game < 200; game++) {
      let s = initialState();
      for (let i = 0; i < 600; i++) {
        const events: GameEvent[] = [
          { type: "CONTINUE" },
          { type: "PAUSE_OVER" },
          look(VIEWS[random(4)]),
          act(actions[random(actions.length)]),
          { type: "PICK_LINE", name: names[random(6)] },
          { type: "PLACE_NAME", name: names[random(6)] },
          { type: "READ_NAME", name: names[random(6)] },
          { type: "WRITE_WORD", word: ["absent", "present", "here"][random(3)] },
          { type: "END_CHOICE", choice: "readAgain" },
        ];
        const ended = currentCue(s)?.kind === "endChoice";
        const careful = !ended && random(4) > 0;
        const after = reduce(s, careful ? correctMove(s) : events[random(events.length)]);
        segmentsSeen.add(after.segment);
        roomsSeen.add(after.room);
        if (after.view === "down") expect(after.hostSteps).toBe(s.hostSteps);
        if (after.hostSteps !== s.hostSteps) moved++;
        if (after.phase === "failure") failures++;
        expect(after.hostSteps).toBeLessThanOrEqual(4);
        s = after;
      }
    }
    expect([...roomsSeen]).toEqual(["attendance", "library", "dismissal", "finalExam"]);
    expect([...segmentsSeen].sort()).toEqual(["badEnding", "opening", "room", "trueEnding"]);
    expect(moved).toBeGreaterThan(0);
    expect(failures).toBeGreaterThan(0);
  });
});
