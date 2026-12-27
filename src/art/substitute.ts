import { likeness, poseOf } from "../engine/ambience";
import type { GameState } from "../engine/types";
import { faceArt, type Mouth, smileOf } from "./face";
import { INK, mixColor, svg, uniqueId } from "./svg";

const HER_SKIN = "#d3d0bd";
const WREN_SKIN = "#cda283";

/** Folded hands, with fingers a joint too long. */
function hands(skin: string): string {
  const finger = (x: number, y: number, dx: number) => {
    const d = `M${x} ${y}q${dx * 0.5} 1 ${dx} 13`;
    return `<path d="${d}" stroke="${INK}" stroke-width="7.4"/><path d="${d}" stroke="${skin}" stroke-width="5.8"/>`;
  };
  const row = (x: number, y: number, dx: number) => [0, 1, 2, 3].map((i) => finger(x, y + i * 7, dx - i * Math.sign(dx) * 3)).join("");
  return `<g fill="none" stroke-linecap="round">${row(131, 384, 45)}${row(169, 380, -45)}</g>`;
}

function body(skin: string): string {
  const cloth = uniqueId("cloth");
  const buttons = [222, 262, 302, 342].map((y) => `<circle cx="150" cy="${y}" r="3" fill="#6b6e67" stroke="${INK}" stroke-width=".7"/>`).join("");
  const ribs = Array.from({ length: 21 }, (_, i) => `<path d="M${105 + i * 4.5} 470v18"/>`).join("");
  const arm = (flip: boolean) => {
    const d = "M116 190C103 236 93 290 95 334Q97 366 129 388";
    return `<g ${flip ? 'transform="translate(300 0) scale(-1 1)"' : ""} fill="none" stroke-linecap="butt">
      <path d="${d}" stroke="${INK}" stroke-width="27.4"/><path d="${d}" stroke="#979a93" stroke-width="25"/>
      <path d="M109 206C99 246 91 296 91 332" stroke="#fff" stroke-width="5" opacity=".13"/>
      <path d="M120 380l12 9" stroke="#7f827b" stroke-width="25"/></g>`;
  };
  return `<defs><linearGradient id="${cloth}" x1="0" x2="1"><stop offset="0" stop-color="#7d8079"/><stop offset=".45" stop-color="#a3a69f"/><stop offset="1" stop-color="#7a7d76"/></linearGradient></defs>
    <path d="M106 480L99 900H201L194 480Z" fill="#40433d" stroke="${INK}"/>
    <path d="M150 490V900M128 490L124 900M172 490L176 900" stroke="#000" opacity=".22"/>
    <path d="M142 106C141 138 139 152 129 164L150 186L171 164C161 152 159 138 158 106Z" fill="${skin}" stroke="${INK}" stroke-width=".9"/>
    <path d="M142 106C142 124 141 138 139 148C146 132 154 132 161 148C159 138 158 124 158 106Z" fill="${INK}" opacity=".32"/>
    <path d="M133 158C117 166 106 172 103 188C103 260 106 380 104 488H196C194 380 197 260 197 188C194 172 183 166 167 158L150 206Z" fill="url(#${cloth})" stroke="${INK}" stroke-linejoin="round"/>
    <path d="M150 206V488" stroke="${INK}" stroke-width=".9" opacity=".8"/><path d="M155 208V470" stroke="${INK}" stroke-width=".5" opacity=".4"/>
    <g stroke="${INK}" stroke-width=".8" opacity=".35"><path d="M104 470H196"/>${ribs}</g>${buttons}
    <path d="M132 157L120 170L145 200L150 186Z M168 157L180 170L155 200L150 186Z" fill="#ece9da" stroke="${INK}" stroke-width=".9" stroke-linejoin="round"/>
    ${arm(false)}${arm(true)}${hands(skin)}`;
}

/** Her at a given smile and likeness. Her head is bent because the ceiling is in the way. */
export function substituteArt(mouth: Mouth, t: number): SVGSVGElement {
  const bend = 11 * (1 - t);
  return svg(
    "0 0 300 900",
    `<g stroke-width="1.2">${body(mixColor(HER_SKIN, WREN_SKIN, t))}</g><g transform="translate(${150 + bend * 0.7} 72) rotate(${bend})">${faceArt(t, mouth)}</g>`,
    { preserveAspectRatio: "xMidYMin meet" },
  );
}

export function substituteFor(s: GameState): SVGSVGElement {
  const pose = poseOf(s, "Substitute");
  if (pose === "human") return substituteArt({ kind: "human" }, 1);
  const mouth: Mouth =
    pose === "open" || pose === "closed" || pose === "delighted" ? { kind: pose } : smileOf(s.smile);
  return substituteArt(mouth, likeness(s.smile));
}
