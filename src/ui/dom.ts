type Child = Node | string | null | false;

/** Small element builder. Text always goes in as text nodes, never as HTML. */
export function h(tag: string, attrs: Record<string, string> = {}, ...children: Child[]): HTMLElement {
  const el = document.createElement(tag);
  // Safari's Tab key skips buttons and checkboxes unless they ask for a tab stop.
  if (tag === "button" || tag === "input") el.tabIndex = 0;
  for (const [name, value] of Object.entries(attrs)) el.setAttribute(name, value);
  el.append(...children.filter((c) => c !== null && c !== false));
  return el;
}

/** A plain labelled shape. */
export function shape(className: string, label: string, ...children: Child[]): HTMLElement {
  return h("div", { class: `shape ${className}`, role: "img", "aria-label": label }, ...children);
}

export function button(key: string, label: string, onClick: () => void): HTMLButtonElement {
  const el = h("button", { type: "button", "data-key": key }, label) as HTMLButtonElement;
  el.addEventListener("click", onClick);
  return el;
}
