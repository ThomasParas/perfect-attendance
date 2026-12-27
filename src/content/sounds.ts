import type { Sound } from "../engine/types";

/** Captions in the wording of section 7. null means the line on screen already says it. */
export const SOUND_CAPTIONS: Record<Sound, string | null> = {
  hum: "Fluorescent hum",
  tone: null, // under the Substitute's lines
  bell: null,
  chair: "Chair scrape",
  pencil: null,
  page: "Page turn",
  laugh: "Distant class laughing through a wall",
  intercom: "Intercom crackle",
  phone: null,
};
