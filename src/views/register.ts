import { CLASSMATES } from "../content/common";
import { MARK_PRESENT, READ_ALOUD } from "../content/finalExam";
import { currentCue } from "../engine/reducer";
import type { GameEvent, GameState } from "../engine/types";
import { button, h } from "../ui/dom";

const blank = () => h("span", { class: "blank", role: "img", "aria-label": "Blank" });

function classmateRow(index: number, s: GameState, send: (e: GameEvent) => void): HTMLElement {
  const entry = s.register[index];
  if (!entry) return h("tr", {}, h("td", {}, blank()), h("td", {}, blank()));
  const { name, marked } = entry;
  const mark = marked
    ? MARK_PRESENT
    : button(`read:${name}`, READ_ALOUD, () => send({ type: "READ_NAME", name }));
  return h("tr", {}, h("td", {}, name), h("td", {}, mark));
}

function wrenMark(s: GameState, send: (e: GameEvent) => void): HTMLElement | string {
  if (s.segment === "trueEnding") return "ABSENT";
  if (s.segment === "badEnding") return MARK_PRESENT;
  if (currentCue(s)?.kind !== "lastLine") return blank();
  const input = h("input", {
    type: "text",
    "data-key": "word",
    "aria-label": "Mark for Wren",
    autocomplete: "off",
    autocapitalize: "off",
    spellcheck: "false",
    maxlength: "20",
  }) as HTMLInputElement;
  const form = h("form", {}, input, h("button", { type: "submit", "data-key": "write-word" }, "Write"));
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    send({ type: "WRITE_WORD", word: input.value });
  });
  return form;
}

export function registerView(s: GameState, send: (e: GameEvent) => void): HTMLElement {
  return h(
    "table",
    { class: "paper register", "aria-label": "The register" },
    h("thead", {}, h("tr", {}, h("th", { scope: "col" }, "NAME"), h("th", { scope: "col" }, "MARK"))),
    h(
      "tbody",
      {},
      ...CLASSMATES.map((_, i) => classmateRow(i, s, send)),
      h("tr", {}, h("td", {}, "Wren"), h("td", {}, wrenMark(s, send))),
    ),
  );
}
