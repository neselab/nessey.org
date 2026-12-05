// Shared SVG filters, the Nessy parts, and the logo mark.
import { Y, YB, R, RB, PK, PKB, B, BB, G, GB, V, VB, T, TB, F, FB, PL, CR, INKC, BUST_C, BUST_O, H1C, H2C, TC, H1O, H2O, TO, INK, r0, paint, p, lens, rip, blade, pine, grainFilter } from './core.js';

// Shared filters and the Nessy parts. Include once per page.
export function defs() {
  return `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<filter id="ink" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.022" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="4.5"/></filter>
<filter id="disp" x="-6%" y="-12%" width="112%" height="124%"><feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="3" seed="9" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="8"/></filter>
${grainFilter('ga', 21)}${grainFilter('gb', 47)}${grainFilter('gc', 83)}${grainFilter('gd', 5, '0.05')}
<filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="3"/><feColorMatrix type="matrix" values="0 0 0 0 .25 0 0 0 0 .2 0 0 0 0 .18 0 0 0 1.4 -.62"/></filter>
<filter id="ink-s" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="1.9"/></filter>
<filter id="disp-s" x="-12%" y="-15%" width="124%" height="130%"><feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="3" seed="9" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="3"/></filter>
<filter id="wash-s" x="-12%" y="-15%" width="124%" height="130%"><feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="3" seed="9" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="3" result="d"/><feTurbulence type="fractalNoise" baseFrequency="0.11" numOctaves="4" seed="21" result="g"/><feColorMatrix in="g" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1.5 0 0 0 1.66" result="ga"/><feComposite in="d" in2="ga" operator="in"/></filter>
<g id="n-bust"><path d="${BUST_C}" fill="${GB}" filter="url(#disp-s)"/>
 <g filter="url(#wash-s)"><path d="${BUST_C}" fill="${G}"/><path d="M57 62C66 82 68 110 64 141L73 141C76 112 73 84 63 64Z" fill="#A9DE8E"/><ellipse cx="80" cy="84" rx="4.2" ry="3.2" fill="${GB}"/><ellipse cx="84" cy="108" rx="3.4" ry="2.8" fill="${GB}"/><ellipse cx="80" cy="126" rx="2.8" ry="2.2" fill="${GB}"/><ellipse cx="60" cy="38" rx="3" ry="2.2" fill="${GB}"/></g>
 <g filter="url(#ink-s)" ${INK} stroke-width="1.3"><path d="${BUST_O}"/><circle cx="39" cy="39.5" r="1.6" fill="${INKC}" stroke="none"/></g></g>
<g id="n-humps">
 <g id="n-h1"><path d="${H1C}" fill="${GB}" filter="url(#disp-s)"/><g filter="url(#wash-s)"><path d="${H1C}" fill="${G}"/><path d="M119 131C125 119 140 115 152 118C140 120 129 125 123 135Z" fill="#A9DE8E"/><ellipse cx="146" cy="126" rx="5" ry="3.6" fill="${GB}"/><ellipse cx="156" cy="134" rx="3" ry="2.2" fill="${GB}"/></g><path d="${H1O}" filter="url(#ink-s)" ${INK} stroke-width="1.3"/></g>
 <g id="n-h2"><path d="${H2C}" fill="${GB}" filter="url(#disp-s)"/><g filter="url(#wash-s)"><path d="${H2C}" fill="${G}"/><path d="M190 133C194 126 204 123 213 124C205 126 198 129 194 135Z" fill="#A9DE8E"/><ellipse cx="214" cy="130" rx="4" ry="2.8" fill="${GB}"/></g><path d="${H2O}" filter="url(#ink-s)" ${INK} stroke-width="1.3"/></g>
 <g id="n-tail"><path d="${TC}" fill="${GB}" filter="url(#disp-s)"/><path d="${TC}" fill="${G}" filter="url(#wash-s)"/><path d="${TO}" filter="url(#ink-s)" ${INK} stroke-width="1.3"/></g></g>
<g id="n-rip" filter="url(#ink-s)" ${INK} stroke-width="1.1" stroke-opacity=".85"><path d="M50 147q26 6 54 0"/><path d="M106 148q30 5 62 0"/><path d="M180 148q25 5 52 0"/><path d="M242 147q10 3 20 0"/></g>
</defs></svg>`;
}

// The logo mark, drawn version. Size it with CSS.
// Each part sits in its own wrapper so CSS can raise it out of the water (mk-rise) and bob it (mk-b).
export function mark(cls = 'mark') {
  const part = (name, ref) => `<g class="mk-rise mk-${name}"><g class="mk-b"><use href="#${ref}"/></g></g>`;
  return `<svg class="${cls}" viewBox="8 18 284 140" role="img" aria-label="Nessy"><defs><clipPath id="mk-wl"><rect x="-10" y="0" width="320" height="141.6"/></clipPath></defs><g transform="translate(300 0) scale(-1 1)"><g clip-path="url(#mk-wl)">${part('tail', 'n-tail')}${part('h2', 'n-h2')}${part('h1', 'n-h1')}${part('head', 'n-bust')}</g><g class="mk-rip"><use href="#n-rip"/></g></g></svg>`;
}
