import { noticesArt, shelvesArt, teacherChairArt, teacherDeskArt } from "../art/room";
import { substituteFor } from "../art/substitute";
import { BOARD } from "../content/common";
import { poseOf } from "../engine/ambience";
import type { GameState, Pose, RoomId } from "../engine/types";
import { h, shape } from "../ui/dom";
import { layer } from "./layer";

const DESCRIPTIONS: Partial<Record<Pose, string>> = {
  open: "The Substitute, her mouth open",
  closed: "The Substitute, not smiling",
  delighted: "The Substitute, delighted",
  human: "The Substitute, with Wren's face",
};

/** How far away she stands after each step. */
const STEP_DEPTH = [103, 90, 76, 62, 48];

/** What hangs on the front wall. It never changes, so it can be seen from the side too. */
export function frontWallThings(room: RoomId): HTMLElement {
  const beside = room === "library" ? h("div", { class: "shelves" }, shelvesArt()) : h("div", { class: "notices" }, noticesArt());
  return layer(139, "furniture", h("p", { class: "board" }, BOARD), beside);
}

export function upView(s: GameState): HTMLElement[] {
  const pose = poseOf(s, "Substitute");
  const label = (pose && DESCRIPTIONS[pose]) ?? "The Substitute, far too tall for the room, hands folded, smiling";
  const layers = [
    layer(118, "furniture", h("div", { class: "teacher-chair" }, teacherChairArt())),
    layer(104, "furniture", h("div", { class: "teacher-desk" }, teacherDeskArt())),
  ];
  if (s.scene.includes("substitute")) {
    layers.push(layer(STEP_DEPTH[s.hostSteps], "stands", h("div", { class: "her-shadow" }), shape(`substitute steps-${s.hostSteps}`, label, substituteFor(s))));
  }
  return layers;
}
