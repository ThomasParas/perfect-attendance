import { svg } from "../art/svg";
import { h } from "./dom";

/** An award for perfect attendance. The line for the name is blank. */
export function certificate(title: HTMLElement): HTMLElement {
  const petals = Array.from({ length: 24 }, (_, i) => `<path d="M50 50L46 6Q50 0 54 6Z" transform="rotate(${i * 15} 50 50)"/>`).join("");
  const seal = svg("0 0 100 130", `<path d="M34 80L26 128L42 116L50 128L50 80ZM66 80L74 128L58 116L50 128L50 80Z" fill="#4f6b58"/><g fill="#b59a4c">${petals}</g><circle cx="50" cy="50" r="33" fill="#cdb568" stroke="#8d7431"/><circle cx="50" cy="50" r="27" fill="none" stroke="#8d7431" stroke-dasharray="2 2"/>`, { class: "seal" });
  return h("div", { class: "certificate" }, title, h("div", { class: "name-line" }), seal);
}
