import { currentCue, scriptOf } from "./reducer";
import type { GameState, Line, Pose, Sound } from "./types";

// Light, sound and poses are worked out from the script position and never
// stored, so a pause, retry or replay cannot leave them out of step.

function linesAt(s: GameState): Line[] {
  const cue = currentCue(s);
  return s.phase === "playing" && cue && "lines" in cue ? (cue.lines ?? []) : [];
}

/** Every line reached so far in the running script, newest first. */
function linesSoFar(s: GameState): Line[] {
  return scriptOf(s)
    .slice(0, s.cueIndex + 1)
    .flatMap((cue) => ("lines" in cue ? (cue.lines ?? []) : []))
    .reverse();
}

/** 0 is silence, 1 is the usual room. */
export function humLevel(s: GameState): number {
  if (s.phase !== "playing" || s.stage === "bedroom" || s.stage === "title") return 0;
  return linesSoFar(s).find((l) => l.hum !== undefined)?.hum ?? 1;
}

/** 0 is the usual light, 1 is the light in total silence. The room dims with the hum until time moves again. */
export function darkness(s: GameState): number {
  const inClassroom = s.phase === "playing" && (s.stage === "room" || s.stage === "front");
  return inClassroom && !s.scene.includes("clockMoved") ? 1 - humLevel(s) : 0;
}

export function poseOf(s: GameState, who: string): Pose | null {
  return linesSoFar(s).find((l) => l.pose?.who === who)?.pose?.as ?? null;
}

/** One-off sounds caused by moving from one state to the next. */
export function soundsFor(prev: GameState, next: GameState): Sound[] {
  const sounds: Sound[] = [];
  if (prev.phase === "title" && next.phase === "playing") sounds.push("hum");
  if (prev.phase === "playing" && next.phase === "failure") return ["bell"];

  if (currentCue(prev) !== currentCue(next)) {
    for (const line of linesAt(next)) {
      if (line.sound) sounds.push(line.sound);
      if (line.speaker === "SUBSTITUTE") sounds.push("tone");
    }
  }
  if (next.scene.includes("bookOpen") && !prev.scene.includes("bookOpen")) sounds.push("page");
  if (next.register.filter((r) => r.marked).length > prev.register.filter((r) => r.marked).length) {
    sounds.unshift("intercom");
  }
  // Theo's note: "I can still hear the class."
  if (next.view === "down" && prev.view !== "down" && next.scene.includes("theoNote")) sounds.push("laugh");
  return sounds;
}

/** What has gone wrong with the room. Each depth keeps the earlier changes. */
export function depthChanges(depth: number) {
  return {
    bag: depth >= 1,
    twinRoom: depth >= 2,
    jacket: depth >= 3,
    thirteenthHour: depth >= 3,
    figure: depth >= 4,
  };
}

/** How far her features have moved toward Wren's, from 0 to 1. She never quite gets there. */
export function likeness(smile: number): number {
  return Math.max(0, (smile - 1) / 4) * 0.72;
}
