import { type Seat, seatArt } from "../art/people";
import { CLASSMATES } from "../content/common";
import { depthChanges, poseOf } from "../engine/ambience";
import type { GameState } from "../engine/types";
import { h, shape } from "../ui/dom";
import { layer } from "./layer";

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

/** Desks alternate between two rows, one a little further back. */
const seatView = (seat: Seat, i: number) =>
  layer(
    i % 2 === 1 ? 109 : 98,
    i % 2 === 1 ? "stands back-row" : "stands",
    h(
      "div",
      { class: "seat", style: `--seat:${i - 2}` },
      shape("", describe(seat), seatArt(seat)),
      // The card goes blank with the person.
      h("p", { class: "name-card", "aria-hidden": "true" }, seat.name),
    ),
  );

export function leftView(s: GameState): HTMLElement[] {
  const left = s.scene.includes("classLeft");
  const { bag, jacket, figure } = depthChanges(left ? 0 : s.depth);
  const seats = CLASSMATES.map((name): Seat => {
    const gone = s.misplaced.includes(name);
    return {
      name: gone || left ? null : name,
      pushedIn: gone,
      pencil: name === "Theo" && gone && s.room === "attendance",
      pose: poseOf(s, name),
    };
  });
  return [...seats, { name: null, bag, jacket, figure }].map(seatView);
}
