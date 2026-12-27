import "@fontsource/architects-daughter/latin-400.css";
import "@fontsource/atkinson-hyperlegible/latin-400.css";
import "@fontsource/atkinson-hyperlegible/latin-400-italic.css";
import "@fontsource/atkinson-hyperlegible/latin-700.css";
import "@fontsource/covered-by-your-grace/latin-400.css";
import "@fontsource/old-standard-tt/latin-400.css";
import "@fontsource/old-standard-tt/latin-700.css";
import "@fontsource/reenie-beanie/latin-400.css";
import "@fontsource/shadows-into-light/latin-400.css";
import "./style.css";
import { createPlayer } from "./audio/player";
import { soundsFor } from "./engine/ambience";
import { currentCue, initialState, reduce } from "./engine/reducer";
import type { GameEvent, GameState } from "./engine/types";
import { createHold } from "./ui/hold";
import { mountSettings } from "./ui/settings";
import { mountShell } from "./ui/shell";

const root = document.querySelector<HTMLElement>("#app")!;
const player = createPlayer();
const hold = createHold();
let state: GameState = initialState();

const draw = mountShell(root, send, () => show(initialState()));

const settings = mountSettings(root, {
  onChange: ({ volume, muted }) => player.setVolume(volume, muted),
  onPause: () => {
    hold.pause();
    player.pause();
  },
  onResume: () => {
    hold.resume();
    player.resume();
  },
});
player.setVolume(settings.volume, settings.muted);

function send(event: GameEvent) {
  const next = reduce(state, event);
  if (next !== state) show(next);
}

function show(next: GameState) {
  const previous = state;
  state = next;
  draw(state, soundsFor(previous, next));
  player.update(previous, next);

  const cue = state.phase === "playing" ? currentCue(state) : undefined;
  if (cue?.kind === "pause") {
    const key = `${state.depth}:${state.room}:${state.segment}:${state.cueIndex}`;
    hold.start(key, cue.ms, () => send({ type: "PAUSE_OVER" }));
  } else {
    hold.cancel();
  }
}

draw(state);
