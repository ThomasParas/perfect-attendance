// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { currentCue, initialState, reduce } from "../src/engine/reducer";
import type { GameState } from "../src/engine/types";
import { mountSettings } from "../src/ui/settings";
import { mountShell } from "../src/ui/shell";
import { act, atBeat, correctMove, go, look, send, until } from "./play";

let root: HTMLElement;
let draw: ReturnType<typeof mountShell>;

beforeEach(() => {
  vi.useFakeTimers();
  root = document.createElement("div");
  document.body.replaceChildren(root);
  draw = mountShell(root, () => {}, () => {});
});
afterEach(() => void vi.useRealTimers());

const $ = (selector: string) => root.querySelector<HTMLElement>(selector);
const keys = (selector: string) => [...root.querySelectorAll<HTMLElement>(selector)].map((el) => el.dataset.key);
const start = initialState();
const firstQuestion = until(start, atBeat("1.1"));

describe("keyboard", () => {
  // Safari skips buttons and checkboxes unless they ask to be a tab stop.
  test("every control in the whole game is a tab stop", () => {
    mountSettings(root, { onChange() {}, onPause() {}, onResume() {} });
    const missed = new Set<string>();
    const collect = (s: GameState) => {
      draw(s);
      for (const el of root.querySelectorAll("button, input")) {
        if (el.getAttribute("tabindex") !== "0") missed.add(el.outerHTML);
      }
    };
    let s = start;
    for (let i = 0; i < 400 && s.phase !== "results"; i++) {
      collect(s);
      s = reduce(s, currentCue(s)?.kind === "endChoice" ? { type: "END_CHOICE", choice: "results" } : correctMove(s));
    }
    collect(s);
    expect(s.phase).toBe("results");
    expect([...missed]).toEqual([]);
  });

  test("focus goes to Continue, but never to a choice", () => {
    draw(start);
    expect(document.activeElement).toBe($('[data-key="continue"]'));
    draw(firstQuestion);
    expect(keys("#actions button").every((key) => key?.startsWith("act:"))).toBe(true);
    expect(document.activeElement).toBe($("#lines"));
  });
});

describe("a quick second click", () => {
  const guarded = () => $("#actions")!.classList.contains("settling");

  test("is ignored for a moment when the line changes", () => {
    draw(firstQuestion);
    expect(guarded()).toBe(true);
    vi.advanceTimersByTime(399);
    expect(guarded()).toBe(true);
    vi.advanceTimersByTime(1);
    expect(guarded()).toBe(false);
  });

  test("is ignored when a wrong choice brings up the failure screen", () => {
    draw(firstQuestion);
    vi.advanceTimersByTime(400);
    draw(send(firstQuestion, act("sayPresent")));
    expect(guarded()).toBe(true);
  });

  test("is not blocked when the player only looks around", () => {
    draw(firstQuestion);
    vi.advanceTimersByTime(400);
    draw(send(firstQuestion, look("left")));
    expect(guarded()).toBe(false);
  });
});

test("Room 1's failure screen shows the broken rule beside the class list", () => {
  const failed = send(firstQuestion, act("sayPresent"));
  expect(failed.phase).toBe("failure");
  draw(failed);
  expect($(".evidence .rules")?.textContent).toContain("Others must stay silent and still");
  expect($(".evidence .list")?.textContent).toContain("Mina");
});

test("names for the register appear only while looking at it", () => {
  const register = send(until(start, (s) => s.phase === "playing" && currentCue(s)?.kind === "register"), look("down"));
  draw(register);
  expect(keys('#actions [data-key^="tile:"]').length).toBeGreaterThan(0);
  draw(send(register, look("up")));
  expect(keys('#actions [data-key^="tile:"]')).toEqual([]);
});

test("a sound caption stays until the next move, however long that takes", () => {
  draw(firstQuestion, ["chair"]);
  vi.advanceTimersByTime(600_000);
  expect($("#sounds")?.textContent).toBe("(Chair scrape)");
  draw(send(firstQuestion, look("left")));
  expect($("#sounds")?.textContent).toBe("");
});

test("the phone is described as ringing until it is answered", () => {
  const phone = () => $("#scene .shape")?.getAttribute("aria-label");
  const bedroom = until(start, (s) => s.phase === "playing" && s.stage === "bedroom");
  draw(bedroom);
  expect(phone()).toContain("ringing");
  const answered = until(send(bedroom, go), (s) => {
    const cue = currentCue(s);
    return cue?.kind === "line" && cue.lines.some((l) => l.speaker === "PHONE");
  });
  draw(answered);
  expect(phone()).toContain("off the hook");
});
