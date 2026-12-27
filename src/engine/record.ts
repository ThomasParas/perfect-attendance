import { ROOMS } from "../content/rooms";
import type { GameState, Skill } from "./types";

const SKILL_ORDER: Skill[] = ["condition", "exception", "sequence", "sourceCheck", "evidence", "detail", "crossText"];

/** Which skills were read right the first time. No score of any kind. */
export function readingRecord(s: Pick<GameState, "missed">): { skill: Skill; firstTime: boolean }[] {
  const missed = new Set<Skill>();
  for (const room of Object.values(ROOMS)) {
    for (const beat of [...room.beats.A, ...room.beats.B, ...room.tasks]) {
      if (s.missed.includes(beat.id)) beat.skills.forEach((skill) => missed.add(skill));
    }
  }
  return SKILL_ORDER.map((skill) => ({ skill, firstTime: !missed.has(skill) }));
}
