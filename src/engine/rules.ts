import type { Action, Beat, Rule } from "./types";

export function violations<F>(rules: Rule<F>[], beat: Beat<F>, actionId: string): Rule<F>[] {
  return rules.filter((rule) => rule.violatedBy(actionId, beat.facts));
}

export function safeActions<F>(rules: Rule<F>[], beat: Beat<F>): Action[] {
  return beat.actions.filter((action) => violations(rules, beat, action.id).length === 0);
}
