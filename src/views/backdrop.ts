import { h } from "../ui/dom";

/** Scenery behind a view, with film grain. Grain never covers text. */
export function backdrop(art: SVGSVGElement): HTMLElement {
  return h("div", { class: "backdrop" }, art, h("div", { class: "grain" }));
}
