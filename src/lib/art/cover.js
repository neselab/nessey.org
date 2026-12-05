import { Y, YB, R, RB, PK, PKB, B, BB, G, GB, V, VB, T, TB, F, FB, PL, CR, INKC, BUST_C, BUST_O, H1C, H2C, TC, H1O, H2O, TO, INK, r0, paint, p, lens, rip, blade, pine, grainFilter } from './core.js';

// The home page cover scene.
// It is built from named layer groups so src/scripts/cover.js can move them.
// At rest (no script, or reduced motion) it paints exactly like the flat version.
// Wrappers that the script moves never carry a transform in the markup.

const f2 = (n) => Math.round(n * 100) / 100;
// Invisible spacer. It keeps each split filter region as roomy as the old shared group.
const box = (x, y, w, h) => `<rect x="${f2(x)}" y="${f2(y)}" width="${f2(w)}" height="${f2(h)}" fill="none" stroke="none"/>`;
const lensBox = (x, y, w, h) => box(x - 40, y - h / 2 - 24, w + 80, h + 48);
const dat = (o) => Object.entries(o).map(([k, v]) => ` data-${k}="${typeof v === 'number' ? f2(v) : v}"`).join('');
// Parallax depth. Far layers get small numbers.
const layer = (cls, d, inner) => `<g class="cv-layer ${cls}" data-d="${d}">${inner}</g>`;
const inkLine = `fill="none" stroke="${INKC}" stroke-opacity=".75" stroke-width="2" stroke-linecap="round"`;
const ripInk = (r) => `<g filter="url(#ink)" fill="none" stroke="${CR}" stroke-width="2.6" stroke-linecap="round">${rip(r)}${box(r[0] - 20, r[1] - 18, r[2] + 40, 40)}</g>`;
const slide = (r, a, pd, o) => `<g class="cv-slide"${dat({ a, p: pd, o })}>${ripInk(r)}</g>`;
const shade = (cx, cy, rx, ry) => `<g filter="url(#disp)" fill="#14407A" opacity=".9"><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/>${box(cx - rx - 24, cy - ry - 24, 2 * rx + 48, 2 * ry + 48)}</g>`;

// Clouds: three pale streaks, then four pink clouds. They never overlap, so each can drift alone.
const STREAKS = [[380, 196, 300, 9, 16, 88, 0.12], [60, 232, 260, 8, 14, 104, 0.47], [1060, 120, 240, 8, 18, 76, 0.81]];
const PINKS = [[70, 110, 470, 22, 34, 96, 0.08], [690, 66, 560, 24, 40, 122, 0.58], [1000, 196, 340, 16, 26, 82, 0.33], [300, 58, 240, 12, 22, 70, 0.71]];
const clouds = () =>
  STREAKS.map(([x, y, w, h, a, pd, o]) => `<g class="cv-drift"${dat({ a, p: pd, o })}><g filter="url(#gb)" fill="#FBE6A2">${lens(x, y, w, h)}${lensBox(x, y, w, h)}</g></g>`).join('') +
  PINKS.map(([x, y, w, h, a, pd, o]) => `<g class="cv-drift"${dat({ a, p: pd, o })}>${paint(lens(x, y, w, h) + lensBox(x, y, w, h), PK, PKB, 'gb')}</g>`).join('');

// Sun reflection: eight stripes that never touch, so each shimmers alone.
const SUN_R = [[795, 388, 220, 11], [812, 434, 190, 10], [838, 516, 150, 9], [880, 568, 70, 6]];
const SUN_Y = [[830, 410, 150, 9], [850, 492, 120, 8], [872, 542, 84, 7], [896, 592, 40, 5]];
const sunPath = () =>
  [...SUN_R.map((s) => [s, R]), ...SUN_Y.map((s) => [s, Y])]
    .map(([[x, y, w, h], c], i) => `<g class="cv-shim"${dat({ x: x + w / 2, p: 3.2 + (i % 4) * 0.9, o: (i * 0.37) % 1 })}><g filter="url(#gc)" fill="${c}">${lens(x, y, w, h)}${box(770, 360, 270, 250)}</g></g>`)
    .join('');

const BIRDS = [['M600 128q12 -13 22 0q12 -13 22 0', 622, 128], ['M668 164q9 -10 17 0q9 -10 17 0', 685, 164], ['M548 176q8 -9 15 0q8 -9 15 0', 563, 176]];
const birds = () =>
  BIRDS.map(([d, x, y], i) => `<g class="cv-bird"${dat({ x, y, o: i * 0.37 })}><g filter="url(#ink)" ${inkLine}><path d="${d}"/>${box(x - 40, y - 26, 80, 40)}</g></g>`).join('');

// Nessy: head and neck, front hump, back hump, tail. Each part sits in its own clip.
// The clip stops at the waterline, so a part that moves down sinks out of sight.
const NESSY_AT = 'translate(1100 120) scale(-2.5 2.5)';
const CLIPS = [[-40, 100], [100, 174], [174, 238], [238, 298]];
const PARTS = [
  { sym: 'n-bust', shade: [915, 486, 62, 8], rip: [864, 480, 110], sink: 122, sd: 0, rd: 0 },
  { sym: 'n-humps', shade: [757, 486, 84, 8], rip: [680, 481, 156], sink: 48, sd: 0.3, rd: 0.35 },
  { sym: 'n-humps', shade: [585, 485, 70, 7], rip: [520, 480, 132], sink: 40, sd: 0.6, rd: 0.7 },
  { sym: 'n-humps', shade: [452, 484, 42, 5], rip: [432, 479, 60], sink: 36, sd: 0.85, rd: 1 },
];
const nessy = () => `<g class="cv-nessy">
  <g class="cv-npos">
   <rect class="cv-hit" x="848" y="176" width="226" height="316" fill="none" stroke="none" pointer-events="all"/>
   <rect class="cv-hit" x="402" y="362" width="446" height="130" fill="none" stroke="none" pointer-events="all"/>
   ${PARTS.map((q, i) => `<g class="cv-np" style="--sd:${q.sd}s;--rd:${q.rd}s;--sink:${q.sink}px">
    <g class="cv-fade">${shade(...q.shade)}</g>
    <g transform="${NESSY_AT}"><g clip-path="url(#cv-c${i})"><g class="cv-bob"${dat({ o: i * 0.17 })}><g class="cv-sink"><use href="#${q.sym}"/></g></g></g></g>
    <g class="cv-fade">${slide(q.rip, 4, 8.5 + i * 0.8, i * 0.21)}</g>
   </g>`).join('')}
   <rect class="cv-focus" x="400" y="168" width="680" height="334" rx="28" fill="none" stroke="${B}" stroke-width="2" vector-effect="non-scaling-stroke" pointer-events="none"/>
  </g>
 </g>
 <g class="cv-ring" transform="translate(908 477)" pointer-events="none">${[[56, 9], [32, 5.5]].map(([rx, ry]) => `<g class="cv-rs" opacity="0"><g filter="url(#ink)" fill="none" stroke="${CR}" stroke-width="2.6"><ellipse rx="${rx}" ry="${ry}"/>${box(-90, -34, 180, 68)}</g></g>`).join('')}</g>`;

// Reeds and flowers. Each stalk sways about its base. A cattail head shares its stalk's motion.
const sw = (x, y, a, o) => dat({ x, y, a, p: 6.4 + (x % 5) * 0.2, o });
const bladeAt = (x, h, l) => [x + 5, 652, 1.5, x / 1352 * 0.5];
const reed = (c, x, h, l) => { const s = bladeAt(x, h, l); return `<g class="cv-sway"${sw(...s)}><g filter="url(#disp)" fill="${c}">${blade(x, h, l)}${box(Math.min(x, x + l) - 26, 652 - h - 26, Math.abs(l) + 63, h + 52)}</g></g>`; };
const cattail = (stalk, x, y, w, h) => `<g class="cv-sway"${sw(...bladeAt(...stalk))}><g filter="url(#disp)" fill="${PL}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${w / 2}"/>${box(x - 20, y - 20, w + 40, h + 40)}</g></g>`;
const flower = (c, cx, cy, r, i) => `<g class="cv-sway"${sw(cx, 664, 2.4, 0.15 + i * 0.13)}><g filter="url(#disp)" fill="${c}"><circle cx="${cx}" cy="${cy}" r="${r}"/>${box(cx - r - 18, cy - r - 18, 2 * r + 36, 2 * r + 36)}</g></g>`;
const FLOWERS = [[100, 606, 9], [128, 622, 7], [1166, 612, 8], [1150, 628, 6]];
const reeds = () =>
  [[1190, 150, 20], [1240, 130, 25], [1290, 165, -18], [1332, 185, -6], [14, 120, 14], [64, 104, 22]].map((b) => reed('#124D36', ...b)).join('') +
  [[1215, 195, -10], [1312, 120, 14], [38, 172, -8]].map((b) => reed(F, ...b)).join('') +
  reed(PL, 1262, 214, 8) +
  cattail([1262, 214, 8], 1263, 412, 11, 40) + cattail([1190, 150, 20], 1199, 470, 10, 36) + cattail([38, 172, -8], 26, 452, 10, 34) +
  FLOWERS.map(([cx, cy, r], i) => flower(PK, cx, cy, r, i)).join('') +
  [[100, 606, 3], [128, 622, 2.5], [1166, 612, 3]].map(([cx, cy, r], i) => flower(Y, cx, cy, r, i)).join('');

export function cover() {
  return `<svg class="art cover-art" viewBox="0 0 1352 640" role="img" aria-label="Sunset over the loch. Nessy swims past a rowboat whose passenger looks the other way">
<defs><mask id="frame"><rect x="8" y="8" width="1336" height="624" fill="#fff" filter="url(#disp)"/></mask>
${CLIPS.map(([a, b], i) => `<clipPath id="cv-c${i}" clipPathUnits="userSpaceOnUse"><rect x="${a}" y="-120" width="${b - a}" height="263.5"/></clipPath>`).join('')}</defs>
<g mask="url(#frame)">
 <g class="cv-sky"><rect width="1352" height="640" fill="${YB}"/>
 <g filter="url(#ga)" fill="${Y}"><rect x="-20" y="-20" width="1392" height="410"/></g></g>
 ${layer('cv-clouds', 2.5, clouds())}
 ${layer('cv-sun', 1.5, paint('<circle cx="905" cy="250" r="122"/>', R, RB, 'gc'))}
 ${layer('cv-hills', 3,
   paint(p('M-10 318C90 276 170 262 250 290C320 262 420 250 500 292C580 276 660 286 740 306C840 280 960 284 1040 310C1130 286 1240 280 1362 306L1362 380L-10 380Z'), V, VB, 'ga') +
   paint(p('M-10 344C140 318 260 316 380 340C500 314 640 316 760 344C880 324 1000 326 1100 346C1200 330 1290 330 1362 338L1362 380L-10 380Z'), T, TB, 'gb'))}
 ${layer('cv-shore', 4.5, `<g filter="url(#disp)" fill="${PL}"><path d="M132 340V286h8v8h8v-8h8v8h8v-8h8V340Z"/><path d="M172 340V316h14v6h12v-6h14v8h14V340Z"/><path d="M226 340V302h6v6h6v-6h6V340Z"/></g>
 <rect x="147" y="304" width="7" height="11" fill="${Y}"/>
 ${paint(p('M-10 340C80 324 180 320 300 338C380 348 440 358 500 368L-10 380Z') + p('M990 370C1080 348 1200 338 1362 334L1362 382L990 380Z'), F, FB, 'gc')}
 <g filter="url(#disp)" fill="#124D36">${pine(40, 336, 40)}${pine(72, 332, 54)}${pine(100, 334, 34)}${pine(268, 336, 44)}${pine(300, 340, 30)}${pine(1070, 352, 38)}${pine(1102, 348, 56)}${pine(1136, 346, 40)}${pine(1172, 344, 62)}${pine(1214, 342, 44)}${pine(1256, 340, 58)}${pine(1296, 338, 40)}${pine(1332, 338, 66)}</g>`)}
 <g class="cv-water"><rect x="-10" y="366" width="1372" height="290" fill="${BB}"/>
 <g filter="url(#ga)" fill="${B}"><rect x="-20" y="364" width="1392" height="300"/></g>
 <g filter="url(#disp)" fill="#17357E"><path d="M-10 372C150 366 340 368 510 378C340 392 150 392 -10 388Z"/><path d="M970 378C1100 368 1250 368 1362 374L1362 392C1250 396 1100 394 970 378Z"/><path d="M520 374q220 -7 440 0q-220 11 -440 0Z"/></g></g>
 ${layer('cv-surface', 5, `<g class="cv-glints" filter="url(#gb)" fill="#6E99EA">${lens(60, 424, 170, 8)}${lens(300, 452, 120, 7)}${lens(380, 540, 160, 8)}${lens(600, 606, 230, 9)}${lens(1130, 432, 170, 8)}${lens(1180, 502, 140, 7)}${lens(1010, 566, 200, 9)}${lens(640, 524, 100, 6)}${lens(1040, 470, 90, 6)}${lens(400, 414, 120, 6)}${lens(520, 470, 70, 5)}</g>
 <g class="cv-sunpath">${sunPath()}</g>`)}
 ${layer('cv-hill-ink', 3, `<g filter="url(#ink)" ${inkLine}><path d="M0 318C90 276 170 262 250 290"/><path d="M276 280C330 258 420 252 500 292"/><path d="M1040 310C1130 286 1240 280 1352 306"/><path d="M380 340C500 314 640 316 700 330"/>${box(-10, 240, 1372, 112)}</g>`)}
 ${layer('cv-shore-ink', 4.5, `<g filter="url(#ink)" ${inkLine}><path d="M132 340V286h8v8h8v-8h8v8h8v-8h8V340"/><path d="M172 316h14v6h12v-6h14v8h14"/>${box(118, 270, 134, 84)}</g>`)}
 ${layer('cv-birds', 4, birds())}
 ${layer('cv-nessy-layer', 8, nessy())}
 ${layer('cv-ripples', 6, slide([120, 470, 60], 7, 9, 0.1) + slide([1180, 470, 70], 8, 10.5, 0.6) + slide([1000, 530, 60], 6, 8, 0.35) + slide([560, 560, 70], 9, 11, 0.8) + slide([1240, 560, 60], 7, 9.5, 0.25) + slide([760, 584, 60], 8, 10, 0.5))}
 ${layer('cv-boat', 10, `<g filter="url(#disp)" fill="#14407A" opacity=".9"><ellipse cx="232" cy="578" rx="150" ry="10"/><ellipse cx="232" cy="600" rx="90" ry="7"/>${box(58, 544, 348, 88)}</g>
 <g class="cv-rock"${dat({ x: 230, y: 548 })}><g transform="translate(-677.5 -90) scale(1.5)">
  <g filter="url(#disp)"><path d="M518 412Q605 420 692 412C688 424 680 430 676 438L534 438C528 430 522 422 518 412Z" fill="${RB}"/><path d="M578 416C576 388 584 370 602 368C620 370 628 390 626 416Z" fill="${YB}"/><circle cx="600" cy="350" r="15.5" fill="${CR}"/></g>
  <g filter="url(#gd)"><path d="M518 412Q605 420 692 412C688 424 680 430 676 438L534 438C528 430 522 422 518 412Z" fill="${R}"/><path d="M578 416C576 388 584 370 602 368C620 370 628 390 626 416Z" fill="${Y}"/><path d="M584 347C585 326 615 326 616 347Z" fill="${PK}"/><circle cx="600" cy="324" r="6" fill="${PK}"/></g>
  <g filter="url(#ink-s)" ${INK} stroke-width="2"><path d="M518 412Q605 420 692 412"/><path d="M518 412C522 422 528 430 534 437"/><path d="M692 412C688 422 682 430 676 437"/><path d="M524 424Q605 432 686 424" stroke="${CR}" stroke-width="2.6"/>
   <path d="M578 414C576 388 584 370 602 368C620 370 628 390 626 414"/><path d="M586 356a15.5 15.5 0 1 0 2 -14"/><path d="M583 347L618 347"/><path d="M584 346C585 326 615 326 616 346"/><circle cx="600" cy="323" r="5.5"/>
   <rect x="560" y="345" width="26" height="12" rx="3" fill="${INKC}"/><path d="M594 382C580 378 574 368 575 358"/><path d="M608 384C592 376 585 368 584 358"/><path d="M640 402L708 452"/><path d="M702 446q10 4 12 14q-10 -2 -14 -10"/></g>
 </g></g>
 ${slide([112, 568, 240], 5, 9, 0.4)}${slide([160, 588, 150], 6, 10, 0.75)}`)}
 ${layer('cv-reeds', 13, reeds())}
 <rect width="1352" height="640" filter="url(#grain)" style="mix-blend-mode:multiply" opacity=".55" pointer-events="none"/>
</g></svg>`;
}
