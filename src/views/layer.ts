import { h } from "../ui/dom";

type Child = Parameters<typeof h>[2];

/**
 * A sheet of scenery standing at a depth. It is laid out exactly as it should look from
 * the front, then moved away and enlarged to match (see `.layer`). Depth shows only when
 * the camera moves. The camera's far wall is at 140; smaller numbers are closer.
 */
export function layer(far: number, className: string, ...children: Child[]): HTMLElement {
  return h("div", { class: `layer ${className}`, style: `--far:${far}` }, ...children);
}
