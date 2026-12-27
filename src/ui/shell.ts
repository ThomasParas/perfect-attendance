import { SOUND_CAPTIONS } from "../content/sounds";
import { darkness } from "../engine/ambience";
import { currentCue, wantedView } from "../engine/reducer";
import { LETTERS_HINT, SHEETS_HINT } from "../content/finalExam";
import type { Cue, GameEvent, GameState, Sound, View } from "../engine/types";
import { downView } from "../views/down";
import { stageView } from "../views/stages";
import { createWorld, cuts } from "../views/world";
import { button, h } from "./dom";
import { panelActions, panelLines } from "./panel";
import { screenFor } from "./screens";

type Send = (e: GameEvent) => void;

interface ViewEntry {
  /** What the player finds there, for screen readers. True in every room. */
  place: string;
  label: (Node | string)[];
  keys: string[];
}
/** U+FE0E keeps iPhones from drawing the arrow as a blue emoji. */
const arrow = (glyph: string) => h("span", { "aria-hidden": "true" }, glyph.replace(/[◀▲▼▶]/, "$&\uFE0E"));
const letter = (key: string) => h("span", { class: "key" }, ` (${key})`);

const VIEWS: Record<View, ViewEntry> = {
  up: { place: "The front of the room", label: [arrow("▲ "), "Up", letter("W")], keys: ["w", "arrowup"] },
  left: { place: "Your classmates' desks", label: [arrow("◀ "), "Left", letter("A")], keys: ["a", "arrowleft"] },
  down: { place: "Your desk", label: [arrow("▼ "), "Down", letter("S")], keys: ["s", "arrowdown"] },
  right: { place: "The clock and the window", label: ["Right", letter("D"), arrow(" ▶")], keys: ["d", "arrowright"] },
};
const VIEW_NAMES = Object.keys(VIEWS) as View[];

/** Names the current screen, for the ones that show no title of their own. */
function placeName(s: GameState): string {
  if (s.phase === "contentNote") return "Content note";
  if (s.phase === "failure") return "The rule to read again";
  if (s.stage === "bedroom") return "A bedroom";
  if (s.stage === "front") return "The classroom, from the front";
  return VIEWS[s.view].place;
}

/** Builds the page once and returns a function that draws a state into it. */
export function mountShell(root: HTMLElement, send: Send, restart: () => void) {
  const scene = h("main", { id: "scene" });
  const world = createWorld();
  scene.append(world.el);
  // These stay in place between draws so the light can fade instead of jump.
  const light = h("div", { id: "light", "aria-hidden": "true" }, h("div", { class: "flicker" }));
  const sounds = h("p", { id: "sounds", "aria-live": "polite" });
  // Only a picture: screen readers already read everything on the desk.
  const more = h("div", { id: "more", "aria-hidden": "true", hidden: "" });
  const frame = h("div", { id: "frame" }, scene, light, sounds, more);
  // Kept in place between draws so screen readers announce new lines.
  const lines = h("div", { id: "lines", "aria-live": "polite", tabindex: "-1" });
  const actions = h("div", { id: "actions" });
  const nav = h("nav", { id: "nav", "aria-label": "Look" });
  const navButtons = VIEW_NAMES.map((view) => {
    const el = button(`look:${view}`, "", () => send({ type: "LOOK", view }));
    el.replaceChildren(...VIEWS[view].label);
    nav.append(el);
    return { view, el };
  });
  const panel = h("section", { id: "panel" }, lines, actions);
  root.append(frame, panel, nav);

  document.addEventListener("keydown", (e) => {
    // Holding Enter must not race through dialogue.
    if (e.repeat && e.key === "Enter") e.preventDefault();
    // "absent" contains A and S: letters typed into the register are not look keys.
    if (e.target instanceof HTMLInputElement || document.querySelector("dialog[open]")) return;
    if (e.ctrlKey || e.metaKey || e.altKey || nav.hidden) return;
    const view = VIEW_NAMES.find((v) => VIEWS[v].keys.includes(e.key.toLowerCase()));
    if (!view) return;
    e.preventDefault();
    send({ type: "LOOK", view });
  });

  frame.addEventListener("pointermove", (e) => {
    const box = frame.getBoundingClientRect();
    frame.style.setProperty("--look-x", String(((e.clientX - box.left) / box.width - 0.5) * 2));
    frame.style.setProperty("--look-y", String(((e.clientY - box.top) / box.height - 0.5) * 2));
  });

  document.addEventListener("pointermove", () => actions.classList.remove("resting"));
  scene.addEventListener("input", () => (sounds.textContent = ""));

  let settle: ReturnType<typeof setTimeout> | undefined;
  let lastCue: Cue | undefined;
  let lastPhase: GameState["phase"] | undefined;
  let lastPlace = "";
  let lastHints = 0;
  /** The note just added or, once the sheets are laid out, the first one that is out of sight. */
  const newHint = (hint: number) =>
    hint === SHEETS_HINT || hint === LETTERS_HINT
      ? [...scene.querySelectorAll(".sheets > *")].find((el) => el.getBoundingClientRect().bottom > scene.getBoundingClientRect().bottom)
      : [...scene.querySelectorAll(".handwriting")].at(-1);
  let desk: HTMLElement | null = null; // the desk or screen now in the scene
  let clearDesk: ReturnType<typeof setTimeout> | undefined;

  /** Shows the cue while there is something to read past the bottom edge. Empty desk below the last line doesn't count. */
  function checkBelow() {
    const left = scene.scrollHeight - scene.clientHeight - scene.scrollTop;
    // While the desk is still swinging up, its size on screen is not its real size.
    more.hidden = !desk || desk.classList.contains("rising") || left <= (parseFloat(getComputedStyle(desk).paddingBottom) || 0) + 4;
  }
  scene.addEventListener("scroll", checkBelow, { passive: true });
  scene.addEventListener("animationend", (e) => {
    if (e.target !== desk) return;
    desk?.classList.remove("rising");
    checkBelow();
  });
  const sizes = new ResizeObserver(checkBelow);

  /** The desk drops out of view as the player looks up. Until then it is only a picture. */
  function dropDesk(old: HTMLElement, scrolled: number) {
    old.setAttribute("inert", "");
    old.setAttribute("aria-hidden", "true");
    for (const el of old.querySelectorAll("[data-key]")) el.removeAttribute("data-key");
    old.style.top = `${-scrolled}px`;
    old.classList.add("dropping");
    clearDesk = setTimeout(() => old.remove(), 700);
  }

  return function draw(s: GameState, heard: Sound[] = []) {
    const focusedKey = (document.activeElement as HTMLElement | null)?.dataset.key;
    const screen = screenFor(s, { next: () => send({ type: "CONTINUE" }), restart });
    const inRoom = !screen && s.stage === "room";

    const atDesk = inRoom && s.view === "down";
    const place = inRoom ? s.view : `${s.phase}:${s.stage}`;
    const moved = place !== lastPlace;
    const fromRoom = lastPlace in VIEWS;
    lastPlace = place;

    const body = screen ? screen.body : atDesk ? downView(s, send) : inRoom ? null : stageView(s);
    const scrolled = scene.scrollTop;
    const wasReading = scene.querySelector(".book") !== null;
    clearTimeout(clearDesk);
    for (const old of [...scene.children]) if (old !== world.el && old !== desk) old.remove();
    if (moved && fromRoom && inRoom && desk && !cuts()) dropDesk(desk, scrolled);
    else desk?.remove();
    desk = body;
    if (inRoom) world.show(s);
    else world.leave();
    // Every screen starts with a heading, so screen readers can say where the player is.
    if (!body?.querySelector("h1")) scene.prepend(h("h1", { class: "unseen" }, placeName(s)));
    if (body) scene.append(body);
    if (!inRoom) scene.append(world.el); // hidden; a title on screen has to come first
    lines.replaceChildren(...(screen ? [] : panelLines(s)));
    actions.replaceChildren(...(screen ? screen.buttons : panelActions(s, send)));

    scene.scrollTop = moved ? 0 : scrolled; // Safari forgets it when the desk is replaced
    body?.classList.toggle("rising", moved && fromRoom && atDesk && !cuts());
    body?.classList.toggle("arriving", moved && !(fromRoom && atDesk));
    // At large text sizes the desk scrolls. The arrow keys look around, so let
    // keyboard players focus the desk and use Page Down or Space.
    if (body && scene.scrollHeight > scene.clientHeight) scene.tabIndex = 0;
    else scene.removeAttribute("tabindex");
    light.style.setProperty("--dark", String(darkness(s)));
    light.hidden = screen !== null || s.stage === "title" || s.stage === "bedroom";

    const captions = heard.flatMap((sound) => SOUND_CAPTIONS[sound] ?? []);
    // Each caption stays until the player's next move, never on a timer.
    sounds.textContent = captions.map((c) => `(${c})`).join(" ");

    // Choices appear where Continue was, and Continue where a wrong choice was.
    // A second quick click, or a resting mouse, must not pick or light up
    // an answer the player hasn't read, or skip why they failed.
    if (currentCue(s) !== lastCue || s.phase !== lastPhase) {
      actions.classList.add("settling", "resting");
      clearTimeout(settle);
      settle = setTimeout(() => actions.classList.remove("settling"), 400);
    }
    lastCue = currentCue(s);
    lastPhase = s.phase;

    nav.hidden = !inRoom;
    const wanted = wantedView(s);
    for (const { view, el } of navButtons) {
      el.classList.toggle("wanted", view === wanted);
      if (view === s.view) el.setAttribute("aria-current", "true");
      else el.removeAttribute("aria-current");
    }

    // Keep keyboard focus where it was, else on Continue. Never put it on a
    // choice: pressing Enter through dialogue must not pick an answer.
    const find = (key: string) => root.querySelector<HTMLElement>(`[data-key="${key}"]:not(:disabled)`);
    const kept = focusedKey && !nav.contains(document.activeElement) ? find(focusedKey) : null;
    if (kept) kept.focus();
    else if (!nav.contains(document.activeElement) || nav.hidden) (find("continue") ?? lines).focus();

    // The desk scrolls when it is full. Show a new hint, the line to read or fill, or the book as it opens.
    if (s.hintsShown > lastHints) newHint(s.hintsShown)?.scrollIntoView({ block: "nearest" });
    else if (!moved) {
      const due = scene.querySelector(".register button, .register input") ?? (wasReading ? null : scene.querySelector(".book"));
      if (due) due.scrollIntoView({ block: "nearest" });
    }
    lastHints = s.hintsShown;
    // On a small screen with large text the page scrolls too. Show what just changed.
    (moved ? frame : lines).scrollIntoView({ block: "nearest" });

    sizes.disconnect();
    sizes.observe(scene);
    if (desk) sizes.observe(desk);
    checkBelow();
  };
}
