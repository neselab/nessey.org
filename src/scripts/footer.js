// Owned by the footer lane. Runs on every page load, including after a view transition.
// Logo mark: one soft wave on hover or focus. Footer: pause loops off screen, the head peeks now and then,
// and a click or tap on the water leaves a ripple ring.
const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
const SVGNS = 'http://www.w3.org/2000/svg';
const PEEK_SPOTS = [210, 430, 650, 1328]; // neck positions, in footer viewBox units
const MAX_RINGS = 6;
let cur = null; // state for the footer on the current page

// Top edge of the water in viewBox units (same curve as the water path in art/footer.js).
const SEGS = [[[-20, 122], [200, 108], [420, 130], [700, 118]], [[700, 118], [980, 106], [1220, 128], [1460, 116]]];
const bz = (a, b, c, d, t) => { const u = 1 - t; return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d; };
function surf(x) {
  const s = x < 700 ? SEGS[0] : SEGS[1];
  let lo = 0, hi = 1;
  for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2; if (bz(s[0][0], s[1][0], s[2][0], s[3][0], m) < x) lo = m; else hi = m; }
  return bz(s[0][1], s[1][1], s[2][1], s[3][1], lo);
}

// ---------- logo mark ----------
function wave(svg) {
  if (!svg || mq.matches || svg.classList.contains('mk-wave')) return;
  svg.classList.add('mk-wave');
  setTimeout(() => svg.classList.remove('mk-wave'), 1450);
}
function initMark() {
  document.querySelectorAll('.strip .home, .mast .lock').forEach((el) => {
    if (el.dataset.liveMark) return;
    el.dataset.liveMark = '1';
    const svg = el.querySelector('.mark');
    const go = () => wave(svg);
    el.addEventListener('mouseenter', go);
    el.addEventListener('focusin', go);
  });
}

// ---------- footer ----------
function cleanup() {
  if (!cur) return;
  clearTimeout(cur.timer);
  cur.io && cur.io.disconnect();
  cur = null;
}

function running() { return cur && cur.visible && !document.hidden; }

function setPaused() {
  if (!cur) return;
  cur.foot.classList.toggle('fw-paused', !running());
  if (running()) schedule(cur.first ? 3000 + Math.random() * 3000 : null);
  else { clearTimeout(cur.timer); cur.timer = 0; }
}

// Queue the next peek. First one comes a few seconds after the footer shows, then rarely.
function schedule(ms) {
  if (!cur || cur.timer || cur.peeking || mq.matches) return;
  const wait = ms ?? 16000 + Math.random() * 14000;
  cur.timer = setTimeout(() => { cur.timer = 0; cur.first = false; peek(); }, wait);
}

function peek() {
  if (!running() || mq.matches || cur.peeking) return;
  const { svg, swim, peekG } = cur;
  const m = svg.getScreenCTM();
  if (!m) return schedule();
  const box = svg.getBoundingClientRect();
  const humps = swim.getBoundingClientRect();
  const k = m.a;
  const ok = PEEK_SPOTS.filter((x) => {
    const sx = m.a * x + m.e;
    const l = sx - 40 * k, r = sx + 120 * k; // neck ripples on the left, snout on the right
    return l > box.left && r < box.right - 12 * k && (r < humps.left - 20 * k || l > humps.right + 20 * k);
  });
  if (!ok.length) return schedule();
  const x = ok[Math.floor(Math.random() * ok.length)];
  // Logo waterline (y = 141.6) lands just under the water surface at this spot.
  peekG.setAttribute('transform', `translate(${x + 142} ${(surf(x) + 3 - 283.2).toFixed(1)}) scale(-2 2)`);
  cur.peeking = true;
  peekG.classList.add('is-up');
}

function endPeek(e) {
  if (!cur || !e.target.classList.contains('fw-pk')) return;
  cur.peekG.classList.remove('is-up');
  cur.peeking = false;
  if (running()) schedule();
}

function ripple(e) {
  if (!cur || mq.matches || e.target.closest('a, button')) return;
  const { svg, rings } = cur;
  const m = svg.getScreenCTM();
  if (!m) return;
  const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
  if (pt.y < surf(pt.x) - 2 || pt.y > 360) return; // only on the water
  const g = document.createElementNS(SVGNS, 'g');
  g.setAttribute('transform', `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)})`);
  g.innerHTML =
    '<g class="fw-ring"><ellipse rx="58" ry="13" stroke-width="2.6" filter="url(#ink)"/></g>' +
    '<g class="fw-ring"><ellipse rx="34" ry="7.5" stroke-width="1.8" opacity=".85" filter="url(#ink)"/></g>';
  rings.appendChild(g);
  while (rings.childNodes.length > MAX_RINGS) rings.firstChild.remove();
  const last = g.lastChild;
  const done = () => g.remove();
  last.addEventListener('animationend', done, { once: true });
  setTimeout(done, 3200); // fallback if the animation never runs
}

function initFoot() {
  const foot = document.querySelector('.foot');
  if (cur && cur.foot !== foot) cleanup();
  if (!foot || foot.dataset.liveFoot) return;
  const svg = foot.querySelector('.fw-nessy');
  if (!svg) return;
  foot.dataset.liveFoot = '1';
  cur = {
    foot, svg,
    swim: svg.querySelector('.fw-swim'),
    peekG: svg.querySelector('.fw-peek'),
    rings: svg.querySelector('.fw-rings'),
    visible: false, first: true, peeking: false, timer: 0, io: null,
  };
  foot.classList.add('fw-paused');
  cur.peekG.addEventListener('animationend', endPeek);
  foot.addEventListener('click', ripple);
  if ('IntersectionObserver' in window) {
    const me = cur;
    cur.io = new IntersectionObserver((es) => {
      if (cur !== me) return;
      me.visible = es[es.length - 1].isIntersecting;
      setPaused();
    });
    cur.io.observe(foot);
  } else {
    cur.visible = true;
    setPaused();
  }
}

document.addEventListener('visibilitychange', setPaused);
// If the visitor turns on reduced motion mid-peek, the animation stops and never ends, so reset by hand.
mq.addEventListener?.('change', () => {
  if (!cur) return;
  cur.peekG.classList.remove('is-up');
  cur.peeking = false;
  clearTimeout(cur.timer); cur.timer = 0;
  setPaused();
});

function init() {
  initMark();
  initFoot();
}
document.addEventListener('astro:page-load', init);
if (document.readyState !== 'loading') init(); else document.addEventListener('DOMContentLoaded', init);
