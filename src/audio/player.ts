import { humLevel, soundsFor } from "../engine/ambience";
import type { GameState } from "../engine/types";
import { SOUNDS, startHum } from "./synth";

/** Plays the sound of a state. Safe to use where audio is missing or blocked. */
export function createPlayer() {
  let ctx: AudioContext | null = null;
  let master: GainNode;
  let hum: GainNode;
  let volume = 0;
  let paused = false;

  /** Browsers allow sound only after the player has pressed something. */
  function wake() {
    if (ctx) return;
    try {
      ctx = new AudioContext();
      const limiter = ctx.createDynamicsCompressor();
      master = ctx.createGain();
      master.gain.value = volume;
      master.connect(limiter).connect(ctx.destination);
      hum = startHum(ctx, master);
    } catch {
      ctx = null; // no audio here; captions carry everything
    }
  }

  return {
    setVolume(percent: number, muted: boolean) {
      volume = muted ? 0 : percent / 100;
      if (ctx) master.gain.setTargetAtTime(volume, ctx.currentTime, 0.05);
    },
    update(prev: GameState, next: GameState) {
      wake();
      if (!ctx) return;
      if (ctx.state === "suspended" && !paused) void ctx.resume();
      const level = humLevel(next);
      // The hum returns slowly, but when it stops, it stops.
      const falling = level < humLevel(prev);
      hum.gain.cancelScheduledValues(ctx.currentTime);
      hum.gain.setTargetAtTime(level, ctx.currentTime, falling ? 0.015 : 0.5);
      for (const sound of soundsFor(prev, next)) {
        if (sound !== "hum") SOUNDS[sound](ctx, master, ctx.currentTime + 0.02);
      }
    },
    pause() {
      paused = true;
      void ctx?.suspend();
    },
    resume() {
      paused = false;
      void ctx?.resume();
    },
  };
}
