// The flat: a cross-section of a kitchen with dining room in a Polish block of flats.
// Drawn in a 1200 x 1400 view box. The globe sits above it, centred at (600, 300).
// No people are drawn: only their things.

export interface Anchor {
  x: number;
  y: number;
}

// Where the links attach to each item.
export const ANCHORS: Record<string, Anchor> = {
  fridge: { x: 130, y: 960 },
  stove: { x: 325, y: 1110 },
  kettle: { x: 408, y: 1085 },
  radiator: { x: 690, y: 1000 },
  tv: { x: 958, y: 1035 },
  laptop: { x: 770, y: 1110 },
  food: { x: 650, y: 1112 },
  table: { x: 700, y: 1180 },
  wallunit: { x: 958, y: 860 },
  toys: { x: 930, y: 1262 },
  clothes: { x: 500, y: 1150 },
  keys: { x: 476, y: 840 },
  lamp: { x: 690, y: 770 },
  tree: { x: 1105, y: 1080 },
};

function item(id: string, label: string, body: string): string {
  return `<g class="item" data-id="${id}" tabindex="0" role="button" aria-label="${label}"><title>${label}</title>${body}</g>`;
}

function tiles(): string {
  let s = '';
  for (let x = 60; x < 440; x += 24) {
    for (let y = 1000; y < 1120; y += 24) {
      s += `<rect x="${x}" y="${y}" width="23" height="23" fill="${(x + y) % 48 === 0 ? '#e8eef5' : '#d8e4ef'}"/>`;
    }
  }
  return s;
}

function parquet(): string {
  let s = '';
  for (let x = 40; x < 1160; x += 40) {
    const a = (x / 40) % 2 === 0;
    s += `<polygon points="${x},1290 ${x + 20},1290 ${x + 40},1330 ${x + 20},1330" fill="${a ? '#a0703f' : '#b07d48'}"/>`;
    s += `<polygon points="${x + 20},1290 ${x + 40},1290 ${x + 60},1330 ${x + 40},1330" fill="${a ? '#8e6136' : '#9d6c3c'}"/>`;
  }
  return s;
}

function blocksOutside(): string {
  // The view from the window: other blocks at night, with lit windows and snow.
  let s = `<rect x="590" y="720" width="200" height="240" fill="url(#night)"/>`;
  const blocks = [
    [598, 800, 70, 160],
    [680, 770, 90, 190],
  ];
  for (const [bx, by, bw, bh] of blocks) {
    s += `<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" fill="#3b4256"/>`;
    for (let y = by! + 8; y < by! + bh! - 6; y += 14) {
      for (let x = bx! + 6; x < bx! + bw! - 6; x += 12) {
        const lit = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
        const on = lit - Math.floor(lit) > 0.55;
        s += `<rect x="${x}" y="${y}" width="6" height="7" fill="${on ? '#ffd98a' : '#252a38'}"/>`;
      }
    }
  }
  s += `<rect x="590" y="945" width="200" height="15" fill="#e9f1fb"/><g clip-path="url(#win)">`;
  for (let i = 0; i < 26; i++) {
    const x = 595 + ((i * 37) % 190);
    const y = 728 + ((i * 53) % 210);
    s += `<circle class="snow" cx="${x}" cy="${y}" r="${1 + (i % 3) * 0.6}" fill="#fff" style="animation-delay:${-(i * 0.37) % 6}s"/>`;
  }
  return s + '</g>';
}

export function flatSvg(): string {
  return `
<defs>
  <clipPath id="win"><rect x="590" y="720" width="200" height="240"/></clipPath>
  <linearGradient id="night" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#0d1530"/><stop offset="1" stop-color="#2a3560"/>
  </linearGradient>
  <linearGradient id="lampGlow" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#fff3c4" stop-opacity="0.55"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/>
  </linearGradient>
  <linearGradient id="tvScreen" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#1e88e5"/><stop offset="0.6" stop-color="#43a047"/><stop offset="1" stop-color="#1b5e20"/>
  </linearGradient>
  <pattern id="wallpaper" width="40" height="40" patternUnits="userSpaceOnUse">
    <rect width="40" height="40" fill="#d9c9a3"/>
    <path d="M20 6 q6 8 0 14 q-6 -6 0 -14z" fill="#c8b68c"/>
    <circle cx="0" cy="34" r="2" fill="#c8b68c"/><circle cx="40" cy="34" r="2" fill="#c8b68c"/>
  </pattern>
  <pattern id="oilcloth" width="20" height="20" patternUnits="userSpaceOnUse">
    <rect width="20" height="20" fill="#fbfbf5"/>
    <rect width="10" height="10" fill="#e0574f" opacity="0.75"/><rect x="10" y="10" width="10" height="10" fill="#e0574f" opacity="0.75"/>
  </pattern>
  <pattern id="rug" width="36" height="18" patternUnits="userSpaceOnUse">
    <rect width="36" height="18" fill="#8d1f24"/>
    <path d="M0 9 L9 2 L18 9 L9 16z M18 9 L27 2 L36 9 L27 16z" fill="#c9a14a" opacity="0.8"/>
    <circle cx="9" cy="9" r="2" fill="#1d2f5e"/><circle cx="27" cy="9" r="2" fill="#1d2f5e"/>
  </pattern>
</defs>

<!-- concrete block: slabs and walls -->
<rect x="30" y="590" width="1140" height="780" rx="4" fill="#8c8f94"/>
<rect x="30" y="590" width="1140" height="30" fill="#9fa3a8"/>
<text x="600" y="611" text-anchor="middle" class="slabText">Warszawa, Ursynów · blok z wielkiej płyty, 4th floor</text>

<!-- walls: kitchen paint, dining room wallpaper -->
<rect x="50" y="620" width="390" height="670" fill="#efe1a8"/>
<rect x="440" y="620" width="710" height="670" fill="url(#wallpaper)"/>
${tiles()}
${parquet()}
<rect x="40" y="1330" width="1120" height="30" fill="#7d8085"/>

<!-- window with net curtain -->
${blocksOutside()}
<rect x="584" y="714" width="212" height="252" fill="none" stroke="#f4f4f2" stroke-width="12"/>
<line x1="690" y1="714" x2="690" y2="966" stroke="#f4f4f2" stroke-width="8"/>
<rect x="574" y="962" width="232" height="14" fill="#e7e7e2"/>
<path d="M590 720 h200 v70 q-25 18 -50 0 q-25 18 -50 0 q-25 18 -50 0 q-25 18 -50 0z" fill="#ffffff" opacity="0.55"/>
<path d="M600 726 h180" stroke="#fff" stroke-dasharray="3 5" opacity="0.8"/>
<g transform="translate(770 930)">
  <rect x="-10" y="16" width="20" height="16" fill="#b5532f"/>
  <path d="M0 16 q-18 -14 -14 -30 q10 6 14 30 q2 -26 14 -34 q4 20 -14 34" fill="#3f8f4a"/>
</g>

<!-- door to the hall with the key hook -->
<rect x="452" y="900" width="110" height="390" fill="#c9a77a" stroke="#a68352" stroke-width="5"/>
<circle cx="545" cy="1100" r="6" fill="#d8c26a"/>

<!-- kitchen upper cabinets and hood -->
<rect x="200" y="740" width="235" height="150" fill="#c98f5b" stroke="#a46d3d" stroke-width="3"/>
<line x1="318" y1="740" x2="318" y2="890" stroke="#a46d3d" stroke-width="3"/>
<circle cx="305" cy="870" r="4" fill="#eee"/><circle cx="331" cy="870" r="4" fill="#eee"/>
<path d="M280 890 h90 l15 40 h-120z" fill="#cfd3d8" stroke="#9aa0a6" stroke-width="2"/>

<!-- kitchen lower cabinets and counter -->
<rect x="185" y="1132" width="250" height="158" fill="#c98f5b" stroke="#a46d3d" stroke-width="3"/>
<line x1="270" y1="1132" x2="270" y2="1290" stroke="#a46d3d" stroke-width="3"/>
<rect x="180" y="1118" width="262" height="16" fill="#6d6f73"/>
<rect x="196" y="1112" width="60" height="8" rx="3" fill="#b9c0c7"/>
<path d="M226 1112 v-34 q0 -10 14 -10" stroke="#b9c0c7" stroke-width="6" fill="none"/>
<circle cx="226" cy="1200" r="4" fill="#eee"/><circle cx="252" cy="1200" r="4" fill="#eee"/>

<path d="M630 760 l-60 300 h240 l-60 -300z" fill="url(#lampGlow)" class="glow" pointer-events="none"/>

<!-- persian rug -->
<rect x="560" y="1288" width="300" height="12" fill="url(#rug)"/>

${item(
  'fridge',
  'Fridge',
  `<rect x="70" y="880" width="122" height="410" rx="10" fill="#f2f4f5" stroke="#c4cad0" stroke-width="3"/>
   <line x1="70" y1="1030" x2="192" y2="1030" stroke="#c4cad0" stroke-width="3"/>
   <rect x="176" y="900" width="6" height="60" rx="3" fill="#aab1b8"/>
   <rect x="176" y="1050" width="6" height="90" rx="3" fill="#aab1b8"/>
   <rect x="90" y="1060" width="52" height="40" fill="#fff" stroke="#ddd" transform="rotate(-6 116 1080)"/>
   <path d="M98 1090 l8 -16 l8 16z" fill="#e94b3c" transform="rotate(-6 116 1080)"/>
   <circle cx="130" cy="1072" r="6" fill="#ffd23f" transform="rotate(-6 116 1080)"/>
   <circle cx="100" cy="910" r="7" fill="#e94b3c"/><circle cx="150" cy="925" r="6" fill="#3d8bff"/>
   <rect x="96" y="1160" width="40" height="28" fill="#fff8d0" stroke="#ddd"/>`,
)}

${item(
  'stove',
  'Gas cooker',
  `<rect x="280" y="1132" width="92" height="158" fill="#f0f0ee" stroke="#bfc3c7" stroke-width="3"/>
   <rect x="292" y="1170" width="68" height="80" rx="4" fill="#2c2f36"/>
   <rect x="300" y="1178" width="52" height="40" fill="#3c414b"/>
   <circle cx="295" cy="1146" r="5" fill="#333"/><circle cx="315" cy="1146" r="5" fill="#333"/>
   <circle cx="337" cy="1146" r="5" fill="#333"/><circle cx="357" cy="1146" r="5" fill="#333"/>
   <rect x="284" y="1114" width="84" height="6" fill="#2c2f36"/>
   <g class="flame"><path d="M300 1114 q4 -10 8 0 q4 -10 8 0" fill="#3d8bff"/>
   <path d="M336 1114 q4 -10 8 0 q4 -10 8 0" fill="#3d8bff"/></g>
   <path d="M330 1112 v-22 h40 v22z" fill="#b8bcc2" stroke="#8a8f96" stroke-width="2"/>
   <path d="M334 1088 q16 -10 32 0" stroke="#8a8f96" stroke-width="3" fill="none"/>`,
)}

${item(
  'kettle',
  'Electric kettle',
  `<path d="M392 1116 l4 -48 h26 l4 48z" fill="#f1f1f1" stroke="#9aa0a6" stroke-width="2"/>
   <path d="M422 1074 q12 6 6 32" stroke="#9aa0a6" stroke-width="5" fill="none"/>
   <path d="M396 1074 l-12 -8" stroke="#9aa0a6" stroke-width="4"/>
   <rect x="402" y="1084" width="6" height="22" fill="#79c2ff" opacity="0.8"/>
   <path class="steam" d="M384 1060 q-6 -10 0 -20 q6 -10 0 -20" stroke="#fff" stroke-width="3" fill="none" opacity="0.6"/>`,
)}

${item(
  'radiator',
  'Radiator',
  `<rect x="610" y="990" width="160" height="10" fill="#e3e4e0"/>
   ${Array.from({ length: 12 }, (_, i) => `<rect x="${612 + i * 13}" y="985" width="10" height="${110}" rx="4" fill="#f4f4f0" stroke="#c9cac4"/>`).join('')}
   <rect x="770" y="1060" width="12" height="16" fill="#d0d1cc"/>`,
)}

${item(
  'wallunit',
  'Wall unit',
  `<rect x="830" y="760" width="250" height="530" fill="#5a3521" stroke="#3d2314" stroke-width="4"/>
   <rect x="845" y="775" width="105" height="190" fill="#8fb5c4" opacity="0.35" stroke="#c9a14a" stroke-width="2"/>
   <rect x="965" y="775" width="100" height="190" fill="#8fb5c4" opacity="0.35" stroke="#c9a14a" stroke-width="2"/>
   ${[860, 885, 910, 935, 980, 1005, 1030, 1050]
     .map(
       (x, i) =>
         `<path d="M${x} ${i % 2 ? 860 : 940} l-7 -22 h14z M${x} ${i % 2 ? 860 : 940} v12 m-6 0 h12" stroke="#e8f4ff" stroke-width="2" fill="#cfe6f5" opacity="0.9"/>`,
     )
     .join('')}
   <line x1="845" y1="870" x2="950" y2="870" stroke="#c9a14a" stroke-width="2"/>
   <line x1="965" y1="870" x2="1065" y2="870" stroke="#c9a14a" stroke-width="2"/>
   <rect x="845" y="1130" width="220" height="145" fill="#6b4029" stroke="#3d2314" stroke-width="2"/>
   <line x1="955" y1="1130" x2="955" y2="1275" stroke="#3d2314" stroke-width="2"/>
   <circle cx="945" cy="1200" r="4" fill="#c9a14a"/><circle cx="965" cy="1200" r="4" fill="#c9a14a"/>
   <rect x="845" y="980" width="220" height="140" fill="#3d2314"/>`,
)}

${item(
  'tv',
  'TV',
  `<rect x="868" y="990" width="180" height="104" rx="4" fill="#111" stroke="#333" stroke-width="3"/>
   <rect x="874" y="996" width="168" height="92" fill="url(#tvScreen)" class="tvScreen"/>
   <rect x="944" y="1094" width="28" height="12" fill="#222"/>
   <rect x="928" y="1106" width="60" height="6" fill="#222"/>`,
)}

${item(
  'lamp',
  'Ceiling lamp',
  `<line x1="690" y1="620" x2="690" y2="720" stroke="#333" stroke-width="3"/>
   <path d="M690 720 q-55 0 -60 40 h120 q-5 -40 -60 -40z" fill="#e8c46a" stroke="#b8923c" stroke-width="2"/>
   <ellipse cx="690" cy="762" rx="18" ry="6" fill="#fff6cf"/>`,
)}

${item(
  'keys',
  'Car keys',
  `<rect x="458" y="810" width="56" height="30" rx="4" fill="#7a4a2a"/>
   <circle cx="476" cy="842" r="3" fill="#ddd"/><circle cx="496" cy="842" r="3" fill="#ddd"/>
   <circle cx="476" cy="854" r="8" fill="none" stroke="#c9c9c9" stroke-width="3"/>
   <rect x="468" y="860" width="16" height="24" rx="5" fill="#1f1f1f"/>
   <circle cx="476" cy="868" r="3" fill="#7bd389"/>
   <path d="M496 846 v26 l5 3 l-5 3 v4" stroke="#d4b23a" stroke-width="4" fill="none"/>`,
)}

${item(
  'clothes',
  'Clothes on a drying rack',
  `<path d="M440 1290 l50 -150 M560 1290 l-50 -150 M440 1290 l60 -110 M560 1290 l-60 -110" stroke="#cfd3d8" stroke-width="5"/>
   ${[1140, 1160, 1180].map((y) => `<line x1="420" y1="${y}" x2="580" y2="${y}" stroke="#e4e7ea" stroke-width="3"/>`).join('')}
   <path d="M425 1140 h44 v18 l-8 -4 v60 h-28 v-60 l-8 4z" fill="#3d8bff"/>
   <path d="M476 1160 h40 v70 h-17 v-40 h-6 v40 h-17z" fill="#2f4f8f"/>
   <rect x="522" y="1140" width="22" height="34" fill="#ff7aa8"/>
   <rect x="548" y="1180" width="16" height="30" fill="#ffd23f"/>
   <path d="M524 1180 h16 v24 h-6 v-10 h-4 v10 h-6z" fill="#fff"/>`,
)}

${item(
  'table',
  'Table and chairs',
  `<path d="M548 1290 v-110 h40 v-60 h8 v60" stroke="#7a4a2a" stroke-width="8" fill="none"/>
   <path d="M556 1180 v110" stroke="#7a4a2a" stroke-width="8"/>
   <path d="M832 1290 v-110 h-40 v-60 h-8 v60" stroke="#7a4a2a" stroke-width="8" fill="none"/>
   <path d="M824 1180 v110" stroke="#7a4a2a" stroke-width="8"/>
   <rect x="580" y="1118" width="230" height="14" fill="#8a5a33"/>
   <path d="M578 1118 h234 v40 l-10 6 l-10 -6 l-10 6 l-10 -6 l-10 6 l-10 -6 l-10 6 l-10 -6 l-10 6 l-10 -6 l-10 6 l-10 -6 l-10 6 l-10 -6 l-10 6 l-10 -6 l-10 6 l-10 -6 l-10 6 l-10 -6 l-10 6 l-10 -6 l-10 6 l-10 -6 l-14 6z" fill="url(#oilcloth)"/>
   <rect x="596" y="1160" width="10" height="130" fill="#7a4a2a"/>
   <rect x="784" y="1160" width="10" height="130" fill="#7a4a2a"/>`,
)}

${item(
  'food',
  'Food on the table',
  `<ellipse cx="622" cy="1114" rx="28" ry="6" fill="#fff" stroke="#ccc"/>
   <ellipse cx="616" cy="1108" rx="14" ry="6" fill="#c98d3d"/>
   <circle cx="632" cy="1106" r="5" fill="#f3e3a0"/><circle cx="638" cy="1108" r="4" fill="#f3e3a0"/>
   <path d="M650 1116 h40 l-4 -26 h-32z" fill="#e94b3c"/>
   <ellipse cx="670" cy="1090" rx="18" ry="4" fill="#c33"/>
   <circle cx="664" cy="1086" r="5" fill="#f3e3a0"/><circle cx="676" cy="1085" r="5" fill="#f3e3a0"/>
   <path d="M696 1116 h18 v-34 l-4 -6 h-10 l-4 6z" fill="#b0d0e8" opacity="0.85"/>
   <path d="M698 1116 h14 v-22 h-14z" fill="#c2185b" opacity="0.7"/>
   <path d="M720 1116 q-2 -20 18 -20 q20 0 18 20z" fill="#c78a3c"/>
   <path d="M726 1104 l4 -6 M736 1102 l4 -6 M746 1104 l4 -6" stroke="#8a5a20" stroke-width="2"/>`,
)}

${item(
  'laptop',
  'Laptop',
  `<path d="M762 1116 l8 -42 h46 l-8 42z" fill="#9aa3ad"/>
   <path d="M766 1112 l7 -34 h38 l-7 34z" fill="#4fc3f7"/>
   <rect x="752" y="1114" width="64" height="5" rx="2" fill="#7d8690"/>`,
)}

${item(
  'tree',
  'Christmas tree',
  `<rect x="1095" y="1250" width="22" height="40" fill="#b5532f"/>
   <path d="M1106 960 l-40 90 h18 l-34 90 h22 l-30 110 h128 l-30 -110 h22 l-34 -90 h18z" fill="#2e7d32"/>
   <path d="M1106 950 l4 10 l10 0 l-8 6 l3 10 l-9 -6 l-9 6 l3 -10 l-8 -6 l10 0z" fill="#ffd23f"/>
   ${[
     [1090, 1040, '#e94b3c'],
     [1120, 1070, '#ffd23f'],
     [1080, 1120, '#3d8bff'],
     [1125, 1140, '#e94b3c'],
     [1070, 1200, '#ffd23f'],
     [1110, 1210, '#3d8bff'],
     [1140, 1225, '#e94b3c'],
   ]
     .map(([x, y, c], i) => `<circle class="bulb" style="animation-delay:${i * 0.3}s" cx="${x}" cy="${y}" r="6" fill="${c}"/>`)
     .join('')}`,
)}

${item(
  'toys',
  'Toys',
  `<rect x="870" y="1262" width="30" height="20" fill="#e94b3c"/>
   <circle cx="878" cy="1260" r="4" fill="#e94b3c"/><circle cx="892" cy="1260" r="4" fill="#e94b3c"/>
   <rect x="900" y="1270" width="30" height="12" fill="#3d8bff"/>
   <rect x="880" y="1250" width="20" height="12" fill="#ffd23f"/>
   <circle cx="960" cy="1262" r="14" fill="#a86f3d"/><circle cx="960" cy="1240" r="11" fill="#a86f3d"/>
   <circle cx="951" cy="1232" r="5" fill="#a86f3d"/><circle cx="969" cy="1232" r="5" fill="#a86f3d"/>
   <circle cx="956" cy="1240" r="1.6" fill="#111"/><circle cx="964" cy="1240" r="1.6" fill="#111"/>
   <ellipse cx="960" cy="1245" rx="3" ry="2" fill="#111"/>
   <rect x="985" y="1266" width="40" height="14" rx="5" fill="#7bd389"/>
   <circle cx="995" cy="1282" r="5" fill="#222"/><circle cx="1015" cy="1282" r="5" fill="#222"/>`,
)}
`;
}
