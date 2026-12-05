import { Y, YB, R, RB, PK, PKB, B, BB, G, GB, V, VB, T, TB, F, FB, PL, CR, INKC, BUST_C, BUST_O, H1C, H2C, TC, H1O, H2O, TO, INK, r0, paint, p, lens, rip, blade, pine, grainFilter } from './core.js';

const IK = `filter="url(#ink)" fill="none" stroke="${INKC}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"`;

// Each moving part sits in its own filtered layer. This invisible box gives every layer the same
// filter region and the same transform box (0 0 160 125, in tile art units), so edges never clip
// and the CSS transform origins in live/cards.css can be given as plain percentages of it.
const BOX = '<rect width="160" height="125" fill="none" stroke="none"/>';
const lay = (attrs, shapes) => `<g ${attrs}>${BOX}${shapes}</g>`;
const DISP = 'filter="url(#disp)"';
const GD = 'filter="url(#gd)"';
const mv = (cls, inner) => `<g class="tl ${cls}">${inner}</g>`;

// Boat: water, hull, sails. Layer order matches the flat drawing: base paint, grain paint, ink.
const WATER = '<ellipse cx="82" cy="100" rx="78" ry="12"/>';
const HULL = '<path d="M26 70L138 70L118 94L46 94Z"/>';
const SAILS = '<path d="M82 68L82 16L122 68Z"/><path d="M80 68L80 30L50 68Z"/>';
const boat = `${lay(`${DISP} fill="${BB}"`, WATER)}${lay(`${GD} fill="${B}"`, WATER)}`
  + mv('tl-rock tl-beat',
    lay(`${DISP} fill="${RB}"`, HULL) + lay(`${GD} fill="${R}"`, HULL)
    + mv('tl-sail', lay(`${DISP} fill="#E7DDC6"`, SAILS) + lay(`${GD} fill="${CR}"`, SAILS) + lay(IK, '<path d="M82 70L82 16L122 70"/><path d="M82 70L82 30L50 70"/>'))
    + lay(IK, HULL))
  + mv('tl-wave', lay(`${IK} stroke="${CR}"`, '<path d="M30 104q52 10 104 0"/>'))
  + mv('tl-rip tl-rip1', lay(`${IK} stroke="${CR}" stroke-width="1.8"`, '<path d="M12 104q10 3 20 0"/>'))
  + mv('tl-rip tl-rip2', lay(`${IK} stroke="${CR}" stroke-width="1.8"`, '<path d="M132 105q10 3 20 0"/>'));

// Key: one piece that pushes in, turns and jiggles.
const KEY = '<circle cx="42" cy="60" r="26"/><rect x="66" y="53" width="80" height="13"/><rect x="112" y="66" width="12" height="18"/><rect x="130" y="66" width="12" height="13"/>';
const key = mv('tl-key tl-beat',
  `<g filter="url(#disp)" fill="${YB}">${KEY}</g><g filter="url(#gd)" fill="${Y}">${KEY}</g><g ${IK}><circle cx="42" cy="60" r="26"/><circle cx="36" cy="60" r="8" fill="${BB}"/><path d="M67 53H146V66H142V79H130V66H124V84H112V66H67"/></g>`);

// Magnifying glass: the glass sweeps, the two humps in the lens dip under the waterline and rise.
const magFill = (c, b, y) =>
  `<circle cx="64" cy="52" r="40" fill="${c}"/><path d="M27 66H101A40 40 0 0 1 27 66Z" fill="${b}"/><path d="M95 78L140 110L132 120L88 86Z" fill="${y}"/>`;
const HA = 'M40 66q9 -20 20 0Z', HB = 'M64 66q8 -15 17 0Z';
const humps = (attrs, a, b) =>
  `<g clip-path="url(#tl-lens)">${mv('tl-hump tl-hump1', lay(attrs, a))}${mv('tl-hump tl-hump2', lay(attrs, b))}</g>`;
const glass = mv('tl-sweep tl-beat',
  `<clipPath id="tl-lens"><rect width="160" height="71"/></clipPath>`
  + lay(DISP, magFill('#E7DDC6', BB, YB)) + lay(GD, magFill(CR, B, Y))
  + humps(`${DISP} fill="${GB}"`, `<path d="${HA}"/>`, `<path d="${HB}"/>`)
  + humps(`${GD} fill="${G}"`, `<path d="${HA}"/>`, `<path d="${HB}"/>`)
  + lay(IK, '<circle cx="64" cy="52" r="40"/><path d="M94 80L138 114"/><path d="M100 73L145 106"/><path d="M138 114q8 0 7 -8"/>')
  + humps(IK, '<path d="M40 66q9 -20 20 0"/>', '<path d="M64 66q8 -15 17 0"/>'));

const ICONS = {
  boat: { bg: [PK, PKB, 'ga'], art: boat },
  key: { bg: [B, BB, 'gb'], art: key },
  glass: { bg: [V, VB, 'gc'], art: glass },
};

// A painted tile for a research area. kind is "boat", "key" or "glass".
export function tile(kind) {
  const { bg, art } = ICONS[kind];
  return `<svg class="art tile-art tile-${kind}" viewBox="0 0 390 250" aria-hidden="true">${paint('<rect x="8" y="8" width="374" height="234"/>', bg[0], bg[1], bg[2])}<g transform="translate(60 22) scale(1.6)">${art}</g></svg>`;
}

// A tail going under, with ripples. The rings in .pd-rings are invisible at rest and expand in a loop.
const ring = `<g class="pd-ring"><g filter="url(#ink)" fill="none" stroke="${CR}" stroke-width="1.6"><rect x="140" y="140" width="128" height="36" fill="none" stroke="none"/><ellipse cx="204" cy="158" rx="28" ry="8"/></g></g>`;
export function pond() {
  return `<svg class="art pond-art" viewBox="0 0 400 300" role="img" aria-label="A tail slips under the water">
  ${paint('<ellipse cx="200" cy="160" rx="186" ry="100"/>', B, BB, 'ga')}
  <g filter="url(#gb)" fill="#6E99EA">${lens(60, 120, 110, 6)}${lens(250, 226, 100, 6)}${lens(70, 200, 70, 5)}</g>
  <g filter="url(#disp)" fill="${FB}"><path d="M78 196a34 13 0 1 0 6 -8l-14 2Z"/><path d="M300 106a28 11 0 1 0 5 -7l-12 2Z"/></g>
  <g filter="url(#gd)"><g fill="${F}"><path d="M78 196a34 13 0 1 0 6 -8l-14 2Z"/><path d="M300 106a28 11 0 1 0 5 -7l-12 2Z"/></g><circle cx="118" cy="190" r="9" fill="${PK}"/><circle cx="118" cy="190" r="3.5" fill="${Y}"/></g>
  <g filter="url(#ink)" fill="none" stroke="${CR}" stroke-linecap="round" stroke-width="2.4"><ellipse cx="204" cy="158" rx="28" ry="8"/><path d="M144 158a60 17 0 0 0 120 0"/><path d="M150 148a56 14 0 0 1 100 -4" stroke-opacity=".7"/><path d="M104 162a100 30 0 0 0 196 6" stroke-opacity=".6"/></g>
  <g class="pd-rings">${ring}${ring}${ring}</g>
  <g class="pd-tail"><g transform="translate(-208.8 -66) scale(1.6)"><path d="${TC}" fill="${GB}" filter="url(#disp-s)"/><g filter="url(#wash-s)"><path d="${TC}" fill="${G}"/></g><g filter="url(#ink-s)" ${INK} stroke-width="1.5"><path d="${TO}"/></g></g></g>
</svg>`;
}
