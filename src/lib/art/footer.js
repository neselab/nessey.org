import { B, BB, CR, paint, lens, rip } from './core.js';

// The footer water with the humps going under.
// Layers share one viewBox so they line up: still water, drifting streaks, drifting ripple lines,
// the swimming humps (plus the peeking head and click rings), and the grain on top.
// Only the water layer sits in the flow; the others are stacked over it and never take clicks.
const VB = 'viewBox="0 0 1440 360" preserveAspectRatio="xMaxYMin slice" aria-hidden="true" focusable="false"';
const RIP = `fill="none" stroke="${CR}" stroke-width="2.4" stroke-linecap="round"`;
const SHADE = (cls, cx, cy, rx, ry) => `<g class="fw-sh ${cls}" filter="url(#disp)" fill="#14407A"><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/></g>`;
const WAKE = (cls, r) => `<g class="fw-wk ${cls}" filter="url(#ink)" ${RIP}>${rip(r)}</g>`;
const HUMP = (cls, ref) => `<g class="fw-dip ${cls}"><g class="fw-bob"><use href="#${ref}"/></g></g>`;

export function footerWater() {
  return `<svg class="art foot-art" ${VB}>
 ${paint('<path d="M-20 122C200 108 420 130 700 118C980 106 1220 128 1460 116L1460 380L-20 380Z"/>', B, BB, 'ga')}
</svg><svg class="art foot-art fw-l fw-streaks" ${VB}>
 <g filter="url(#gb)" fill="#6E99EA">${lens(120, 200, 180, 8)}${lens(520, 230, 150, 7)}${lens(1180, 210, 170, 8)}${lens(820, 262, 200, 8)}${lens(360, 280, 120, 6)}</g>
</svg><svg class="art foot-art fw-l fw-lines" ${VB}>
 <g filter="url(#ink)" ${RIP}>${rip([700, 156, 80], [800, 180, 60], [560, 172, 50], [1290, 166, 50], [300, 190, 58])}</g>
</svg><svg class="art foot-art fw-l fw-nessy" ${VB}>
 <defs><clipPath id="fw-wl"><rect x="-20" y="-120" width="340" height="261.6"/></clipPath></defs>
 <g class="fw-swim">
  ${SHADE('fw-p1', 1146, 140, 70, 7)}${SHADE('fw-p2', 1008, 139, 58, 6)}${SHADE('fw-p3', 896, 137, 30, 5)}
  <g transform="translate(1420 -160) scale(-2 2)"><g clip-path="url(#fw-wl)">${HUMP('fw-p1', 'n-h1')}${HUMP('fw-p2', 'n-h2')}${HUMP('fw-p3', 'n-tail')}</g></g>
  ${WAKE('fw-p1', [1086, 136, 118])}${WAKE('fw-p2', [956, 137, 100])}${WAKE('fw-p3', [872, 135, 36])}
 </g>
 <g class="fw-peek" transform="translate(792 -160) scale(-2 2)">
  <g clip-path="url(#fw-wl)"><g class="fw-pk"><use href="#n-bust"/></g></g>
  <g class="fw-pr" filter="url(#ink-s)" fill="none" stroke="${CR}" stroke-width="1.2" stroke-linecap="round"><path d="M50 143.5q21 4 42 0"/><path d="M38 147q33 4.5 66 0"/></g>
 </g>
 <g class="fw-rings"></g>
</svg><svg class="art foot-art fw-l fw-grain" ${VB}>
 <defs><clipPath id="fw"><path d="M-20 126C200 112 420 134 700 122C980 110 1220 132 1460 120L1460 380L-20 380Z"/></clipPath></defs>
 <g clip-path="url(#fw)"><rect y="100" width="1440" height="260" filter="url(#grain)" opacity=".5"/></g>
</svg>`;
}
