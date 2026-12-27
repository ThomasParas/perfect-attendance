import { doorwayArt } from "../art/people";
import { clockArt, doorArt, sideWall, windowArt } from "../art/room";
import { CLASSMATES } from "../content/common";
import { depthChanges, poseOf } from "../engine/ambience";
import type { GameState } from "../engine/types";
import { h, shape } from "../ui/dom";
import { backdrop } from "./backdrop";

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

export function rightView(s: GameState): HTMLElement {
  const moved = s.scene.includes("clockMoved");
  const { twinRoom, thirteenthHour } = depthChanges(moved ? 0 : s.depth);
  const clock = moved ? "The clock, at 2:18" : "The clock, stopped at 2:17";
  return h(
    "div",
    { class: `view right room-${s.room}` },
    backdrop(sideWall()),
    shape("clock", thirteenthHour ? `${clock}. It has thirteen hours.` : clock, clockArt(moved, thirteenthHour)),
    h("div", { class: "door-space" }, door(s)),
    shape("window", twinRoom ? "The window. It looks into an identical classroom." : "The window. Fog.", windowArt(twinRoom)),
  );
}
