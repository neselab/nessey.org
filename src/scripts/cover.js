// Owned by the cover lane. Runs on every page load, including after a view transition.
// Brings the home cover painting gently alive. Markup comes from src/lib/art/cover.js.

const TAU = Math.PI * 2;
// Where Nessy may come back up, as x offsets in scene units. All stay clear of the boat.
const SPOTS = [0, -80, 110, 200];
// Nessy's dive point (base of the neck) at offset 0, in scene units.
const DIVE_X = 908, DIVE_Y = 477;

let live = null;

function init() {
  const svg = document.querySelector('svg.cover-art');
  if (live && live.svg !== svg) { live.stop(); live = null; }
  if (!svg || svg.dataset.liveCover === '1') return;
  svg.dataset.liveCover = '1';
  live = setup(svg);
}

function setup(svg) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const num = (el, k, d) => { const v = parseFloat(el.dataset[k]); return Number.isFinite(v) ? v : d; };
  const read = (sel) => [...svg.querySelectorAll(sel)].map((el) => ({
    el, a: num(el, 'a', 0), p: num(el, 'p', 8), o: num(el, 'o', 0), x: num(el, 'x', 0), y: num(el, 'y', 0), d: num(el, 'd', 0),
  }));
  const drifts = read('.cv-drift'), shims = read('.cv-shim'), birds = read('.cv-bird'), slides = read('.cv-slide');
  const sways = read('.cv-sway'), bobs = read('.cv-bob'), rocks = read('.cv-rock'), layers = read('.cv-layer');
  const moving = [...drifts, ...shims, ...birds, ...slides, ...sways, ...bobs, ...rocks, ...layers];

  const r2 = (v) => Math.round(v * 100) / 100;
  const set = (el, v) => el.setAttribute('transform', v);
  const sin = (t, pd, o = 0) => Math.sin(TAU * (t / pd + o));
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

  let raf = 0, last = 0, clock = 0, onScreen = false;
  const ptr = { tx: 0, ty: 0, x: 0, y: 0 };

  function draw(dt) {
    clock += dt;
    const t = clock;
    const k = Math.min(1, t / 3), e = k * k * (3 - 2 * k); // ease the motion in from rest

    for (const c of drifts) set(c.el, `translate(${r2(e * c.a * sin(t, c.p, c.o))} 0)`);
    for (const c of shims) {
      const sx = Math.round((1 + e * 0.07 * sin(t, c.p, c.o)) * 1000) / 1000;
      const tx = e * 4 * sin(t, c.p * 2.3, c.o);
      set(c.el, `translate(${r2(c.x * (1 - sx) + tx)} 0) scale(${sx} 1)`);
      c.el.setAttribute('opacity', r2(1 - e * 0.22 * (0.5 + 0.5 * sin(t, c.p * 0.8, c.o * 1.7))));
    }
    for (const c of birds) {
      const gx = e * 10 * sin(t, 14, c.o), gy = e * 3.5 * sin(t, 9.5, c.o * 1.4);
      const glide = clamp((sin(t, 12, c.o) + 0.2) * 1.4, 0, 1);
      const sy = Math.round((1 - e * glide * 0.42 * (0.5 - 0.5 * Math.cos(TAU * (t / 1.8 + c.o * 3)))) * 1000) / 1000;
      set(c.el, `translate(${r2(gx)} ${r2(gy + c.y * (1 - sy))}) scale(1 ${sy})`);
    }
    for (const c of slides) set(c.el, `translate(${r2(e * c.a * sin(t, c.p, c.o))} 0)`);
    for (const c of sways) {
      const ang = e * c.a * (sin(t, c.p, c.o) + 0.3 * sin(t, c.p * 0.43, c.o * 2));
      set(c.el, `rotate(${r2(ang)} ${c.x} ${c.y})`);
    }
    for (const c of rocks) set(c.el, `rotate(${r2(e * 1.1 * sin(t, 6.8))} ${c.x} ${c.y}) translate(0 ${r2(e * 1.6 * sin(t, 6.8, 0.25))})`);
    // Bob only downward from rest. The waterline clip makes it read as settling into the water.
    for (const c of bobs) set(c.el, `translate(0 ${r2(e * 1.8 * (0.5 - 0.5 * Math.cos(TAU * (t / 5.6 - c.o))))})`);

    const ease = 1 - Math.exp(-dt * 2.5);
    ptr.x += (ptr.tx - ptr.x) * ease;
    ptr.y += (ptr.ty - ptr.y) * ease;
    for (const c of layers) set(c.el, `translate(${r2(-ptr.x * c.d)} ${r2(-ptr.y * c.d * 0.6)})`);
  }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (!last) { last = now; return; }
    const dt = (now - last) / 1000;
    if (dt < 1 / 32) return; // about 30 frames a second is plenty for slow water
    last = now;
    draw(Math.min(dt, 0.1));
  }

  function run() {
    const go = onScreen && !document.hidden && !reduce.matches;
    if (go && !raf) { last = 0; raf = requestAnimationFrame(frame); }
    else if (!go && raf) { cancelAnimationFrame(raf); raf = 0; }
  }

  function rest() {
    for (const c of moving) c.el.removeAttribute('transform');
    for (const c of shims) c.el.removeAttribute('opacity');
    clock = 0; ptr.tx = ptr.ty = ptr.x = ptr.y = 0;
  }

  const onReduce = () => { if (reduce.matches) { if (raf) { cancelAnimationFrame(raf); raf = 0; } rest(); } run(); };
  const io = new IntersectionObserver((es) => { onScreen = es[es.length - 1].isIntersecting; run(); });
  io.observe(svg);
  document.addEventListener('visibilitychange', run);
  reduce.addEventListener('change', onReduce);

  // Depth effect, for a mouse or other fine pointer only.
  const host = svg.parentElement || svg;
  const onMove = (ev) => {
    if (ev.pointerType === 'touch' || !fine.matches) return;
    const r = svg.getBoundingClientRect();
    if (!r.width) return;
    ptr.tx = clamp(((ev.clientX - r.left) / r.width) * 2 - 1, -1, 1);
    ptr.ty = clamp(((ev.clientY - r.top) / r.height) * 2 - 1, -1, 1);
  };
  const onLeave = () => { ptr.tx = 0; ptr.ty = 0; };
  host.addEventListener('pointermove', onMove);
  host.addEventListener('pointerleave', onLeave);

  // Nessy dives and comes up somewhere else.
  const timers = new Set();
  const later = (ms, fn) => { const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); };
  const nessy = svg.querySelector('.cv-nessy');
  const pos = svg.querySelector('.cv-npos');
  const ring = svg.querySelector('.cv-ring');
  let spot = 0, diving = false;

  function dive() {
    if (diving || !pos) return;
    diving = true;
    const calm = reduce.matches;
    const from = SPOTS[spot];
    const others = SPOTS.map((_, i) => i).filter((i) => i !== spot);
    spot = others[Math.floor(Math.random() * others.length)];
    nessy.classList.add('is-under');
    if (!calm && ring) later(450, () => {
      ring.setAttribute('transform', `translate(${DIVE_X + from} ${DIVE_Y})`);
      ring.classList.remove('is-on');
      void ring.getBoundingClientRect();
      ring.classList.add('is-on');
    });
    later(calm ? 650 : 3900, () => {
      // Jump to the new spot while every part is out of sight, then come up.
      nessy.classList.add('is-low');
      nessy.classList.remove('is-under');
      pos.setAttribute('transform', `translate(${SPOTS[spot]} 0)`);
      void nessy.getBoundingClientRect();
      later(40, () => nessy.classList.remove('is-low'));
      later(calm ? 650 : 3100, () => { diving = false; if (ring) ring.classList.remove('is-on'); });
    });
  }

  if (nessy) {
    svg.setAttribute('role', 'group');
    nessy.setAttribute('role', 'button');
    nessy.setAttribute('tabindex', '0');
    nessy.setAttribute('aria-label', 'Nessy');
    nessy.addEventListener('click', dive);
    nessy.addEventListener('keydown', (ev) => {
      if (ev.key !== 'Enter' && ev.key !== ' ') return;
      ev.preventDefault();
      if (!ev.repeat) dive();
    });
  }

  return {
    svg,
    stop() {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      io.disconnect();
      timers.forEach(clearTimeout);
      timers.clear();
      document.removeEventListener('visibilitychange', run);
      reduce.removeEventListener('change', onReduce);
      host.removeEventListener('pointermove', onMove);
      host.removeEventListener('pointerleave', onLeave);
    },
  };
}

document.addEventListener('astro:page-load', init);
if (document.readyState !== 'loading') init(); else document.addEventListener('DOMContentLoaded', init);
