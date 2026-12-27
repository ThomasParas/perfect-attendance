import type { Skill } from "../engine/types";

// Section 9 text. Skill names come from the skill list in section 8.

export const RESULTS_TITLE = "Your reading record";
export const FIRST_TIME = "Read it right the first time";
export const ANOTHER_LOOK = "Needed another look";
export const EXAMPLE =
  "'Until every name is marked' means you had to check the list, not take her word for it.";
export const FOOTER = "This is a game, not a reading test.";
export const PRINT = "Print or save";

export const SKILL_LABELS: Record<Skill, string> = {
  condition: "If",
  exception: "Unless, while",
  sequence: "Until",
  sourceCheck: "Speech versus text",
  evidence: "Finding the line that proves it",
  detail: "Exact names and wording",
  crossText: "Combining clues across rooms",
};
