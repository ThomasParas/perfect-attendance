import { INK, mix, mixColor, uniqueId } from "./svg";

// The Substitute and Wren share one drawing with two sets of measurements.
// `t` moves from hers (0) to Wren's (1).

interface Features {
  halfWidth: number;
  chin: number;
  eyeGap: number; // from the middle of the face
  eyeY: number;
  eyeW: number;
  eyeH: number;
  iris: number;
  unlevel: number; // how much higher one eye sits
  browY: number;
  browTilt: number;
  noseY: number;
  mouthY: number;
  skin: string;
  hair: string;
}

const HER: Features = {
  halfWidth: 37, chin: 62, eyeGap: 21.5, eyeY: -13, eyeW: 8.2, eyeH: 6.6, iris: 2.1, unlevel: 2.6,
  browY: -29, browTilt: 0, noseY: 12, mouthY: 31, skin: "#d9d6c4", hair: "#54564f",
};

const WREN: Features = {
  halfWidth: 41, chin: 54, eyeGap: 16.5, eyeY: -2, eyeW: 7.4, eyeH: 4.7, iris: 3.9, unlevel: 0,
  browY: -14, browTilt: 2.4, noseY: 14, mouthY: 29, skin: "#cda283", hair: "#5b3b29",
};

export type Mouth = { kind: "smile"; width: number; lift: number } | { kind: "open" | "closed" | "delighted" | "human" };

function blend(t: number): Features {
  const out = {} as Record<string, number | string>;
  for (const key of Object.keys(HER) as (keyof Features)[]) {
    const [a, b] = [HER[key], WREN[key]];
    out[key] = typeof a === "string" ? mixColor(a, b as string, t) : mix(a, b as number, t);
  }
  return out as unknown as Features;
}

/** Her smile: thin, bloodless, and by 5 wider than a face should allow. */
export const smileOf = (smile: number): Mouth => ({
  kind: "smile",
  width: mix(17, 38, smile / 5),
  lift: mix(1.5, 13, smile / 5),
});

function mouthArt(mouth: Mouth, y: number, t: number): string {
  const lip = mixColor("#8d8478", "#8f5448", t);
  switch (mouth.kind) {
    case "smile": {
      const { width: w, lift } = mouth;
      const crease = lift > 5 ? `<path d="M${-w - 1.5} ${y - lift - 3}q-2.4 3-.4 6.4M${w + 1.5} ${y - lift - 3}q2.4 3 .4 6.4" stroke-width=".8" opacity=".55"/>` : "";
      return `<g fill="none" stroke="${INK}" stroke-linecap="round">
        <path d="M${-w} ${y - lift}C${-w * 0.55} ${y + 3} ${w * 0.55} ${y + 3} ${w} ${y - lift}" stroke-width="1.5"/>
        <path d="M${-w * 0.5} ${y + 4.6}Q0 ${y + 6.4} ${w * 0.5} ${y + 4.6}" stroke="${lip}" stroke-width="1.1" opacity=".6"/>${crease}</g>`;
    }
    case "delighted": {
      // The one time she shows teeth: a single unbroken strip.
      const top = `M-38 ${y - 13}C-21 ${y + 1} 21 ${y + 1} 38 ${y - 13}`;
      return `<path d="${top}C22 ${y + 10} -22 ${y + 10} -38 ${y - 13}Z" fill="#efecdc" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>`;
    }
    case "open":
      return `<path d="M-19 ${y - 3}C-10 ${y - 6} 10 ${y - 6} 19 ${y - 3}C15 ${y + 10} -15 ${y + 10} -19 ${y - 3}Z" fill="#0d0e0b"/>
        <path d="M-23 ${y - 4}Q-20 ${y - 3.4} -19 ${y - 3}M23 ${y - 4}Q20 ${y - 3.4} 19 ${y - 3}" fill="none" stroke="${INK}" stroke-width="1.1" stroke-linecap="round"/>`;
    case "closed":
      return `<path d="M-9 ${y + 1}H9" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/>`;
    case "human":
      return `<g fill="none" stroke-linecap="round"><path d="M-13 ${y - 2}Q0 ${y + 5} 13 ${y - 2}" stroke="#4d2a22" stroke-width="1.8"/>
        <path d="M-6 ${y + 5.5}Q0 ${y + 7} 6 ${y + 5.5}" stroke="${lip}" stroke-width="1.8" opacity=".6"/></g>`;
  }
}

/** The face, centred on 0,0 and about 84 wide by 130 tall. */
export function faceArt(t: number, mouth: Mouth): string {
  const f = blend(t);
  const w = f.halfWidth;
  // Cheap school portraits are printed in layers. Hers have slipped.
  const slip = 1 - t;
  const dots = uniqueId("dots");
  const head = `M${-w} -14C${-w} -52 ${w} -52 ${w} -14C${w} 16 ${w * 0.72} ${f.chin} 0 ${f.chin}C${-w * 0.72} ${f.chin} ${-w} 16 ${-w} -14Z`;

  // Her hair is one smooth moulded shape. Wren's fringe falls across it as she changes.
  const back = `M${-w - 7} 24C${-w - 14} -40 -34 -68 0 -68C34 -68 ${w + 14} -40 ${w + 7} 24C${w + 6} 34 ${w - 2} 34 ${w - 3} 24L${w - 3} -10L${-w + 3} -10L${-w + 3} 24C${-w + 2} 34 ${-w - 6} 34 ${-w - 7} 24Z`;
  const cap = `M${-w - 2} -8C${-w - 2} -34 -22 -39 -3 -41C22 -39 ${w + 2} -34 ${w + 2} -8C${w + 9} -56 24 -67 0 -67C-24 -67 ${-w - 9} -56 ${-w - 2} -8Z`;
  const fringe = `M-34 -34C-30 -17 -20 -19 -17 -24C-14 -15 -4 -17 -2 -24C4 -14 14 -17 16 -25C21 -17 32 -19 35 -34C24 -52 -24 -52 -34 -34Z`;

  const eye = (side: -1 | 1) => {
    const x = side * f.eyeGap;
    const y = f.eyeY - (side === 1 ? f.unlevel : 0);
    const lid = mix(0.7, 1.9, t);
    return `<ellipse cx="${x}" cy="${y}" rx="${f.eyeW}" ry="${f.eyeH}" fill="#f1efe2"/>
      <circle cx="${x + side * slip * 0.9}" cy="${y}" r="${f.iris}" fill="${INK}"/>
      <path d="M${x - f.eyeW} ${y}Q${x} ${y - f.eyeH * 2.05} ${x + f.eyeW} ${y}" fill="none" stroke="${INK}" stroke-width="${lid}" stroke-linecap="round"/>
      <path d="M${x - f.eyeW} ${y}Q${x} ${y + f.eyeH * 2} ${x + f.eyeW} ${y}" fill="none" stroke="${INK}" stroke-width=".7" opacity=".7"/>
      <path d="M${x - 8} ${f.browY + (side === -1 ? 0 : f.browTilt)}Q${x} ${f.browY - 3.2} ${x + 8} ${f.browY + (side === -1 ? f.browTilt : 0)}" fill="none" stroke="${f.hair}" stroke-width="${mix(1.1, 2.6, t)}" stroke-linecap="round"/>`;
  };

  const features = `${eye(-1)}${eye(1)}
    <path d="M${-2.5 - t} ${f.noseY}q${2.5 + t} 2.6 ${5 + 2 * t} 0" fill="none" stroke="${INK}" stroke-width="1" stroke-linecap="round" opacity=".7"/>
    ${mouthArt(mouth, f.mouthY, t)}`;

  const freckles = [[-22, 9], [-17, 12], [-26, 13], [-13, 8], [16, 9], [21, 12], [25, 8], [13, 12]]
    .map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".95"/>`)
    .join("");

  const [shade, socket, hairTone, faceClip] = ["shade", "socket", "hair", "clip"].map(uniqueId);
  const shadow = mixColor("#3f4a3d", "#6b3a26", t);
  const strands = [-30, -22, -13, -4, 5, 14, 23, 31]
    .map((x) => `<path d="M${x * 0.35} -66C${x * 0.9} -60 ${x * 1.1} -52 ${x * 1.18} -40"/>`)
    .join("");

  return `<defs>
      <pattern id="${dots}" width="2.6" height="2.6" patternUnits="userSpaceOnUse" patternTransform="rotate(28)">
        <circle cx="1.3" cy="1.3" r=".62" fill="#3d4a3b"/></pattern>
      <radialGradient id="${shade}" cx=".46" cy=".42" r=".62"><stop offset=".45" stop-color="${shadow}" stop-opacity="0"/>
        <stop offset=".8" stop-color="${shadow}" stop-opacity=".3"/><stop offset="1" stop-color="${shadow}" stop-opacity=".75"/></radialGradient>
      <radialGradient id="${socket}"><stop offset="0" stop-color="${shadow}" stop-opacity="${mix(0.75, 0.3, t)}"/><stop offset="1" stop-color="${shadow}" stop-opacity="0"/></radialGradient>
      <linearGradient id="${hairTone}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mixColor(f.hair, "#ffffff", 0.16)}"/>
        <stop offset=".5" stop-color="${f.hair}"/><stop offset="1" stop-color="${mixColor(f.hair, "#000000", 0.4)}"/></linearGradient>
      <clipPath id="${faceClip}"><path d="${head}"/></clipPath></defs>
    <path d="${back}" fill="url(#${hairTone})"/>
    <path d="${head}" fill="${mixColor(f.skin, "#7f9a83", slip * 0.55)}"/>
    <g transform="translate(${4.6 * slip} ${-2.8 * slip})"><path d="${head}" fill="${f.skin}"/></g>
    <g clip-path="url(#${faceClip})">
      <ellipse cx="${-f.eyeGap}" cy="${f.eyeY + 1}" rx="17" ry="14" fill="url(#${socket})"/>
      <ellipse cx="${f.eyeGap}" cy="${f.eyeY + 1 - f.unlevel}" rx="17" ry="14" fill="url(#${socket})"/>
      <path d="M-3.5 ${f.eyeY + 4}Q-6.5 ${f.noseY - 4} -5 ${f.noseY + 1}L-1 ${f.noseY + 2}Q-3 ${f.noseY - 8} -3.5 ${f.eyeY + 4}Z" fill="${shadow}" opacity=".22"/>
      <path d="${head}" fill="url(#${shade})"/>
      <path d="${head}" fill="url(#${dots})" opacity="${mix(0.3, 0.05, t)}"/>
    </g>
    <g fill="#8a5a40" opacity="${t * 0.75}">${freckles}</g>
    <g transform="translate(${-5 * slip} ${2.4 * slip})" opacity="${0.34 * slip}" style="mix-blend-mode:multiply">${features}</g>
    ${features}
    <path d="${cap}" fill="url(#${hairTone})"/>
    <path d="${fringe}" fill="${f.hair}" opacity="${Math.min(1, t * 1.25)}"/>
    <g fill="none" stroke="#000" stroke-width=".7" opacity=".22">${strands}</g>
    <path d="M-20 -58C-6 -63 8 -62 20 -56" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity="${mix(0.2, 0.1, t)}"/>`;
}
