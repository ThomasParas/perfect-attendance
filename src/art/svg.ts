/** Builds an SVG from art written in this project. Never pass player input here. */
export function svg(viewBox: string, art: string, attrs: Record<string, string> = {}): SVGSVGElement {
  const template = document.createElement("template");
  template.innerHTML = `<svg viewBox="${viewBox}" aria-hidden="true" focusable="false">${art}</svg>`;
  const el = template.content.firstElementChild as SVGSVGElement;
  for (const [name, value] of Object.entries(attrs)) el.setAttribute(name, value);
  return el;
}

export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Blends two #rrggbb colors. */
export function mixColor(a: string, b: string, t: number): string {
  const part = (hex: string, i: number) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
  return `#${[0, 1, 2].map((i) => Math.round(mix(part(a, i), part(b, i), t)).toString(16).padStart(2, "0")).join("")}`;
}

/** Numbers that look random but are the same every time, so redraws never jump. */
export function seeded(seed: number): () => number {
  let n = seed;
  return () => {
    n = (n * 48271) % 2147483647;
    return n / 2147483647;
  };
}

let ids = 0;
export const uniqueId = (name: string) => `${name}-${ids++}`;

export const INK = "#1f211b";
