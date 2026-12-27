import { LIST, THEO_NOTE } from "../content/attendance";
import { CARVING, COUNT_US_NOTE } from "../content/common";
import { HINT_NOTES, LETTERS_HINT, OSKAR_NOTE, SHEETS_HINT } from "../content/finalExam";
import { ROOM_ORDER, ROOMS } from "../content/rooms";
import type { GameEvent, GameState, RoomId, Variant } from "../engine/types";
import { lampArt } from "../art/room";
import { h, shape } from "../ui/dom";
import { bookView } from "./book";
import { note } from "./note";
import { registerView } from "./register";

export function ruleRow(id: string, text: string, darkenFirst = false): HTMLElement {
  // The number has its own column, so each rule's first letter starts its line.
  const words = darkenFirst
    ? h("span", {}, h("span", { class: "first-letter" }, text[0]), text.slice(1))
    : h("span", {}, text);
  return h("li", { class: "rule" }, h("span", { class: "rule-number" }, `${id}.`), words);
}

function ruleSheet(room: RoomId, variant: Variant, darkenFirst = false): HTMLElement {
  return h(
    "ol",
    { class: `paper rules${darkenFirst ? " letters" : ""}`, "aria-label": "Rule sheet" },
    ...ROOMS[room].rules[variant].map((r) => ruleRow(r.id, r.text, darkenFirst)),
  );
}

export function classList(): HTMLElement {
  return h(
    "ul",
    { class: "paper list", "aria-label": "The list" },
    ...LIST.map((name) =>
      name === null ? h("li", { class: "blank", "aria-label": "Blank line" }) : h("li", {}, name),
    ),
  );
}

function lamp(lit: boolean): HTMLElement {
  return shape("lamp", lit ? "The lamp, lit" : "The lamp, off", lampArt(lit));
}

export function downView(s: GameState, send: (e: GameEvent) => void): HTMLElement {
  const has = (prop: GameState["scene"][number]) => s.scene.includes(prop);
  const carving = h("p", { class: "carving" }, ...CARVING.map((line) => h("span", {}, line)));
  const sheet = has("ruleSheet") && ruleSheet(s.room, s.variant);

  if (s.room === "attendance") {
    return h(
      "div",
      { class: "view down" },
      h(
        "div",
        { class: "desk-left" },
        carving,
        has("countUsNote") && note(COUNT_US_NOTE),
        has("theoNote") && note(THEO_NOTE, "Theo", false),
      ),
      sheet,
      has("ruleSheet") && classList(),
    );
  }

  if (s.room === "library") {
    const lit = has("lampLit");
    // Once her lamp goes out in variant B, the print gives its own light.
    const glowing = s.variant === "B" && !lit;
    return h(
      "div",
      { class: `view down library${lit ? " lit" : ""}${glowing ? " glowing" : ""}${has("bookOpen") ? " reading" : ""}` },
      h("div", { class: "desk-left" }, carving, lamp(lit)),
      sheet,
      bookView(s, send),
    );
  }

  const hints = HINT_NOTES.filter((n) => s.hintsShown >= n.hint).map((n) => note(n.text, n.writer));
  if (s.hintsShown >= SHEETS_HINT) {
    const darken = s.hintsShown >= LETTERS_HINT;
    return h(
      "div",
      { class: "view down exam side-by-side" },
      h("div", { class: "desk-left" }, registerView(s, send), ...hints),
      h("div", { class: "sheets" }, ...ROOM_ORDER.map((id) => ruleSheet(id, s.sheets[id], darken))),
    );
  }
  return h(
    "div",
    { class: "view down exam" },
    h("div", { class: "desk-left" }, carving, has("oskarNote") && note(OSKAR_NOTE, "Oskar"), ...hints),
    sheet,
    s.room === "finalExam" && registerView(s, send),
  );
}
