import { type Seat, seatArt } from "../art/people";
import { sideWall } from "../art/room";
import { CLASSMATES } from "../content/common";
import { depthChanges, poseOf } from "../engine/ambience";
import type { GameState } from "../engine/types";
import { h, shape } from "../ui/dom";
import { backdrop } from "./backdrop";

function describe(seat: Seat): string {
  if (seat.name) {
    if (seat.pose === "smile") return `${seat.name}, smiling the Substitute's smile`;
    if (seat.pose === "hands") return `${seat.name}, both hands over her mouth`;
    return seat.name;
  }
  const extras = [seat.bag && "a school bag", seat.jacket && "a jacket"].filter(Boolean).join(" and ");
  if (seat.figure) return `Someone sitting at the fifth desk, seen from behind, with ${extras}`;
  if (seat.pencil) return "An empty desk with a rolling pencil";
  return extras ? `An empty desk with ${extras}` : "An empty desk";
}

const seatView = (seat: Seat) =>
  h(
    "div",
    { class: "seat" },
    shape("", describe(seat), seatArt(seat)),
    // The card goes blank with the person.
    h("p", { class: "name-card", "aria-hidden": "true" }, seat.name),
  );

export function leftView(s: GameState): HTMLElement {
  const left = s.scene.includes("classLeft");
  const { bag, jacket, figure } = depthChanges(left ? 0 : s.depth);
  return h(
    "div",
    { class: `view left room-${s.room}` },
    backdrop(sideWall()),
    h(
      "div",
      { class: "seats" },
      ...CLASSMATES.map((name) => {
        const gone = s.misplaced.includes(name);
        return seatView({
          name: gone || left ? null : name,
          pushedIn: gone,
          pencil: name === "Theo" && gone && s.room === "attendance",
          pose: poseOf(s, name),
        });
      }),
      seatView({ name: null, bag, jacket, figure }),
    ),
  );
}
