import { frontWall } from "../art/room";
import { substituteFor } from "../art/substitute";
import { BOARD } from "../content/common";
import { poseOf } from "../engine/ambience";
import type { GameState, Pose } from "../engine/types";
import { h, shape } from "../ui/dom";
import { backdrop } from "./backdrop";

const DESCRIPTIONS: Partial<Record<Pose, string>> = {
  open: "The Substitute, her mouth open",
  closed: "The Substitute, not smiling",
  delighted: "The Substitute, delighted",
  human: "The Substitute, with Wren's face",
};

export function upView(s: GameState): HTMLElement {
  const pose = poseOf(s, "Substitute");
  const label = (pose && DESCRIPTIONS[pose]) ?? "The Substitute, far too tall for the room, hands folded, smiling";
  return h(
    "div",
    { class: `view up room-${s.room}` },
    backdrop(frontWall(s.room)),
    h("p", { class: "board" }, BOARD),
    s.scene.includes("substitute") && shape(`substitute steps-${s.hostSteps}`, label, substituteFor(s)),
  );
}
