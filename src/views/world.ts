import { wallArt } from "../art/room";
import type { GameState, RoomId, View } from "../engine/types";
import { h } from "../ui/dom";
import { leftView } from "./left";
import { rightView } from "./right";
import { frontWallThings, upView } from "./up";

type Side = Exclude<View, "down">;

/** Matches the turn in style.css. */
const TURN_MS = 850;

const THINGS: Record<Side, (s: GameState) => HTMLElement[]> = { up: upView, left: leftView, right: rightView };
const SIDES = Object.keys(THINGS) as Side[];
const YAW: Record<View, number> = { up: 0, down: 0, left: -90, right: 90 };

const isSide = (view: View | null): view is Side => view !== null && view !== "down";

/** For players who asked for less motion, the view cuts instead of turning. */
export const cuts = () => document.documentElement.classList.contains("still");

/**
 * The classroom: four walls, a floor and a ceiling around a camera that turns.
 * It stays in the page between draws, so a turn is never cut short by a new line.
 */
export function createWorld() {
  const wall = (side: string) => h("div", { class: `wall ${side}-wall`, "aria-hidden": "true" }, wallArt(), h("div", { class: "grain" }));
  const sides = {} as Record<Side, HTMLElement>;
  for (const side of SIDES) sides[side] = h("div", { class: `facing ${side}` });
  const front = h("div", { class: "facing front-things" });
  // Two pictures from the same camera: the bare room, then everything in it on top. In one picture, Safari
  // has to sort surfaces that cut through each other, and at some sizes it hides things behind their own wall.
  const picture = (name: string, ...parts: HTMLElement[]) =>
    h("div", { class: `picture ${name}` }, h("div", { class: "sway" }, h("div", { class: "camera" }, ...parts)));
  const el = h(
    "div",
    { class: "world" },
    picture("shell", ...["front", "left", "right", "back"].map(wall), h("div", { class: "ceiling" }), h("div", { class: "floor" })),
    picture("things", front, ...SIDES.map((side) => sides[side])),
  );
  el.hidden = true;

  let room: RoomId | null = null;
  let now: View | null = null; // where the camera points, or null when away from the room
  let settle: ReturnType<typeof setTimeout> | undefined;

  const hideFromReaders = (part: HTMLElement, hidden: boolean) =>
    hidden ? part.setAttribute("aria-hidden", "true") : part.removeAttribute("aria-hidden");

  function fill(side: Side, s: GameState, how: "" | "arriving-side" | "passing-side") {
    sides[side].replaceChildren(...THINGS[side](s));
    sides[side].className = `facing ${side} ${how}`;
  }

  function point(view: View) {
    el.style.setProperty("--yaw", `${YAW[view]}deg`);
    el.style.setProperty("--pitch", view === "down" ? "-40deg" : "0deg");
  }

  /** Clears whatever the camera has turned away from. */
  function finish() {
    clearTimeout(settle);
    settle = undefined;
    for (const side of SIDES) if (side !== now) sides[side].replaceChildren();
    el.hidden = !isSide(now);
  }

  return {
    el,
    show(s: GameState) {
      const from = now;
      now = s.view;
      if (room !== s.room) {
        room = s.room;
        el.className = `world room-${room}`;
        front.replaceChildren(frontWallThings(room));
      }
      const turning = from !== null && from !== now && !cuts();
      if (from !== now) {
        const sideways = turning && isSide(from) && isSide(now);
        el.classList.toggle("sideways", sideways);
        el.classList.toggle("sweep", sideways && from !== "up" && now !== "up");
      }
      if (turning && isSide(from)) {
        // Left as it was: a change made as the player looks away must not be seen happening.
        sides[from].className = `facing ${from} leaving-side`;
        if (isSide(now) && from !== "up" && now !== "up") fill("up", s, "passing-side");
      }
      if (turning && from === "down") {
        // Start from the desk, so there is something to look up from.
        el.hidden = false;
        point("down");
        void el.offsetWidth;
      }
      if (isSide(now)) fill(now, s, turning ? "arriving-side" : "");
      for (const side of SIDES) hideFromReaders(sides[side], side !== now);
      hideFromReaders(front, now !== "up");

      el.classList.toggle("cut", from === null || cuts());
      point(now);
      if (turning) {
        clearTimeout(settle);
        settle = setTimeout(finish, TURN_MS + 50);
      } else if (!settle || from === null || cuts()) {
        finish();
      }
    },
    /** Away from the classroom. */
    leave() {
      now = null;
      room = null;
      finish();
    },
  };
}
