import { h } from "../ui/dom";

/** A handwritten note. The writer's name is shown because handwriting alone is not readable by everyone. */
export function note(text: string, writer?: string, showWriter = true): HTMLElement {
  return h("p", { class: `handwriting by-${writer?.toLowerCase() ?? "class"}` }, writer && showWriter ? h("span", { class: "writer" }, writer) : null, text);
}
