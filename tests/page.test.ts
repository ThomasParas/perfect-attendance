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

/** Visits every state of a clean run, looking all four ways, then a failure and the bad ending. */
function everyScreen(visit: (s: GameState) => void) {
  const around = (s: GameState) => {
    visit(s);
    if (s.phase === "playing" && s.stage === "room") {
      for (const view of ["left", "up", "right", "down"] as const) visit(send(s, look(view)));
    }
  };
  const play = (from: GameState, word: string) => {
    let s = from;
    for (let i = 0; i < 400 && s.phase !== "results"; i++) {
      around(s);
      const cue = currentCue(s)?.kind;
      if (cue === "endChoice") s = send(s, { type: "END_CHOICE", choice: "results" });
      else if (cue === "lastLine" && s.phase === "playing") s = send(s, look("down"), { type: "WRITE_WORD", word });
      else s = reduce(s, correctMove(s));
    }
    around(s);
    expect(s.phase).toBe("results");
  };
  play(start, "absent");
  play(start, "present");
  around(send(firstQuestion, act("sayPresent")));
}

describe("screen readers", () => {
  test("every screen starts with one heading that says where the player is", () => {
    const wrong = new Set<string>();
    const places = new Set<string>();
    everyScreen((s) => {
      draw(s);
      const headings = root.querySelectorAll("h1");
      const [first] = root.querySelectorAll("h1, h2, p, li, button, [role=img]");
      const place = headings[0]?.textContent?.trim();
      if (headings.length !== 1 || !place || first !== headings[0]) wrong.add(`${s.phase} ${s.stage} ${s.view}`);
      else places.add(place);
    });
    expect([...wrong]).toEqual([]);
    // Four views, the content note and title, a failure, the bedroom, the front and the results.
    expect(places.size).toBe(10);
  });

  test("the scene comes before what is said, then the choices, then looking around", () => {
    draw(firstQuestion);
    const order = [...root.querySelectorAll("#scene, #lines, #actions, #nav")].map((el) => el.id);
    expect(order).toEqual(["scene", "lines", "actions", "nav"]);
  });
});

describe("keyboard", () => {
  // Safari skips buttons and checkboxes unless they ask to be a tab stop.
  test("every control in the whole game is a tab stop", () => {
    mountSettings(root, { onChange() {}, onPause() {}, onResume() {} });
    const missed = new Set<string>();
    everyScreen((s) => {
      draw(s);
      for (const el of root.querySelectorAll("button, input")) {
        if (el.getAttribute("tabindex") !== "0") missed.add(el.outerHTML);
      }
    });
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

// The layout moves "Pause and settings" out of the way by this attribute. Without it,
// the button covers "Right" at larger text sizes on narrow laptops.
test("the page knows the text size the player chose", () => {
  mountSettings(root, { onChange() {}, onPause() {}, onResume() {} });
  expect(document.documentElement.dataset.text).toBe("100");
  const large = root.querySelector<HTMLInputElement>('input[value="150"]')!;
  large.checked = true;
  large.dispatchEvent(new Event("change"));
  expect(document.documentElement.dataset.text).toBe("150");
  localStorage.clear();
});

// iPhones draw ◀ and ▶ as blue emoji unless the character after them asks for plain text.
test("the look arrows are plain text, not emoji", () => {
  draw(firstQuestion);
  const labels = $("#nav")!.textContent!;
  expect(labels).toContain("Left");
  expect(labels.match(/[◀▶](?!\uFE0E)/g)).toBeNull();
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

describe("on a phone, where the desk scrolls", () => {
  let shown: Element[];
  beforeEach(() => {
    shown = [];
    vi.spyOn(Element.prototype, "scrollIntoView").mockImplementation(function (this: Element) {
      shown.push(this);
    });
  });
  afterEach(() => void vi.restoreAllMocks());
  const at = (kind: string) =>
    send(until(start, (s) => s.phase === "playing" && currentCue(s)?.kind === kind), look("down"));

  test("a name just written in the register is brought into view", () => {
    const register = at("register");
    draw(register);
    draw(send(register, { type: "PLACE_NAME", name: "Theo" }));
    expect(shown).toContain($('[data-key="read:Theo"]'));
  });

  test("the last blank is brought into view once it can be filled", () => {
    const last = at("lastLine");
    draw(last);
    draw(last);
    expect(shown).toContain($('[data-key="word"]'));
  });

  test("the book is brought into view when it opens, and not again after that", () => {
    const closed = until(start, atBeat("2.3"));
    draw(send(closed, look("down")));
    const open = until(closed, (s) => s.phase === "playing" && currentCue(s)?.kind === "evidence");
    draw(open);
    expect(shown).toContain($(".book"));
    shown = [];
    draw(open);
    expect(shown).not.toContain($(".book"));
    const answered = reduce(open, correctMove(open));
    draw(answered);
    expect(currentCue(answered)).not.toBe(currentCue(open));
    expect(shown).not.toContain($(".book"));
  });

  test("the desk stays where the player scrolled it until they look away", () => {
    const register = at("register");
    draw(register);
    $("#scene")!.scrollTop = 120;
    draw(send(register, { type: "PLACE_NAME", name: "Theo" }));
    expect($("#scene")!.scrollTop).toBe(120);
    draw(send(register, look("up")));
    expect($("#scene")!.scrollTop).toBe(0);
  });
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
