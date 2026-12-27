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

/** These draw every screen in the game, which a busy computer can take a while over. */
const SLOW = 30_000;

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
  }, SLOW);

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
  }, SLOW);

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

test("Tab visits the look buttons in the order they are laid out: Up, then the row below it", () => {
  draw(firstQuestion);
  expect([...$("#nav")!.children].map((b) => (b as HTMLElement).dataset.key)).toEqual(["look:up", "look:left", "look:down", "look:right"]);
});

test("the register first appears in the Final Exam", () => {
  const rooms = new Set<string>();
  everyScreen((s) => {
    draw(s);
    if (root.querySelector("#scene .register")) rooms.add(s.room);
  });
  expect([...rooms]).toEqual(["finalExam"]);
}, SLOW);

test("things in the room are drawn over its walls, not sorted among them", () => {
  // Safari can sort a wall in front of what hangs on it, which once hid the phone and its sign.
  draw(send(firstQuestion, look("right")));
  const shell = $(".world > .shell")!;
  const things = $(".world > .things")!;
  expect(shell.querySelectorAll(".wall")).toHaveLength(4);
  expect(shell.querySelector(".layer")).toBeNull();
  expect(things.querySelector(".wall, .floor, .ceiling")).toBeNull();
  expect(things.querySelector(".clock")).not.toBeNull();
  expect(shell.compareDocumentPosition(things) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
});

describe("more below", () => {
  const scrollable = (height: number) => {
    const scene = $("#scene")!;
    Object.defineProperty(scene, "clientHeight", { value: 400, configurable: true });
    Object.defineProperty(scene, "scrollHeight", { value: height, configurable: true });
    return scene;
  };
  const cue = () => !$("#more")!.hidden;

  test("shows while the desk has more to read, and goes once the player reaches the end", () => {
    const scene = scrollable(700);
    draw(send(firstQuestion, look("down")));
    expect(cue()).toBe(true);
    scene.scrollTop = 300;
    scene.dispatchEvent(new Event("scroll"));
    expect(cue()).toBe(false);
  });

  test.each([true, false])("waits for the desk to swing up, unless the player asked for less motion (%s)", (still) => {
    document.documentElement.classList.toggle("still", still);
    scrollable(700);
    draw(send(firstQuestion, look("up")));
    draw(send(firstQuestion, look("down")));
    expect(cue()).toBe(still);
    $("#scene .down")!.dispatchEvent(new Event("animationend", { bubbles: true }));
    expect(cue()).toBe(true);
    document.documentElement.classList.remove("still");
  });

  test("stays away when the desk fits, and when the player looks at the room", () => {
    scrollable(400);
    draw(send(firstQuestion, look("down")));
    expect(cue()).toBe(false);
    scrollable(700);
    draw(send(firstQuestion, look("left")));
    expect(cue()).toBe(false);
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

test("Dismissal's failure screen shows the sign or the clock beside the broken rule", () => {
  const ringing = until(start, atBeat("D.1"));
  draw(send(ringing, act("answer")));
  expect($(".evidence .rules")?.textContent).toContain("Never answer the phone while its sign says OUT OF ORDER.");
  expect($(".evidence .phone-sign")?.textContent).toBe("OUT OF ORDER");
  draw(send(until(start, atBeat("D.2")), act("letItRing")));
  expect($(".evidence .phone-sign")?.textContent).toBe("IN ORDER");
  draw(send(until(start, atBeat("D.3")), act("leave")));
  expect($(".evidence .phone-sign")).toBeNull();
  expect($(".evidence .clock")?.getAttribute("aria-label")).toBe("The clock, stopped at 2:17");
});

test("the sign beside the phone is real text, and only in Dismissal", () => {
  draw(send(until(start, atBeat("D.1")), look("right")));
  expect($("#scene .phone-sign")?.textContent).toBe("OUT OF ORDER");
  draw(send(until(start, atBeat("D.2")), look("right")));
  expect($("#scene .phone-sign")?.textContent).toBe("IN ORDER");
  draw(send(firstQuestion, look("right")));
  expect($("#scene .phone-sign")).toBeNull();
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

describe("turning to look", () => {
  const TURN = 2000; // longer than any turn
  const facing = (side: string) => $(`.facing.${side}`)!;
  const people = (side: string) => [...facing(side).querySelectorAll("[role=img]")].map((el) => el.getAttribute("aria-label"));
  const plea = until(start, (s) => {
    const cue = currentCue(s);
    return s.phase === "playing" && cue?.kind === "look" && cue.disabledAction !== undefined;
  });
  /** Looking at Theo, who will be gone the moment the player looks away. */
  const watchingTheo = send(plea, look("down"), look("left"));
  afterEach(() => document.documentElement.classList.remove("still"));

  test("someone who vanishes stays in sight until the camera has turned away", () => {
    draw(watchingTheo);
    vi.advanceTimersByTime(TURN);
    expect(people("left")).toContain("Theo");
    const away = send(watchingTheo, look("up"));
    expect(away.misplaced).toContain("Theo");
    draw(away);
    expect(people("left")).toContain("Theo");
    vi.advanceTimersByTime(TURN);
    expect(people("left")).toEqual([]);
    draw(send(away, look("left")));
    expect(people("left")).not.toContain("Theo");
  });

  test("a line that changes mid-turn does not cut the turn short", () => {
    draw(watchingTheo);
    const away = send(watchingTheo, look("up"));
    draw(away);
    draw(away);
    expect(people("left")).toContain("Theo");
  });

  test("screen readers find only what the player faces, even mid-turn", () => {
    draw(firstQuestion);
    draw(send(firstQuestion, look("left")));
    const open = [...root.querySelectorAll("#scene [role=img], #scene .board")].filter((el) => !el.closest("[aria-hidden=true]"));
    expect(open.length).toBe(5);
    expect(open.every((el) => facing("left").contains(el))).toBe(true);
  });

  test("turning from one side to the other passes the Substitute", () => {
    const left = send(firstQuestion, look("left"));
    draw(left);
    vi.advanceTimersByTime(TURN);
    expect(people("up")).toEqual([]);
    draw(send(left, look("right")));
    expect(people("up").join()).toContain("The Substitute");
    vi.advanceTimersByTime(TURN);
    expect(people("up")).toEqual([]);
  });

  test("the desk being left cannot be read, pressed or focused", () => {
    const register = send(until(start, (s) => s.phase === "playing" && currentCue(s)?.kind === "register"), look("down"));
    const placed = send(register, { type: "PLACE_NAME", name: "Theo" });
    draw(placed);
    draw(send(placed, look("up")));
    expect(keys('#scene [data-key^="read:"]')).toEqual([]);
    const desk = $("#scene .down");
    expect(desk?.hasAttribute("inert")).toBe(true);
    expect(desk?.getAttribute("aria-hidden")).toBe("true");
    vi.advanceTimersByTime(TURN);
    expect($("#scene .down")).toBeNull();
  });

  test("with reduced motion the view cuts, with nothing left behind", () => {
    document.documentElement.classList.add("still");
    draw(watchingTheo);
    draw(send(watchingTheo, look("up")));
    expect(people("left")).toEqual([]);
    draw(send(watchingTheo, look("down")));
    expect($(".world")!.hidden).toBe(true);
  });

  test("whoever stands near the turning point fades before going edge-on, but only in a turn to the side", () => {
    draw(send(firstQuestion, look("up")));
    vi.advanceTimersByTime(1000);
    expect($(".facing.up .stands .substitute")).not.toBeNull();
    draw(send(firstQuestion, look("right")));
    expect($(".world")!.classList).toContain("sideways");
    expect($(".world")!.classList).not.toContain("sweep");
    vi.advanceTimersByTime(1000);
    draw(send(firstQuestion, look("left"))); // half a circle, so everything comes and goes in half the time
    expect($(".world")!.classList).toContain("sweep");
    expect(root.querySelectorAll(".facing.left .stands")).toHaveLength(5);
    vi.advanceTimersByTime(1000);
    // Looking down, she must not be seen fading.
    draw(send(firstQuestion, look("up")));
    vi.advanceTimersByTime(1000);
    draw(send(firstQuestion, look("down")));
    expect($(".world")!.classList).not.toContain("sideways");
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
