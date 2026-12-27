import { describe, expect, test } from "vitest";
import spec from "../spec.md?raw";
import { SOUND_CAPTIONS } from "../src/content/sounds";
import { darkness, depthChanges, humLevel, likeness, poseOf, soundsFor } from "../src/engine/ambience";
import { currentCue, initialState, reduce } from "../src/engine/reducer";
import type { GameState, Sound } from "../src/engine/types";
import { act, atBeat, correctMove, go, look, send, showing, until } from "./play";

const at = (id: string) => until(initialState(), atBeat(id));

describe("the hum", () => {
  test("is steady in the room and absent outside it", () => {
    expect(humLevel(initialState())).toBe(0);
    expect(humLevel(at("1.1"))).toBe(1);
  });

  test("dips when Theo notices, and nearly vanishes before she answers for Wren", () => {
    const dip = humLevel(until(initialState(), showing("The hum dips.")));
    expect(dip).toBeGreaterThan(0);
    expect(dip).toBeLessThan(0.5);
    const hush = send(at("1.1"), act("staySilentStill"));
    expect(humLevel(hush)).toBeLessThan(0.1);
    expect(humLevel(send(hush, { type: "PAUSE_OVER" }))).toBeLessThan(0.1);
    expect(humLevel(at("1.2"))).toBe(1);
  });

  test("stops on failure and comes back on retry", () => {
    const failed = send(at("1.1"), act("sayPresent"));
    expect(humLevel(failed)).toBe(0);
    expect(humLevel(send(failed, go))).toBe(1);
  });

  test("stops wherever the script says it does", () => {
    expect(humLevel(until(initialState(), showing("Every other sound stops.")))).toBe(0);
    expect(humLevel(until(initialState(), showing("The hum stops.")))).toBe(0);
    expect(humLevel(until(initialState(), showing("Nobody answers.")))).toBe(0);
    expect(humLevel(at("3.1"))).toBe(1);
  });
});

describe("sounds", () => {
  const fullRun = () => {
    const heard: { sound: Sound; state: GameState }[] = [];
    let s = initialState();
    while (s.phase !== "results") {
      const next = reduce(s, correctMove(s));
      soundsFor(s, next).forEach((sound) => heard.push({ sound, state: next }));
      s = next;
    }
    return heard;
  };

  test("every sound in the game is heard across a full run and one failure", () => {
    const beat = at("1.1");
    const bell = soundsFor(beat, send(beat, act("sayPresent")));
    expect(bell).toEqual(["bell"]);
    const heard = new Set([...fullRun().map((h) => h.sound), ...bell]);
    expect([...heard].sort()).toEqual(Object.keys(SOUND_CAPTIONS).sort());
  });

  test("every meaningful sound is captioned, by its own caption or by the line on screen", () => {
    for (const { sound, state } of fullRun()) {
      if (sound === "tone") continue; // colors her voice; carries no meaning of its own
      const cue = currentCue(state);
      const lines = cue && "lines" in cue ? (cue.lines ?? []) : [];
      const captioned = SOUND_CAPTIONS[sound] !== null || lines.some((l) => !l.speaker);
      expect(captioned, sound).toBe(true);
    }
  });

  test("sound captions use the wording of section 7", () => {
    for (const caption of Object.values(SOUND_CAPTIONS)) {
      if (caption) expect(spec.toLowerCase()).toContain(caption.toLowerCase());
    }
  });

  test("looking around does not repeat a line's sound", () => {
    const s = until(initialState(), showing("His pencil is still rolling."));
    expect(soundsFor(s, send(s, look("left")))).toEqual([]);
  });

  test("the classmates answer over the intercom", () => {
    const s = send(at("3.2"), { type: "PLACE_NAME", name: "Mina" });
    expect(soundsFor(s, send(s, { type: "READ_NAME", name: "Mina" }))).toEqual(["intercom"]);
  });
});

describe("poses", () => {
  test("Mina wears the smile only once the script says so", () => {
    expect(poseOf(until(initialState(), showing("Oh. Sure. She asked nicely, Wren.")), "Mina")).toBeNull();
    const smiling = until(initialState(), showing("She stops, smiles the Substitute's smile, and pushes in her chair."));
    expect(poseOf(smiling, "Mina")).toBe("smile");
  });

  test("Juno covers her mouth, then smiles", () => {
    expect(poseOf(until(initialState(), showing("Juno puts both hands over her mouth.")), "Juno")).toBe("hands");
    expect(poseOf(until(initialState(), showing("She stops, smiles, and pushes in her chair.")), "Juno")).toBe("smile");
  });

  test("the Substitute's mouth opens and then closes when nobody answers", () => {
    const write = (word: string) => send(at("3.3"), { type: "WRITE_WORD", word });
    expect(poseOf(until(write("absent"), showing("Nobody answers.")), "Substitute")).toBeNull();
    expect(poseOf(until(write("absent"), showing("Nothing comes out.")), "Substitute")).toBe("open");
    expect(poseOf(until(write("absent"), showing("Her smile closes for the first time.")), "Substitute")).toBe("closed");
    expect(poseOf(until(write("present"), showing("Her smile shrinks to an ordinary, human one.")), "Substitute")).toBe("human");
  });

  test("the player is looking at her for both", () => {
    const write = (word: string) => send(at("3.3"), look("down"), { type: "WRITE_WORD", word });
    expect(until(write("absent"), showing("Nobody answers.")).view).toBe("up");
    expect(until(write("present"), showing("Present.")).view).toBe("up");
  });
});

describe("the phone on the wall", () => {
  test("rings until it is answered or gives up, and is quiet after that", () => {
    expect(poseOf(until(initialState(), (s) => s.room === "dismissal"), "phone")).toBeNull();
    expect(poseOf(at("D.1"), "phone")).toBe("ringing");
    expect(poseOf(until(at("D.1"), showing("The phone stops ringing.")), "phone")).toBe("quiet");
    expect(poseOf(at("D.2"), "phone")).toBe("ringing");
    expect(poseOf(until(at("D.2"), showing("Is Wren there today?")), "phone")).toBe("offHook");
    expect(poseOf(at("D.3"), "phone")).toBe("quiet");
  });
});

describe("depth", () => {
  test("adds one kind of wrongness at a time and keeps the earlier ones", () => {
    expect(depthChanges(0)).toEqual({ bag: false, twinRoom: false, jacket: false, thirteenthHour: false, figure: false });
    expect(depthChanges(1)).toMatchObject({ bag: true, twinRoom: false });
    expect(depthChanges(2)).toMatchObject({ bag: true, twinRoom: true, jacket: false });
    expect(depthChanges(3)).toMatchObject({ twinRoom: true, jacket: true, thirteenthHour: true, figure: false });
    expect(depthChanges(4)).toEqual({ bag: true, twinRoom: true, jacket: true, thirteenthHour: true, figure: true });
  });

  test("looks the same above 4 as at 4", () => {
    expect(depthChanges(12)).toEqual(depthChanges(4));
  });
});

test("her likeness to Wren grows with her smile but is never complete", () => {
  const steps = [0, 1, 2, 3, 4, 5].map(likeness);
  expect(steps[1]).toBe(0);
  for (let i = 2; i < steps.length; i++) expect(steps[i]).toBeGreaterThan(steps[i - 1]);
  expect(steps[5]).toBeLessThan(1);
});

describe("darkness", () => {
  test("follows the hum, so silence can be seen", () => {
    const s = initialState();
    expect(darkness({ ...s, phase: "playing" })).toBe(0);
    expect(darkness(until(s, showing("Nobody answers.")))).toBe(1);
  });

  test("lifts when the clock moves, because the room is ordinary again", () => {
    const s = until(initialState(), showing("The clock moves to 2:18."));
    expect(humLevel(s)).toBe(0);
    expect(darkness(s)).toBe(0);
  });

  test("stays off screens that are not the classroom", () => {
    expect(darkness(until(initialState(), (s) => s.stage === "bedroom"))).toBe(0);
    expect(darkness(initialState())).toBe(0);
  });
});
