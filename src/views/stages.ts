import { bedroomArt, fromTheFrontArt } from "../art/room";
import { BOARD, TITLE } from "../content/common";
import { currentCue } from "../engine/reducer";
import type { GameState } from "../engine/types";
import { h, shape } from "../ui/dom";
import { certificate } from "../ui/certificate";
import { backdrop } from "./backdrop";

/** The moments that happen away from the player's desk. */
export function stageView(s: GameState): HTMLElement {
  switch (s.stage) {
    case "bedroom": {
      const cue = currentCue(s);
      const answered = cue?.kind === "line" && cue.lines.some((l) => l.speaker === "PHONE");
      const label = `A dim bedroom. The phone by the bed is ${answered ? "off the hook" : "ringing"}.`;
      return h("div", { class: "view" }, shape("fill", label, backdrop(bedroomArt(answered))));
    }
    case "title":
      return h("div", { class: "screen" }, certificate(h("h1", {}, TITLE)));
    default: {
      const noticed = currentCue(s)?.kind === "endChoice"; // the board is noticed last
      return h(
        "div",
        { class: `view front${noticed ? " later" : ""}` },
        shape(
          "fill",
          "The classroom from the front. Wren's reflection in the dark window, smiling wider and wider.",
          backdrop(fromTheFrontArt()),
        ),
        noticed && h("p", { class: "board" }, BOARD),
      );
    }
  }
}
