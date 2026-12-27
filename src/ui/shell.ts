import { SOUND_CAPTIONS } from "../content/sounds";
import { darkness } from "../engine/ambience";
import { currentCue, wantedView } from "../engine/reducer";
import type { Cue, GameEvent, GameState, Sound, View } from "../engine/types";
import { downView } from "../views/down";
import { leftView } from "../views/left";
import { rightView } from "../views/right";
import { stageView } from "../views/stages";
import { upView } from "../views/up";
import { button, h } from "./dom";
import { panelActions, panelLines } from "./panel";
import { screenFor } from "./screens";

type Send = (e: GameEvent) => void;

interface ViewEntry {
  /** What the player finds there, for screen readers. True in every room. */
  place: string;
  label: (Node | string)[];
  keys: string[];
  render: (s: GameState, send: Send) => HTMLElement;
}
/** U+FE0E keeps iPhones from drawing the arrow as a blue emoji. */
const arrow = (glyph: string) => h("span", { "aria-hidden": "true" }, glyph.replace(/[◀▲▼▶]/, "$&\uFE0E"));
const letter = (key: string) => h("span", { class: "key" }, ` (${key})`);

const VIEWS: Record<View, ViewEntry> = {
  left: { place: "Your classmates' desks", label: [arrow("◀ "), "Left", letter("A")], keys: ["a", "arrowleft"], render: leftView },
  up: { place: "The front of the room", label: [arrow("▲ "), "Up", letter("W")], keys: ["w", "arrowup"], render: upView },
  down: { place: "Your desk", label: [arrow("▼ "), "Down", letter("S")], keys: ["s", "arrowdown"], render: downView },
  right: { place: "The clock and the window", label: ["Right", letter("D"), arrow(" ▶")], keys: ["d", "arrowright"], render: rightView },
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
  // These stay in place between draws so the light can fade instead of jump.
  const light = h("div", { id: "light", "aria-hidden": "true" }, h("div", { class: "flicker" }));
  const sounds = h("p", { id: "sounds", "aria-live": "polite" });
  const frame = h("div", { id: "frame" }, scene, light, sounds);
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

  return function draw(s: GameState, heard: Sound[] = []) {
    const focusedKey = (document.activeElement as HTMLElement | null)?.dataset.key;
    const screen = screenFor(s, { next: () => send({ type: "CONTINUE" }), restart });
    const inRoom = !screen && s.stage === "room";

    const body = screen ? screen.body : inRoom ? VIEWS[s.view].render(s, send) : stageView(s);
    // Every screen starts with a heading, so screen readers can say where the player is.
    const heading = body.querySelector("h1") ? [] : [h("h1", { class: "unseen" }, placeName(s))];
    const scrolled = scene.scrollTop;
    const wasReading = scene.querySelector(".book") !== null;
    scene.replaceChildren(...heading, body);
    lines.replaceChildren(...(screen ? [] : panelLines(s)));
    actions.replaceChildren(...(screen ? screen.buttons : panelActions(s, send)));

    const place = inRoom ? s.view : `${s.phase}:${s.stage}`;
    const moved = place !== lastPlace;
    scene.classList.toggle("arriving", moved);
    scene.scrollTop = moved ? 0 : scrolled; // Safari forgets it when the scene is replaced
    lastPlace = place;
    // At large text sizes the desk scrolls. The arrow keys look around, so let
    // keyboard players focus the desk and use Page Down or Space.
    if (scene.scrollHeight > scene.clientHeight) scene.tabIndex = 0;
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

    // On a phone the desk scrolls. Show the line to read or fill, or the book as it opens.
    if (!moved) {
      const due = scene.querySelector(".register button, .register input") ?? (wasReading ? null : scene.querySelector(".book"));
      if (due) due.scrollIntoView({ block: "nearest" });
    }
    // On a small screen with large text the page scrolls too. Show what just changed.
    (moved ? frame : lines).scrollIntoView({ block: "nearest" });
  };
}
