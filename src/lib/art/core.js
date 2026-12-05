// Shared colours, Nessy outline and drawing helpers. Every art module imports from here.

const Y = '#F5C63F', YB = '#ECB42A';
const R = '#DA3A2C', RB = '#C02E23';
const PK = '#F29DB5', PKB = '#EA86A3';
const B = '#2552B8', BB = '#1B3F92';
const G = '#34B06C', GB = '#1B7A4C';
const V = '#7D5DAB', VB = '#69499A';
const T = '#1E8191', TB = '#166B7A';
const F = '#23774F', FB = '#185C3C';
const PL = '#4B2E5C', CR = '#F6F0E2', INKC = '#1B1A19';

// Nessy outline, in logo units (300 x 170, waterline at y = 140).
const BUST_C = 'M62 141C66 108 64 76 54 56C50 52 44 51 36 52C26 54 16 52 16 46C18 40 28 33 38 30C48 26 62 30 70 40C90 62 96 100 92 141Z';
const BUST_O = 'M92 139C96 100 90 62 70 40C62 30 48 26 38 30C28 33 18 40 16 46C16 52 26 54 36 52C44 51 50 52 54 56C64 76 66 108 62 139';
const H1C = 'M108 141C112 104 160 102 166 141Z';
const H2C = 'M182 141C186 114 224 112 230 141Z';
const TC = 'M246 141C248 124 260 114 274 118C264 121 258 130 258 141Z';
const H1O = 'M108 139C112 104 160 102 166 139';
const H2O = 'M182 139C186 114 224 112 230 139';
const TO = 'M246 139C248 124 260 114 274 118C264 121 258 130 258 139';
const INK = `fill="none" stroke="${INKC}" stroke-linecap="round" stroke-linejoin="round"`;

const r0 = (n) => Math.round(n);
const paint = (shapes, col, base, f = 'ga') =>
  `<g filter="url(#disp)" fill="${base}">${shapes}</g><g filter="url(#${f})" fill="${col}">${shapes}</g>`;
const p = (d) => `<path d="${d}"/>`;
const lens = (x, y, w, h) => `<path d="M${x} ${y}q${r0(w / 2)} ${-h} ${w} 0q${r0(-w / 2)} ${h} ${-w} 0Z"/>`;
const rip = (...a) => a.map(([x, y, w]) => `<path d="M${x} ${y}q${r0(w / 2)} ${r0(w / 9)} ${w} 0"/>`).join('');
const blade = (x, h, l, b = 652) =>
  `<path d="M${x} ${b}C${r0(x + l * 0.2)} ${r0(b - h * 0.5)} ${r0(x + l * 0.6)} ${r0(b - h * 0.8)} ${x + l} ${b - h}C${r0(x + l * 0.7 + 7)} ${r0(b - h * 0.7)} ${r0(x + 9 + l * 0.2)} ${r0(b - h * 0.4)} ${x + 11} ${b}Z"/>`;
const pine = (x, b, h, w = 15) => `<path d="M${x - w} ${b}L${x} ${b - h}L${x + w} ${b}Z"/>`;

const grainFilter = (id, seed, bf = '0.011 0.24') =>
  `<filter id="${id}" x="-6%" y="-12%" width="112%" height="124%"><feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="3" seed="9" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="8" result="d"/><feTurbulence type="fractalNoise" baseFrequency="${bf}" numOctaves="3" seed="${seed}" result="g"/><feColorMatrix in="g" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1.15 0 0 0 1.5" result="ga"/><feComposite in="d" in2="ga" operator="in"/></filter>`;

export { Y, YB, R, RB, PK, PKB, B, BB, G, GB, V, VB, T, TB, F, FB, PL, CR, INKC, BUST_C, BUST_O, H1C, H2C, TC, H1O, H2O, TO, INK, r0, paint, p, lens, rip, blade, pine, grainFilter };
