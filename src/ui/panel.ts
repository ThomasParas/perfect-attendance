import { READ_AGAIN, SEE_RESULTS } from "../content/endings";
import { HINT_COUNT, LOOK_FOR_NOTE, TILES } from "../content/finalExam";
import { ROOMS } from "../content/rooms";
import { currentCue } from "../engine/reducer";
import type { GameEvent, GameState, Line } from "../engine/types";
import { button, h } from "./dom";

/** Turns *stars* into emphasis. */
function emphasized(text: string): (string | HTMLElement)[] {
  return text.split("*").map((part, i) => (i % 2 === 1 ? h("em", {}, part) : part));
}

function lineEl(line: Line, caption = "caption"): HTMLElement {
  if (!line.speaker) return h("p", { class: caption }, ...emphasized(line.text));
  return h(
    "p",
    { class: `says-${line.speaker.toLowerCase()}${line.soft ? " soft" : ""}` },
    h("span", { class: "speaker" }, line.speaker),
    " ",
    ...emphasized(line.text),
  );
}

export function panelLines(s: GameState): HTMLElement[] {
  const cue = currentCue(s);
  const lines = cue && "lines" in cue ? (cue.lines ?? []) : [];
  return [
    ...s.feedback.map((l) => lineEl(l, "reply")),
    ...lines.map((l) => lineEl(l)),
    ...(cue?.kind === "evidence" ? [h("p", {}, cue.prompt)] : []),
  ];
}

export function panelActions(s: GameState, send: (e: GameEvent) => void): HTMLElement[] {
  const cue = currentCue(s);
  switch (cue?.kind) {
    case "line":
      return [button("continue", "Continue", () => send({ type: "CONTINUE" }))];
    case "beat": {
      const beat = ROOMS[s.room].beats[s.variant].find((b) => b.id === cue.beatId);
      return (beat?.actions ?? []).map((a) =>
        button(`act:${a.id}`, a.label, () => send({ type: "ACT", actionId: a.id })),
      );
    }
    case "look": {
      if (!cue.disabledAction) return [];
      const el = button("disabled", cue.disabledAction, () => {});
      el.disabled = true;
      return [el];
    }
    case "register":
      if (s.view !== "down") return []; // the names mean nothing until the register is in view
      return TILES.filter((name) => !s.register.some((r) => r.name === name)).map((name) => {
        const el = button(`tile:${name}`, name, () => send({ type: "PLACE_NAME", name }));
        el.disabled = s.faded.includes(name);
        return el;
      });
    case "lastLine":
      return s.hintsShown < HINT_COUNT ? [button("note", LOOK_FOR_NOTE, () => send({ type: "FIND_NOTE" }))] : [];
    case "endChoice":
      return [
        button("again", READ_AGAIN, () => send({ type: "END_CHOICE", choice: "readAgain" })),
        button("results", SEE_RESULTS, () => send({ type: "END_CHOICE", choice: "results" })),
      ];
    default:
      return [];
  }
}
