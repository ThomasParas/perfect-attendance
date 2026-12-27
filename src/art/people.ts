import type { Pose } from "../engine/types";
import { INK, mixColor, svg, uniqueId } from "./svg";

// Classmates are printed cleanly, so the Substitute's slipped ink stands out.

interface Look {
  skin: string;
  back: string; // hair behind the head
  front: string; // hair over the forehead, and glasses
  top: string;
  collar: string;
}

const HAIR = { theo: "#2f241d", mina: "#231f1f", oskar: "#a98a55", juno: "#38261d" };

const curls = (points: [number, number, number][], color: string) =>
  points.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`).join("");

const LOOKS: Record<string, Look> = {
  Theo: {
    skin: "#ab7b58",
    back: curls([[62, 52, 15], [70, 36, 16], [88, 28, 18], [107, 34, 16], [119, 50, 14]], HAIR.theo),
    front: curls([[70, 42, 11], [83, 35, 12], [98, 35, 12], [111, 43, 10]], HAIR.theo),
    top: "#c9a94a",
    collar: `<path d="M70 128Q90 150 110 128L116 136Q90 166 64 136Z" fill="#a98b36"/><path d="M82 150v20M98 150v18" stroke="#efe8d0" stroke-width="1.8"/>`,
  },
  Mina: {
    skin: "#d8b28f",
    back: `<path d="M56 66C52 24 128 24 124 66C126 96 130 122 126 146H54C50 122 54 96 56 66Z" fill="${HAIR.mina}"/>`,
    front: `<path d="M58 66C60 36 78 30 92 32C112 32 121 44 122 66C116 54 108 46 96 43C84 52 68 54 58 66Z" fill="${HAIR.mina}"/>`,
    top: "#b98f86",
    collar: `<path d="M74 126L90 146L106 126L112 134L92 158H88L68 134Z" fill="#efe9da"/>`,
  },
  Oskar: {
    skin: "#e0c4a6",
    back: `<path d="M59 64C56 30 124 28 121 64L118 78H62Z" fill="${HAIR.oskar}"/>`,
    front: `<path d="M59 62C60 38 74 28 98 29C116 31 123 44 121 62C117 52 113 47 106 45C92 47 80 44 74 40C68 46 62 52 59 62Z" fill="${HAIR.oskar}"/>
      <g fill="none" stroke="${INK}" stroke-width="1.8"><rect x="70" y="63" width="18" height="14" rx="3"/><rect x="95" y="63" width="18" height="14" rx="3"/><path d="M88 69h7M70 68l-9-2"/></g>`,
    top: "#5f7f69",
    collar: `<path d="M72 126L90 140L108 126L113 136L98 150L90 142L82 150L67 136Z" fill="#efe9da"/><path d="M90 143l-5 9 5 28 5-28z" fill="#6d3f37"/>`,
  },
  Juno: {
    skin: "#7f563c",
    back: curls([[60, 46, 17], [120, 46, 17]], HAIR.juno) + `<path d="M59 66C56 32 124 32 121 66Z" fill="${HAIR.juno}"/>`,
    front: `<path d="M60 62C62 40 76 34 90 34C106 34 118 40 120 62C110 48 98 46 90 38C82 46 70 48 60 62Z" fill="${HAIR.juno}"/>`,
    top: "#8c94a0",
    collar: `<path d="M68 128Q90 142 112 128L113 140Q90 154 67 140Z" fill="#757d89"/>`,
  },
};

/** One classmate from the waist up, in a 180 by 230 box, watching the front of the room. */
function personArt(name: string, pose: Pose | null): string {
  const look = LOOKS[name];
  const shade = uniqueId("person");
  const caught = pose === "smile"; // smiling her smile, and looking at you
  const scared = pose === "hands";
  const gaze = caught || pose === "lookBack" ? 0 : 2.2;
  const shoulders = name === "Juno" ? 4 : 0;
  const dark = mixColor(look.skin, "#1a120c", 0.45);
  const eye = (x: number) => `<ellipse cx="${x}" cy="70" rx="4.6" ry="${caught || scared ? 3.9 : 2.9}" fill="#f3f0e3"/>
    <circle cx="${x + gaze}" cy="70" r="${caught ? 1.5 : 2.2}" fill="${INK}"/>
    <path d="M${x - 5} 69Q${x} ${caught || scared ? 63.5 : 65} ${x + 5} 69" fill="none" stroke="${INK}" stroke-width="1.3" stroke-linecap="round"/>
    <path d="M${x - 5.5} ${scared ? 58 : 60}Q${x} ${caught ? 57 : 57.5} ${x + 5.5} ${scared ? 60 : 60}" fill="none" stroke="${dark}" stroke-width="1.8" stroke-linecap="round"/>`;
  const mouth = caught
    ? `<path d="M65 81C76 95 107 95 118 81" fill="none" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/>`
    : pose === "lookBack"
      ? `<path d="M83 90Q91 95 100 89" fill="none" stroke="${dark}" stroke-width="1.7" stroke-linecap="round"/>`
      : `<path d="M86 91Q92 ${name === "Oskar" ? 93.5 : 91.5} 99 ${name === "Oskar" ? 89 : 91}" fill="none" stroke="${dark}" stroke-width="1.6" stroke-linecap="round"/>`;
  const palms = scared
    ? `<g fill="${look.skin}" stroke="${INK}" stroke-width=".8">
        <path d="M52 176C54 140 62 112 76 88Q84 80 92 86L95 98Q86 106 82 118C78 140 76 160 74 180Z"/>
        <path d="M130 176C128 140 122 112 108 88Q100 80 91 86L89 98Q98 106 101 118C105 140 107 160 108 180Z"/>
        <path d="M79 91l13 5M77 96l13 5M104 90l-13 6M106 96l-13 5" fill="none" opacity=".55"/></g>`
    : "";
  return `<defs><radialGradient id="${shade}" cx=".55" cy=".42" r=".6"><stop offset=".5" stop-color="${dark}" stop-opacity="0"/><stop offset="1" stop-color="${dark}" stop-opacity=".6"/></radialGradient></defs>
    ${look.back}
    <path d="M79 100V130Q90 142 101 130V100Z" fill="${mixColor(look.skin, "#1a120c", 0.22)}"/>
    <path d="M${28 - shoulders / 2} 230C${26} ${170 - shoulders} 40 ${142 - shoulders} 76 126Q90 140 104 126C140 ${142 - shoulders} 154 ${170 - shoulders} ${152 + shoulders / 2} 230Z" fill="${look.top}"/>
    <path d="M52 170C50 190 50 210 52 230M128 170C130 190 130 210 128 230" fill="none" stroke="#000" stroke-width="1.4" opacity=".25"/>
    ${look.collar}
    <ellipse cx="90" cy="72" rx="30" ry="36" fill="${look.skin}"/><ellipse cx="90" cy="72" rx="30" ry="36" fill="url(#${shade})"/>
    ${eye(79)}${eye(104)}
    <path d="M93 72Q97 80 92 81.5" fill="none" stroke="${dark}" stroke-width="1.4" stroke-linecap="round"/>
    ${mouth}${look.front}${palms}`;
}

const SHADOW = `<ellipse cx="90" cy="337" rx="86" ry="6" fill="#2b2a1e" opacity=".38"/>`;

const CHAIR_BACK = `<path d="M54 150V232M126 150V232" stroke="${INK}" stroke-width="9"/><path d="M54 150V232M126 150V232" stroke="#8d918a" stroke-width="6"/>
  <rect x="44" y="142" width="92" height="36" rx="7" fill="#b48a55"/><path d="M50 154H130M50 166H130" stroke="#7e5c34" opacity=".45"/>
  <rect x="48" y="188" width="84" height="15" rx="5" fill="#a67e4b"/>`;

/** Behind a desk: the seat and back legs show under the desk's front panel. */
const CHAIR = `<g stroke="${INK}" stroke-width="1">${CHAIR_BACK}
  <path d="M54 280V328M126 280V328" stroke-width="8"/><path d="M54 280V328M126 280V328" stroke="#8d918a" stroke-width="5"/></g>`;

/** Turned around, in front of its desk: seat and all four legs in view. */
const CHAIR_TURNED = `<g stroke="${INK}" stroke-width="1"><path d="M54 232V336M126 232V336M66 250V322M114 250V322" stroke-width="9"/><path d="M66 250V322M114 250V322" stroke="#6d716a" stroke-width="6"/><path d="M54 232V336M126 232V336" stroke="#8d918a" stroke-width="6"/>
  ${CHAIR_BACK}<path d="M44 238H136L142 252H38Z" fill="#b48a55"/></g>`;

const DESK = `<g stroke="${INK}" stroke-opacity=".6"><path d="M30 291H40V322H30ZM140 291H150V322H140Z" fill="#4b4e48"/><path d="M12 286H23V338H12ZM157 286H168V338H157Z" fill="#6a6e66"/>
  <rect x="12" y="245" width="156" height="46" fill="#77897a"/><path d="M22 214H158L176 236H4Z" fill="#cbb98a"/><rect x="4" y="236" width="172" height="9" fill="#8f7f56"/></g>
  <path d="M12 247H168" stroke="#000" opacity=".3" stroke-width="3"/><path d="M9 338H26M154 338H171" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`;

const PENCIL = `<g class="rolling"><path d="M70 224h38" stroke="#d29b2c" stroke-width="5"/><path d="M108 224l8 0" stroke="#efdcb4" stroke-width="5"/><path d="M114.500 224h3" stroke="${INK}" stroke-width="3"/><path d="M66 224h5" stroke="#b8716a" stroke-width="5"/></g>`;

const BAG = `<g stroke="${INK}" stroke-width="1"><path d="M128 278C128 264 160 264 160 278" fill="none" stroke="#33443a" stroke-width="5"/>
  <path d="M116 338C112 300 116 280 128 277H160C172 280 176 300 172 338Z" fill="#4c6656"/><path d="M121 312H167V334H121Z" fill="#3f5648"/>
  <path d="M118 296Q144 306 170 296" fill="none" stroke="#2d3a32"/><rect x="140" y="309" width="8" height="8" fill="#c9c5a8"/></g>`;

/** Slung over one corner of the chair, with the wood showing beside it, so nobody could be wearing it. */
const JACKET = `<g stroke="${INK}" stroke-width="1" stroke-linejoin="round">
  <path d="M72 137C88 130 124 131 140 139C148 146 149 180 148 232H84C80 204 84 176 74 158C70 150 68 142 72 137Z" fill="#8a7447"/>
  <path d="M72 137C88 130 124 131 140 139C143 142 145 147 146 154C126 143 96 145 76 161C70 152 68 142 72 137Z" fill="#a08853"/>
  <path d="M76 161L92 151L104 170L92 184Z" fill="#6b5832"/><path d="M92 184C98 200 96 216 98 232" fill="none"/>
  <path d="M112 156C106 178 116 200 110 232M128 152C134 176 124 204 130 232M88 194C90 208 88 220 90 232" fill="none" stroke="#4c3e22" opacity=".7"/>
  <g fill="#e3d6a8" stroke-width=".7"><circle cx="103" cy="196" r="2.4"/><circle cx="103" cy="214" r="2.4"/></g></g>`;

/** One empty sleeve, hanging down in front of the desk. */
const SLEEVE = `<g stroke="${INK}" stroke-width="1" stroke-linejoin="round"><path d="M126 196C134 190 146 192 149 202C152 228 148 252 151 276L133 279C134 254 128 226 126 196Z" fill="#96804c"/>
  <path d="M136 204C140 226 138 248 142 270M145 206C146 224 144 240 146 256" fill="none" stroke="#4c3e22" opacity=".7"/><path d="M132 277L152 273L153 286L134 289Z" fill="#6b5832"/><path d="M138 277v10M143 276v10M148 275v10" stroke="#3d321b" opacity=".7"/></g>`;

/** Wren's hair and Wren's pajamas. Wren is at home, sick. */
const FIGURE = `<g><path d="M24 236C24 176 42 148 78 134H102C138 148 156 176 156 236Z" fill="#b9c3c4"/>
  <path d="M50 152L44 236M66 142L63 236M82 136V236M98 136V236M114 142L117 236M130 152L136 236" stroke="#7f9094" stroke-width="2.4" opacity=".8"/>
  <path d="M80 110V138Q90 144 100 138V110Z" fill="#a67f66"/>
  <path d="M53 84C48 30 132 30 127 84C129 104 126 118 120 122C104 128 76 128 60 122C54 118 51 104 53 84Z" fill="#5b3b29"/>
  <path d="M90 42C82 62 80 96 82 124M74 50C66 70 64 96 67 120M106 50C114 70 116 96 113 120" fill="none" stroke="#000" opacity=".2" stroke-width="1.4"/></g>`;

export interface Seat {
  name: string | null; // who is sitting here now
  pushedIn?: boolean;
  pencil?: boolean;
  pose?: Pose | null;
  bag?: boolean;
  jacket?: boolean;
  figure?: boolean;
}

export function seatArt(seat: Seat): SVGSVGElement {
  const parts = seat.figure
    ? [SHADOW, DESK, FIGURE, CHAIR_TURNED, seat.jacket ? JACKET + SLEEVE : ""] // facing away from everyone
    : [
        SHADOW,
        `<g transform="translate(0 ${seat.pushedIn ? 30 : 0})">${CHAIR}${seat.jacket ? JACKET : ""}</g>`,
        seat.name ? personArt(seat.name, seat.pose ?? null) : "",
        DESK,
        seat.jacket ? SLEEVE : "",
        seat.pencil ? PENCIL : "",
      ];
  return svg("0 0 180 344", parts.join("") + (seat.bag ? BAG : ""));
}

const TROUSERS: Record<string, string> = { Theo: "#4a5a6b", Mina: "#3b3a45", Oskar: "#7a6c4c", Juno: "#39483f" };

/** Small full figures for the doorway. */
export function doorwayArt(names: string[], pose: Pose | null): string {
  return names
    .map((name, i) => {
      const x = names.length === 1 ? 30 : 4 + i * 26;
      return `<g transform="translate(${x} ${96 + (i % 2) * 8}) scale(.62)"><path d="M58 222H122L116 400H94L90 262L86 400H64Z" fill="${TROUSERS[name]}" stroke="${INK}"/>${personArt(name, pose)}</g>`;
    })
    .join("");
}
