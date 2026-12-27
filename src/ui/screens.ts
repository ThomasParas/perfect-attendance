import { CONTENT_NOTE, FAILURE_BELL, FAILURE_HUM, FAILURE_LINE, TITLE } from "../content/common";
import {
  ANOTHER_LOOK,
  EXAMPLE,
  FIRST_TIME,
  FOOTER,
  PRINT,
  RESULTS_TITLE,
  SKILL_LABELS,
} from "../content/results";
import { ROOMS } from "../content/rooms";
import { readingRecord } from "../engine/record";
import type { GameState } from "../engine/types";
import { classList, ruleRow } from "../views/down";
import { clock, phoneSign } from "../views/right";
import { certificate } from "./certificate";
import { button, h } from "./dom";

export interface ScreenActions {
  next: () => void;
  restart: () => void;
}

/** Full-screen moments outside the story. Returns null while playing. */
export function screenFor(s: GameState, on: ScreenActions): { body: HTMLElement; buttons: HTMLElement[] } | null {
  switch (s.phase) {
    case "contentNote":
      return {
        body: h("div", { class: "screen" }, h("p", {}, CONTENT_NOTE)),
        buttons: [button("continue", "Continue", on.next)],
      };
    case "title":
      return {
        body: h("div", { class: "screen" }, certificate(h("h1", {}, TITLE))),
        buttons: [button("continue", "Begin", on.next)],
      };
    case "failure": {
      const rule = ROOMS[s.room].rules[s.variant].find((r) => r.id === s.brokenRuleId);
      return {
        body: h(
          "div",
          { class: "screen" },
          h("p", { class: "caption" }, FAILURE_HUM),
          h("p", { class: "caption" }, FAILURE_BELL),
          h(
            "div",
            { class: "evidence" },
            rule ? h("ol", { class: "paper rules" }, ruleRow(rule.id, rule.text)) : null,
            // Both of Room 1's mistakes are explained by the list, so show it beside the rule.
            s.room === "attendance" && classList(),
            // Likewise the sign and the clock in Dismissal. The player may never have looked.
            s.room === "dismissal" && (rule?.id === "3" ? clock(s) : phoneSign(s)),
          ),
          h("p", {}, FAILURE_LINE),
        ),
        buttons: [button("continue", "Continue", on.next)],
      };
    }
    case "results":
      return {
        body: h(
          "div",
          { class: "screen" },
          h(
            "div",
            { class: "report" },
            h("h1", {}, RESULTS_TITLE),
            h(
              "dl",
              {},
              ...readingRecord(s).map(({ skill, firstTime }) =>
                h("div", {}, h("dt", {}, SKILL_LABELS[skill]), h("dd", {}, firstTime ? FIRST_TIME : ANOTHER_LOOK)),
              ),
            ),
            h("p", {}, EXAMPLE),
            h("p", { class: "footer" }, FOOTER),
          ),
        ),
        buttons: [button("print", PRINT, () => window.print()), button("restart", "Start over", on.restart)],
      };
    case "playing":
      return null;
  }
}
