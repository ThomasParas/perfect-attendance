import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { createHold } from "../src/ui/hold";
import { DEFAULTS, parseSettings } from "../src/ui/settings";

describe("settings", () => {
  test("captions are on by default and nothing is stored about the player", () => {
    expect(DEFAULTS).toEqual({
      textSize: 100, plainFont: false, reducedMotion: null, captions: true, volume: 70, muted: false,
    });
  });

  test("survives missing, broken and tampered storage", () => {
    expect(parseSettings(null)).toEqual(DEFAULTS);
    expect(parseSettings("{oops")).toEqual(DEFAULTS);
    expect(parseSettings("null")).toEqual(DEFAULTS);
    expect(parseSettings('{"textSize":900,"volume":5000,"captions":"no","extra":1}')).toEqual(DEFAULTS);
  });

  test("restores valid choices", () => {
    const saved = { textSize: 150, plainFont: true, reducedMotion: true, captions: false, volume: 0, muted: true };
    expect(parseSettings(JSON.stringify(saved))).toEqual(saved);
  });
});

describe("a held moment", () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  test("ends once, after its length", () => {
    const done = vi.fn();
    createHold().start("a", 5000, done);
    vi.advanceTimersByTime(4999);
    expect(done).not.toHaveBeenCalled();
    vi.advanceTimersByTime(5000);
    expect(done).toHaveBeenCalledTimes(1);
  });

  test("is not restarted by drawing the same moment again", () => {
    const done = vi.fn();
    const hold = createHold();
    hold.start("a", 5000, done);
    vi.advanceTimersByTime(3000);
    hold.start("a", 5000, done);
    vi.advanceTimersByTime(2000);
    expect(done).toHaveBeenCalledTimes(1);
  });

  test("stops while paused and picks up where it left off", () => {
    const done = vi.fn();
    const hold = createHold();
    hold.start("a", 5000, done);
    vi.advanceTimersByTime(4000);
    hold.pause();
    vi.advanceTimersByTime(60000);
    expect(done).not.toHaveBeenCalled();
    hold.resume();
    vi.advanceTimersByTime(999);
    expect(done).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(done).toHaveBeenCalledTimes(1);
  });

  test("can be cancelled, even while paused", () => {
    const done = vi.fn();
    const hold = createHold();
    hold.start("a", 5000, done);
    hold.pause();
    hold.cancel();
    hold.resume();
    vi.advanceTimersByTime(10000);
    expect(done).not.toHaveBeenCalled();
  });
});
