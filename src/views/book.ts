import { BOOK_COVER, JUNO_NOTE, ROLL_CALL, ROLL_CALL_ANSWER, ROLL_CALL_TITLE, SLIP } from "../content/library";
import { currentCue } from "../engine/reducer";
import type { GameEvent, GameState } from "../engine/types";
import { button, h } from "../ui/dom";
import { note } from "./note";

function rollCallLine(name: string, s: GameState, send: (e: GameEvent) => void): HTMLElement {
  if (currentCue(s)?.kind === "evidence") {
    const pick = button(`line:${name}`, `${name}? ${ROLL_CALL_ANSWER}`, () => send({ type: "PICK_LINE", name }));
    return h("li", {}, pick);
  }
  const darkened = name === "Wren" && s.scene.includes("lineDarkened");
  return h("li", {}, `${name}? `, h("span", darkened ? { class: "darkened" } : {}, ROLL_CALL_ANSWER));
}

export function bookView(s: GameState, send: (e: GameEvent) => void): HTMLElement {
  if (!s.scene.includes("bookOpen")) return h("p", { class: "book-cover" }, BOOK_COVER);
  const [title, ...lines] = SLIP;
  return h(
    "div",
    { class: "book" },
    h("div", { class: "paper page" }, h("h2", {}, title), ...lines.map((line) => h("p", {}, line))),
    h(
      "div",
      { class: "paper page" },
      h("h2", {}, ROLL_CALL_TITLE),
      h("ul", { class: "roll-call" }, ...ROLL_CALL.map((name) => rollCallLine(name, s, send))),
      note(JUNO_NOTE, "Juno"),
    ),
  );
}
