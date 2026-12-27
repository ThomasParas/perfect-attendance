import type { Sound } from "../engine/types";

// Every sound is made here from oscillators and noise. No recordings, no licenses.
// Nothing starts at full level: each sound fades in, and peaks are kept low.

type Play = (ctx: BaseAudioContext, out: AudioNode, at: number) => void;

function noise(ctx: BaseAudioContext, seconds: number): AudioBufferSourceNode {
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * seconds), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  return source;
}

function filter(ctx: BaseAudioContext, type: BiquadFilterType, frequency: number, q = 1): BiquadFilterNode {
  const node = ctx.createBiquadFilter();
  node.type = type;
  node.frequency.value = frequency;
  node.Q.value = q;
  return node;
}

/** A gain that rises to `peak` and falls away again. */
function swell(ctx: BaseAudioContext, at: number, attack: number, hold: number, release: number, peak: number): GainNode {
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0, at);
  gain.gain.linearRampToValueAtTime(peak, at + attack);
  gain.gain.setValueAtTime(peak, at + attack + hold);
  gain.gain.linearRampToValueAtTime(0, at + attack + hold + release);
  return gain;
}

function osc(ctx: BaseAudioContext, type: OscillatorType, frequency: number, at: number, seconds: number): OscillatorNode {
  const node = ctx.createOscillator();
  node.type = type;
  node.frequency.value = frequency;
  node.start(at);
  node.stop(at + seconds);
  return node;
}

/** Two low notes slightly out of tune, so they beat against each other. */
const tone: Play = (ctx, out, at) => {
  const gain = swell(ctx, at, 0.6, 0.5, 1.4, 0.1);
  osc(ctx, "sine", 73, at, 2.6).connect(gain);
  osc(ctx, "sine", 75.5, at, 2.6).connect(gain);
  // Laptop speakers cannot play notes this low, so add a quiet one they can.
  const overtone = ctx.createGain();
  overtone.gain.value = 0.35;
  osc(ctx, "sine", 219, at, 2.6).connect(overtone).connect(gain);
  gain.connect(out);
};

/** An old electric school bell, heard from down the hall. */
const bell: Play = (ctx, out, at) => {
  const start = at + 0.9; // the silence comes first
  const gain = swell(ctx, start, 0.5, 1.1, 1.2, 0.07);
  const strike = ctx.createGain();
  strike.gain.value = 0.6;
  const hammer = osc(ctx, "triangle", 13, start, 3);
  const depth = ctx.createGain();
  depth.gain.value = 0.4;
  hammer.connect(depth).connect(strike.gain);
  for (const [frequency, level] of [[620, 1], [1487, 0.5], [2391, 0.22]]) {
    const partial = ctx.createGain();
    partial.gain.value = level;
    osc(ctx, "sine", frequency, start, 3).connect(partial).connect(strike);
  }
  strike.connect(filter(ctx, "lowpass", 2200)).connect(gain).connect(out);
};

/** Wood on floor tile, pushed in without hurry. */
const chair: Play = (ctx, out, at) => {
  const gain = swell(ctx, at, 0.12, 0.35, 0.25, 0.42);
  const band = filter(ctx, "bandpass", 420, 5);
  band.frequency.linearRampToValueAtTime(640, at + 0.7);
  const judder = ctx.createGain();
  judder.gain.value = 0.6;
  const rate = osc(ctx, "sawtooth", 34, at, 0.8);
  const depth = ctx.createGain();
  depth.gain.value = 0.4;
  rate.connect(depth).connect(judder.gain);
  const source = noise(ctx, 0.8);
  source.connect(band).connect(judder).connect(gain).connect(out);
  source.start(at);
};

/** A six-sided pencil ticking to a stop. */
const pencil: Play = (ctx, out, at) => {
  let when = at + 0.05;
  for (let i = 0; i < 15; i++) {
    const gain = swell(ctx, when, 0.006, 0, 0.05, 0.24 * (1 - i / 17));
    const source = noise(ctx, 0.07);
    source.connect(filter(ctx, "bandpass", 1500 + (i % 2) * 260, 7)).connect(gain).connect(out);
    source.start(when);
    when += 0.07 + i * 0.016;
  }
};

const page: Play = (ctx, out, at) => {
  const gain = swell(ctx, at, 0.14, 0.05, 0.28, 0.075);
  const band = filter(ctx, "bandpass", 1800, 0.8);
  band.frequency.linearRampToValueAtTime(4200, at + 0.45);
  const source = noise(ctx, 0.6);
  source.connect(band).connect(gain).connect(out);
  source.start(at);
};

/** Several voices laughing, with everything but the shape of it lost in the wall. */
const laugh: Play = (ctx, out, at) => {
  const wall = filter(ctx, "lowpass", 480, 0.7);
  const gain = swell(ctx, at, 0.8, 1.6, 1.4, 0.5);
  wall.connect(gain).connect(out);
  const voices = [[196, 0.18, 0], [247, 0.21, 0.25], [294, 0.17, 0.6], [330, 0.2, 0.1], [220, 0.23, 0.9]];
  for (const [pitch, gap, delay] of voices) {
    const vowel = filter(ctx, "bandpass", 700, 2);
    vowel.connect(wall);
    for (let i = 0; i < 11; i++) {
      const when = at + delay + i * gap;
      const ha = swell(ctx, when, 0.03, 0.03, 0.08, 0.16 * (1 - i / 14));
      const voice = osc(ctx, "sawtooth", pitch * (1.08 - i * 0.012), when, 0.16);
      voice.connect(ha).connect(vowel);
    }
  }
};

const intercom: Play = (ctx, out, at) => {
  const gain = swell(ctx, at, 0.08, 0.3, 0.35, 0.3);
  const band = filter(ctx, "bandpass", 1700, 1.4);
  const source = noise(ctx, 0.8);
  // Drop most of the noise so it crackles instead of hissing.
  const data = source.buffer!.getChannelData(0);
  for (let i = 0; i < data.length; i++) if (Math.random() > 0.06) data[i] *= 0.12;
  source.connect(band).connect(gain).connect(out);
  source.start(at);
};

const phone: Play = (ctx, out, at) => {
  for (const start of [at + 0.2, at + 2.4]) {
    const gain = swell(ctx, start, 0.15, 0.8, 0.3, 0.035);
    osc(ctx, "sine", 440, start, 1.3).connect(gain);
    osc(ctx, "sine", 480, start, 1.3).connect(gain);
    gain.connect(out);
  }
};

export const SOUNDS: Record<Exclude<Sound, "hum">, Play> = { tone, bell, chair, pencil, page, laugh, intercom, phone };

/** The lights. Runs until its gain is taken down. */
export function startHum(ctx: BaseAudioContext, out: AudioNode): GainNode {
  const level = ctx.createGain();
  level.gain.value = 0;
  const soft = filter(ctx, "lowpass", 620, 0.5);
  for (const [frequency, amount, type] of [
    [120, 0.05, "sawtooth"],
    [120.6, 0.03, "sawtooth"],
    [240, 0.025, "sine"],
  ] as const) {
    const part = ctx.createGain();
    part.gain.value = amount;
    const source = ctx.createOscillator();
    source.type = type;
    source.frequency.value = frequency;
    source.connect(part).connect(soft);
    source.start();
  }
  soft.connect(level).connect(out);
  return level;
}
