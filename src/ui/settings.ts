import { h } from "./dom";

export interface Settings {
  textSize: 100 | 125 | 150;
  plainFont: boolean;
  reducedMotion: boolean | null; // null follows the system setting
  captions: boolean;
  volume: number; // 0 to 100
  muted: boolean;
}

export const DEFAULTS: Settings = {
  textSize: 100,
  plainFont: false,
  reducedMotion: null,
  captions: true,
  volume: 70,
  muted: false,
};

const KEY = "perfect-attendance-settings";
const TEXT_SIZES = [100, 125, 150] as const;

/** Reads saved settings, replacing anything missing or invalid with its default. */
export function parseSettings(raw: string | null): Settings {
  let saved: Record<string, unknown> = {};
  try {
    saved = (JSON.parse(raw ?? "{}") as Record<string, unknown> | null) ?? {};
  } catch {
    // Broken storage: use the defaults.
  }
  const flag = (key: "plainFont" | "captions" | "muted") =>
    typeof saved[key] === "boolean" ? (saved[key] as boolean) : DEFAULTS[key];
  const volume = saved.volume;
  return {
    textSize: TEXT_SIZES.find((size) => size === saved.textSize) ?? DEFAULTS.textSize,
    plainFont: flag("plainFont"),
    reducedMotion: typeof saved.reducedMotion === "boolean" ? saved.reducedMotion : null,
    captions: flag("captions"),
    volume: typeof volume === "number" && volume >= 0 && volume <= 100 ? volume : DEFAULTS.volume,
    muted: flag("muted"),
  };
}

export function loadSettings(): Settings {
  try {
    return parseSettings(localStorage.getItem(KEY));
  } catch {
    return { ...DEFAULTS };
  }
}

function saveSettings(settings: Settings) {
  try {
    localStorage.setItem(KEY, JSON.stringify(settings));
  } catch {
    // Private windows may refuse storage. The choice still applies until the page closes.
  }
}

const systemMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)");

export function motionReduced(settings: Settings): boolean {
  return settings.reducedMotion ?? systemMotion().matches;
}

function applyToPage(settings: Settings) {
  const root = document.documentElement;
  root.style.fontSize = `${settings.textSize}%`;
  root.dataset.text = String(settings.textSize); // the layout makes room for larger text
  root.classList.toggle("plain-font", settings.plainFont);
  root.classList.toggle("still", motionReduced(settings));
  root.classList.toggle("no-captions", !settings.captions);
}

interface Hooks {
  onChange: (settings: Settings) => void;
  onPause: () => void;
  onResume: () => void;
}

/** The pause screen, which also holds every setting. */
export function mountSettings(root: HTMLElement, hooks: Hooks): Settings {
  const settings = loadSettings();
  const changed = () => {
    applyToPage(settings);
    saveSettings(settings);
    hooks.onChange(settings);
  };

  const checkbox = (label: string, checked: boolean, set: (on: boolean) => void) => {
    const input = h("input", { type: "checkbox" }) as HTMLInputElement;
    input.checked = checked;
    input.addEventListener("change", () => {
      set(input.checked);
      changed();
    });
    return h("label", { class: "setting" }, input, h("span", {}, label));
  };

  const sizes = h(
    "fieldset",
    { class: "setting sizes" },
    h("legend", {}, "Text size"),
    ...TEXT_SIZES.map((size) => {
      const input = h("input", { type: "radio", name: "text-size", value: String(size) }) as HTMLInputElement;
      input.checked = settings.textSize === size;
      input.addEventListener("change", () => {
        settings.textSize = size;
        changed();
      });
      return h("label", {}, input, h("span", {}, `${size}%`));
    }),
  );

  const volume = h("input", { type: "range", min: "0", max: "100", step: "5" }) as HTMLInputElement;
  volume.value = String(settings.volume);
  volume.addEventListener("input", () => {
    settings.volume = Number(volume.value);
    changed();
  });

  const resume = h("button", { type: "button" }, "Resume");
  const dialog = h(
    "dialog",
    { id: "pause", "aria-labelledby": "pause-title" },
    h("h2", { id: "pause-title" }, "Paused"),
    sizes,
    checkbox("Plain font for handwriting", settings.plainFont, (on) => (settings.plainFont = on)),
    checkbox("Reduced motion", motionReduced(settings), (on) => (settings.reducedMotion = on)),
    checkbox("Sound captions", settings.captions, (on) => (settings.captions = on)),
    h("label", { class: "setting volume" }, h("span", {}, "Volume"), volume),
    checkbox("Mute", settings.muted, (on) => (settings.muted = on)),
    resume,
  ) as HTMLDialogElement;

  const open = h("button", { type: "button", id: "pause-button" }, "Pause and settings");
  const pause = () => {
    if (dialog.open) return;
    dialog.showModal();
    document.documentElement.classList.add("paused");
    hooks.onPause();
  };
  open.addEventListener("click", pause);
  resume.addEventListener("click", () => dialog.close());
  dialog.addEventListener("close", () => {
    document.documentElement.classList.remove("paused");
    hooks.onResume();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || dialog.open) return;
    e.preventDefault(); // or the same key press would close it again
    pause();
  });
  systemMotion().addEventListener("change", () => applyToPage(settings));

  root.append(open, dialog);
  applyToPage(settings);
  return settings;
}
