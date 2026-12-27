import { doorwayArt } from "../art/people";
import { clockArt, doorArt, phoneArt, windowArt } from "../art/room";
import { CLASSMATES } from "../content/common";
import { signText } from "../content/dismissal";
import { depthChanges, poseOf } from "../engine/ambience";
import type { GameState } from "../engine/types";
import { h, shape } from "../ui/dom";
import { layer } from "./layer";

function door(s: GameState): HTMLElement | false {
  if (s.scene.includes("doorGone")) return false;
  const open = s.scene.includes("doorOpen");
  const looksBack = poseOf(s, "Theo") === "lookBack";
  const leaving = poseOf(s, "class") === "leaving";
  const people = looksBack ? doorwayArt(["Theo"], "lookBack") : leaving ? doorwayArt(CLASSMATES, null) : "";
  const label = looksBack
    ? "Theo in the doorway, looking back"
    : leaving
      ? "Four students leaving through the door"
      : open
        ? "The door, open"
        : "The door, closed";
  return shape("door", label, doorArt(open, s.scene.includes("clockMoved"), people));
}

export function clock(s: GameState): HTMLElement {
  const moved = s.scene.includes("clockMoved");
  const { thirteenthHour } = depthChanges(moved ? 0 : s.depth);
  const label = moved ? "The clock, at 2:18" : "The clock, stopped at 2:17";
  return shape("clock", thirteenthHour ? `${label}. It has thirteen hours.` : label, clockArt(moved, thirteenthHour));
}

/** The words on the sign are what the rules turn on, so they are real text. */
export function phoneSign(s: GameState): HTMLElement {
  return h("p", { class: "phone-sign" }, signText(s.scene.includes("signInOrder")));
}

function telephone(s: GameState): HTMLElement {
  const pose = poseOf(s, "phone");
  const state = pose === "ringing" || pose === "offHook" ? pose : "quiet";
  const label = {
    ringing: "The telephone on the wall, ringing. The sign beside it says:",
    offHook: "The telephone on the wall, off the hook. The sign beside it says:",
    quiet: "The telephone on the wall. The sign beside it says:",
  }[state];
  return h("div", { class: "telephone" }, shape("phone", label, phoneArt(state)), phoneSign(s));
}

export function rightView(s: GameState): HTMLElement[] {
  const { twinRoom } = depthChanges(s.scene.includes("clockMoved") ? 0 : s.depth);
  return [
    layer(
      139,
      "right-wall",
      h("div", { class: "clock-side" }, clock(s), s.room === "dismissal" && telephone(s)),
      h("div", { class: "door-space" }, door(s)),
      shape("window", twinRoom ? "The window. It looks into an identical classroom." : "The window. Fog.", windowArt(twinRoom)),
    ),
  ];
}
