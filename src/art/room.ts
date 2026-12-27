import { faceArt } from "./face";
import { INK, mixColor, seeded, svg } from "./svg";

function shelves(x: number, width: number, seed: number): string {
  const random = seeded(seed);
  const colors = ["#6f8a72", "#8c7a55", "#7f817b", "#a08e5c", "#59695e", "#94655a", "#b5ac86"];
  let art = `<rect x="${x}" y="70" width="${width}" height="330" fill="#6a5a3c"/>`;
  for (let row = 0; row < 5; row++) {
    const base = 128 + row * 64;
    art += `<rect x="${x + 6}" y="${base - 52}" width="${width - 12}" height="52" fill="#2c281d"/>`;
    for (let at = x + 8; at < x + width - 20; ) {
      const w = 7 + random() * 11;
      const tall = 34 + random() * 14;
      const gap = random() > 0.93 ? 16 : 0;
      art += `<rect x="${at + gap}" y="${base - tall}" width="${w}" height="${tall}" fill="${colors[Math.floor(random() * colors.length)]}" stroke="#1f1c14" stroke-width=".6"/>`;
      at += w + gap + 0.6;
    }
    art += `<rect x="${x}" y="${base}" width="${width}" height="6" fill="#8a7750"/>`;
  }
  return art;
}

/** One wall of the classroom, stretched to fit however wide the room is. All four are the same. */
export function wallArt(): SVGSVGElement {
  const panels = Array.from({ length: 19 }, (_, i) => `<path d="M${i * 60} 246V336"/>`).join("");
  return svg(
    "0 0 1080 346",
    `<rect width="1080" height="346" fill="#d0c99e"/><rect width="1080" height="7" fill="#a9a47f"/>
     <rect y="244" width="1080" height="92" fill="#708a6f"/><g stroke="#4f6551" opacity=".55">${panels}</g>
     <rect y="238" width="1080" height="7" fill="#546a56"/><rect y="334" width="1080" height="12" fill="#465747"/>`,
    { preserveAspectRatio: "none" },
  );
}

export function noticesArt(): SVGSVGElement {
  return svg(
    "720 92 90 102",
    `<g fill="#e4dfc6" stroke="${INK}" stroke-opacity=".35"><rect x="724" y="96" width="38" height="50"/><rect x="772" y="104" width="34" height="42"/><rect x="730" y="156" width="46" height="34"/></g>
     <g fill="#94655a"><circle cx="743" cy="100" r="2.4"/><circle cx="789" cy="108" r="2.4"/><circle cx="753" cy="160" r="2.4"/></g>`,
  );
}

export function shelvesArt(): SVGSVGElement {
  return svg("0 70 440 330", shelves(0, 440, 11), { preserveAspectRatio: "xMinYMax slice" });
}

/** The teacher's desk, on four legs, with a gap below the front panel. */
export function teacherDeskArt(): SVGSVGElement {
  const leg = (x: number) => `<path d="M${x} 62H${x + 16}V184H${x}Z" fill="#6f6240"/><path d="M${x + 11} 62H${x + 16}V184H${x + 11}Z" fill="#544a30"/>`;
  return svg(
    "0 0 440 196",
    `<ellipse cx="220" cy="184" rx="216" ry="10" fill="#2b2a1e" opacity=".4"/>
     <g stroke="${INK}" stroke-opacity=".55"><path d="M56 60H70V160H56ZM370 60H384V160H370Z" fill="#4a412a"/>
       ${leg(22)}${leg(402)}<rect x="38" y="62" width="364" height="84" fill="#5f7061"/><path d="M38 62H402V72H38Z" fill="#46544a" stroke="none"/>
       <rect x="284" y="78" width="104" height="60" fill="#697b6b"/><path d="M284 108H388M328 93h16M328 123h16" fill="none"/>
       <path d="M40 14H400L436 46H4Z" fill="#b7a474"/><rect x="4" y="46" width="432" height="16" fill="#85754d"/></g>
     <path d="M96 24h74l-4 14H88ZM102 21h74l-4 14H94Z" fill="#e9e4cd" stroke="${INK}" stroke-opacity=".4"/><path d="M196 32l44-6" stroke="#94655a" stroke-width="3"/>`,
  );
}

/** Her chair: a back on two posts, a seat, and a stand with feet. */
export function teacherChairArt(): SVGSVGElement {
  return svg(
    "0 0 130 210",
    `<ellipse cx="65" cy="202" rx="50" ry="7" fill="#2b2a1e" opacity=".4"/>
     <g stroke="${INK}" stroke-width="1.4"><path d="M65 138V188" stroke-width="11"/><path d="M65 138V188" stroke="#7d817b" stroke-width="8"/>
       <path d="M65 184L22 200M65 184L108 200M65 184V203" fill="none" stroke="#3b3e39" stroke-width="7" stroke-linecap="round"/>
       <path d="M40 76V126M90 76V126" stroke="#3b3e39" stroke-width="8"/>
       <path d="M14 12Q65 -4 116 12L112 88Q65 98 18 88Z" fill="#59615a"/><path d="M24 19Q65 7 106 19L103 80Q65 88 27 80Z" fill="#69726a" stroke="none"/>
       <path d="M12 122Q65 112 118 122L122 138Q65 146 8 138Z" fill="#4d554e"/></g>`,
  );
}

/** The telephone on the wall in Dismissal. */
export function phoneArt(state: "quiet" | "ringing" | "offHook"): SVGSVGElement {
  const handset = `<path d="M16 26C16 12 30 8 34 20C36 34 36 76 34 90C30 102 16 98 16 84C22 74 22 36 16 26Z" fill="#3a3d37" stroke="${INK}"/>`;
  const keys = Array.from({ length: 12 }, (_, i) => `<rect x="${52 + (i % 3) * 13}" y="${46 + Math.floor(i / 3) * 13}" width="9" height="9" rx="1.5"/>`).join("");
  const cord = state === "offHook" ? "M26 98C20 118 44 124 38 142S20 160 34 176" : "M26 98C14 122 40 126 34 140S60 150 66 116";
  return svg(
    "0 0 104 180",
    `<path d="${cord}" fill="none" stroke="#3a3d37" stroke-width="4" stroke-linecap="round" stroke-dasharray="5 3"/>
     <rect x="6" y="4" width="94" height="112" rx="8" fill="#b9b295" stroke="${INK}" stroke-width="1.4"/><rect x="12" y="10" width="28" height="100" rx="6" fill="#8f8a70"/>
     <rect x="50" y="16" width="40" height="20" rx="2" fill="#55605a"/><g fill="#efebd8" stroke="${INK}" stroke-width=".7">${keys}</g>
     ${state === "offHook" ? "" : `<g${state === "ringing" ? ' class="ringing"' : ""}>${handset}</g>`}`,
  );
}

export function clockArt(moved: boolean, thirteen: boolean): SVGSVGElement {
  const hours = thirteen ? 13 : 12;
  const numerals = Array.from({ length: hours }, (_, i) => {
    const angle = ((i + 1) / hours) * Math.PI * 2;
    return `<text x="${100 + Math.sin(angle) * 70}" y="${107 - Math.cos(angle) * 70}">${i + 1}</text>`;
  }).join("");
  const minute = moved ? 18 : 17;
  return svg(
    "0 0 200 200",
    `<circle cx="100" cy="100" r="97" fill="#4b4d47"/><circle cx="100" cy="100" r="89" fill="#f0ecd9"/>
     <g font-family="Old Standard TT, serif" font-size="${thirteen ? 19 : 21}" text-anchor="middle" fill="${INK}">${numerals}</g>
     <g stroke="${INK}" stroke-linecap="round"><path d="M100 100V56" stroke-width="7" transform="rotate(${60 + minute / 2} 100 100)"/>
     <path d="M100 100V34" stroke-width="4" transform="rotate(${minute * 6} 100 100)"/></g><circle cx="100" cy="100" r="6" fill="${INK}"/>`,
  );
}

export function doorArt(open: boolean, ordinary: boolean, inDoorway: string): SVGSVGElement {
  const hall = ordinary
    ? `<rect x="12" y="12" width="156" height="328" fill="#efe6bd"/><path d="M12 300H168V340H12Z" fill="#c2b78c"/><path d="M12 210H168V300H12Z" fill="#a9bba0"/>`
    : `<rect x="12" y="12" width="156" height="328" fill="#0a0b09"/><path d="M62 96H118V262H62Z" fill="#171a15"/><path d="M12 340L62 262H118L168 340Z" fill="#12140f"/>`;
  const leaf = `<rect x="12" y="12" width="156" height="328" fill="#5b7862"/><rect x="26" y="28" width="60" height="112" fill="#aebaa6" stroke="#3d5243" stroke-width="3"/>
    <path d="M26 56h60M26 84h60M26 112h60M46 28v112M66 28v112" stroke="#6f8372" stroke-width="1"/>
    <circle cx="150" cy="186" r="7" fill="#c9c3a2" stroke="${INK}"/><rect x="24" y="300" width="132" height="30" fill="#8b8f86"/>`;
  const swung = `<path d="M12 12L48 30V352L12 340Z" fill="#4c6552" stroke="${INK}"/><path d="M19 34L41 45V150L19 142Z" fill="#93a08d"/>`;
  return svg(
    "0 0 180 340",
    `<rect width="180" height="340" fill="#465747"/>${open ? `${hall}<svg x="12" y="12" width="156" height="328" viewBox="0 0 156 328">${inDoorway}</svg>${swung}` : leaf}`,
    { preserveAspectRatio: "xMidYMax meet" },
  );
}

export function windowArt(twinRoom: boolean): SVGSVGElement {
  const fog = `<rect width="300" height="220" fill="#dcdac6"/><rect y="120" width="300" height="100" fill="#cfcfba"/>
    <path d="M206 220V120M206 156L230 128M206 146L186 124" stroke="#b9baa6" stroke-width="5" stroke-linecap="round"/>`;
  const desk = (x: number, y: number, k: number) =>
    `<g transform="translate(${x} ${y}) scale(${k})"><rect x="8" y="-26" width="24" height="18" rx="3" fill="#8f7044"/><path d="M0 0H40L46 8H-6Z" fill="#b9a878"/><rect x="-4" y="8" width="48" height="16" fill="#66786a"/><path d="M0 24V44M40 24V44" stroke="#4d504a" stroke-width="3"/></g>`;
  const twin = `<rect width="300" height="220" fill="#b9b28a"/><path d="M0 0H300L270 20H30Z" fill="#a5a07e"/><rect x="30" y="112" width="240" height="44" fill="#5f775f"/>
    <path d="M30 156H270L300 220H0Z" fill="#8d8768"/><rect x="60" y="42" width="116" height="50" fill="#34453b" stroke="#8a7750" stroke-width="4"/>
    <circle cx="222" cy="48" r="12" fill="#efebd8" stroke="#4b4d47" stroke-width="3"/><path d="M222 48l7 3M222 48l9 4" stroke="${INK}" stroke-width="1.6"/>
    ${desk(52, 136, 0.7)}${desk(100, 136, 0.7)}${desk(148, 136, 0.7)}${desk(196, 136, 0.7)}${desk(34, 172, 1)}${desk(104, 172, 1)}${desk(174, 172, 1)}${desk(238, 172, 1)}`;
  return svg(
    "0 0 324 260",
    `<rect width="324" height="244" fill="#546a56"/><svg x="12" y="12" width="300" height="220">${twinRoom ? twin : fog}</svg>
     <path d="M162 12V232M12 122H312" stroke="#546a56" stroke-width="7"/><path d="M12 12L110 232M70 12L168 232" stroke="#fff" stroke-width="16" opacity=".07"/>
     <rect x="-4" y="240" width="332" height="16" fill="#465747"/>`,
  );
}

export function lampArt(lit: boolean): SVGSVGElement {
  return svg(
    "0 0 150 130",
    `${lit ? `<defs><radialGradient id="lamp-glow" cx=".5" cy="0" r="1"><stop offset="0" stop-color="#fff6c4" stop-opacity=".95"/><stop offset="1" stop-color="#fff0a8" stop-opacity="0"/></radialGradient></defs><path d="M52 52L4 130H146L108 52Z" fill="url(#lamp-glow)"/>` : ""}
     <g stroke="${INK}" stroke-width="1"><ellipse cx="122" cy="118" rx="24" ry="7" fill="#3f5546"/><path d="M122 116L134 56L84 22" fill="none" stroke="#4d504a" stroke-width="5"/>
     <path d="M66 18H96L114 52H46Z" fill="#4f6b58"/><ellipse cx="80" cy="52" rx="34" ry="6" fill="${lit ? "#fffbe0" : "#23251f"}"/></g>`,
  );
}

export function bedroomArt(answered: boolean): SVGSVGElement {
  return svg(
    "0 0 1280 500",
    `<defs><linearGradient id="gap" x1="0" x2="1"><stop offset="0" stop-color="#d9cf9b" stop-opacity="0"/><stop offset=".5" stop-color="#eee3ae"/><stop offset="1" stop-color="#d9cf9b" stop-opacity="0"/></linearGradient></defs>
     <rect width="1280" height="500" fill="#262b27"/><rect y="400" width="1280" height="100" fill="#1b1e1a"/>
     <path d="M150 40H500V330H150Z" fill="#343b34"/><path d="M150 40C200 130 190 240 170 330H314C322 230 318 120 316 40ZM500 40C450 130 460 240 480 330H336C328 230 332 120 334 40Z" fill="#3f483f"/>
     <rect x="314" y="40" width="22" height="290" fill="url(#gap)"/><path d="M314 330L250 500H440L336 330Z" fill="#eee3ae" opacity=".08"/><rect x="136" y="30" width="378" height="10" fill="#4a4d45"/>
     <path d="M560 260H590V440H560Z" fill="#57492f"/><path d="M590 340C640 300 1010 300 1060 350V440H590Z" fill="#4d5b50"/>
     <path d="M596 334C610 306 690 304 704 336Q650 352 596 334Z" fill="#a9a994"/><path d="M690 350C760 292 880 300 940 336C1000 350 1040 350 1060 360V440H690Z" fill="#5a6a5d"/>
     <path d="M720 440C730 400 760 360 800 340M880 440C880 400 900 360 930 344" fill="none" stroke="#3f4b42" stroke-width="3"/>
     <rect x="1090" y="350" width="130" height="100" fill="#4c4029"/><rect x="1082" y="340" width="146" height="12" fill="#66573a"/><circle cx="1155" cy="400" r="4" fill="#b8b08a"/>
     <g${answered ? "" : ' class="ringing"'}><path d="M1112 340L1128 318H1136V311H1174V318H1182L1198 340Z" fill="#8f9b8d"/>${answered ? "" : `<path d="M1106 312C1106 296 1204 296 1204 312V322H1184V314H1126V322H1106Z" fill="#a7b2a2"/>`}<circle cx="1155" cy="328" r="8" fill="#55605a"/></g>`,
    { preserveAspectRatio: "xMaxYMid slice" },
  );
}

/** The classroom from the wrong end, with Wren in the dark window. */
export function fromTheFrontArt(): SVGSVGElement {
  const desk = (x: number, y: number, k: number) =>
    `<g transform="translate(${x} ${y}) scale(${k})"><rect x="22" y="-44" width="76" height="40" rx="6" fill="#8b6c42"/><path d="M8 0H112L126 18H-6Z" fill="#a89b70"/><rect y="18" x="-6" width="132" height="8" fill="#6f633f"/><rect y="26" width="120" height="34" fill="#53655a"/><path d="M4 60V100M116 60V100" stroke="#3f423c" stroke-width="7"/></g>`;
  // Her smile, on Wren. It is drawn outward from the middle and keeps going.
  const reflection = faceArt(1, { kind: "closed" });
  return svg(
    "0 0 1280 500",
    `<rect width="1280" height="500" fill="#8f8b6b"/><path d="M0 0H1280L1190 50H90Z" fill="#7a7659"/><rect x="0" y="270" width="1280" height="84" fill="#4c614e"/><rect y="354" width="1280" height="146" fill="#6d684e"/>
     ${desk(110, 330, 0.8)}${desk(290, 330, 0.8)}${desk(470, 330, 0.8)}${desk(60, 410, 1.1)}${desk(310, 410, 1.1)}${desk(560, 410, 1.1)}
     <rect x="800" y="44" width="380" height="372" fill="#3d4a3f"/><svg x="816" y="60" width="348" height="340" viewBox="-87 -88 174 170"><rect x="-90" y="-90" width="180" height="180" fill="#0c0e0b"/>
       <path d="M-62 90C-58 66 -30 58 0 58S58 66 62 90Z" fill="#59646a" opacity=".55"/><g opacity=".6">${reflection}</g><rect x="-14" y="24" width="28" height="11" fill="${mixColor("#cda283", "#0c0e0b", 0.4)}"/>
       <path class="spreading" pathLength="1" d="M0 30C-16 30 -30 24 -39 12" fill="none" stroke="#0a0a08" stroke-width="2" stroke-linecap="round"/>
       <path class="spreading" pathLength="1" d="M0 30C16 30 30 24 39 12" fill="none" stroke="#0a0a08" stroke-width="2" stroke-linecap="round"/></svg>
     <path d="M868 60V400M816 112H1164" stroke="#3d4a3f" stroke-width="7"/>`,
    { preserveAspectRatio: "xMidYMax slice" },
  );
}
