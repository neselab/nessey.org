// Owned by the post lane. Runs on every page load, including after a view transition.

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
let live = null; // teardown for the current page's waterline and heading observer

// Reading progress: the silhouette swims along the waterline as the article is read.
function waterline(el, article) {
  const read = el.querySelector('.wl-read');
  const readIn = el.querySelector('.wl-read-in');
  const swim = el.querySelector('.wl-swim');
  const bob = el.querySelector('.wl-bob');
  const header = document.querySelector('body > header');
  const still = reduced();
  let frame = 0, loop = 0, idle = 0, amp = 0, target = 0, phase = 0, last = 0;

  const place = () => {
    frame = 0;
    // 0 at the top of the page, 1 when the article's end reaches the bottom of the screen.
    const vh = innerHeight, y = scrollY, r = article.getBoundingClientRect();
    const maxScroll = document.documentElement.scrollHeight - vh;
    const span = Math.min(maxScroll, Math.max(r.bottom + y - vh, r.height * 0.5));
    const p = span > 0 ? Math.min(1, Math.max(0, y / span)) : 1;
    const w = el.clientWidth, hw = swim.offsetWidth;
    const pad = Math.min(24, w * 0.03);
    const x = pad + p * (w - pad * 2 - hw);
    const hb = header ? Math.max(0, header.getBoundingClientRect().bottom) : 0;
    el.style.transform = `translateY(${hb}px)`;
    swim.style.transform = `translateX(${x}px)`;
    const edge = x + hw * 0.5;
    read.style.transform = `translateX(${edge - w}px)`;
    readIn.style.transform = `translateX(${w - edge}px)`;
  };

  // Gentle bob while scrolling, eased back to rest when scrolling stops.
  const tick = (t) => {
    const dt = last ? Math.min(50, t - last) : 16;
    last = t;
    amp += (target - amp) * Math.min(1, dt * 0.005);
    phase += dt * 0.0042;
    if (target === 0 && amp < 0.01) {
      amp = 0; loop = 0; last = 0;
      bob.style.transform = '';
      return;
    }
    bob.style.transform = `translateY(${(Math.sin(phase) * 1.8 * amp).toFixed(2)}px) rotate(${(Math.sin(phase - 0.9) * 2.4 * amp).toFixed(2)}deg)`;
    loop = requestAnimationFrame(tick);
  };

  const onScroll = () => {
    if (!frame) frame = requestAnimationFrame(place);
    if (still || document.hidden) return;
    target = 1;
    clearTimeout(idle);
    idle = setTimeout(() => { target = 0; }, 220);
    if (!loop) loop = requestAnimationFrame(tick);
  };
  const onResize = () => { if (!frame) frame = requestAnimationFrame(place); };
  const onVis = () => {
    if (document.hidden && loop) { cancelAnimationFrame(loop); loop = 0; last = 0; target = 0; amp = 0; bob.style.transform = ''; }
  };

  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onResize, { passive: true });
  document.addEventListener('visibilitychange', onVis);
  place();
  requestAnimationFrame(() => el.classList.add('is-on'));

  return () => {
    removeEventListener('scroll', onScroll);
    removeEventListener('resize', onResize);
    document.removeEventListener('visibilitychange', onVis);
    cancelAnimationFrame(frame); cancelAnimationFrame(loop); clearTimeout(idle);
  };
}

// Drop cap: wrap the first letter so it can paint in. The ::first-letter style is switched off in post.css.
function dropCap(article, prose) {
  const waiting = article.dataset.cap === 'wait';
  if (prose.dataset.cap || !waiting) return;
  const p = prose.querySelector(':scope > p');
  const done = () => { prose.dataset.cap = '1'; article.dataset.cap = 'on'; };
  if (!p) { delete article.dataset.cap; return; }
  const walk = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
  let node;
  while ((node = walk.nextNode()) && !node.data.trim());
  const m = node && node.data.match(/^(\s*)([“‘"'(\[]*[\p{L}\p{N}])/u);
  if (!m) { delete article.dataset.cap; return; }
  const rest = node.splitText(m[1].length);
  rest.splitText(m[2].length);
  const cap = document.createElement('span');
  cap.className = 'dropcap';
  rest.parentNode.replaceChild(cap, rest);
  cap.appendChild(rest);
  done();
}

// Links: mark links that wrap onto two lines, since the sweep only fits one line.
function links(prose) {
  if (prose.dataset.liveLinks) return;
  prose.dataset.liveLinks = '1';
  const check = (e) => {
    const a = e.target.closest && e.target.closest('a');
    if (!a || !prose.contains(a)) return;
    if (a.getClientRects().length > 1) a.dataset.wrap = '1'; else delete a.dataset.wrap;
  };
  prose.addEventListener('pointerover', check);
  prose.addEventListener('focusin', check);
}

// Section headings: a small hump mark surfaces beside each one, once.
function headings(prose) {
  const tpl = document.getElementById('hump-mark');
  const hs = [...prose.querySelectorAll(':scope > h2')].filter((h) => !h.dataset.hump);
  if (!tpl || !hs.length) return null;
  hs.forEach((h) => { h.dataset.hump = '1'; h.appendChild(tpl.content.firstElementChild.cloneNode(true)); });
  if (reduced() || !('IntersectionObserver' in window)) { hs.forEach((h) => h.classList.add('is-up')); return null; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('is-up');
      io.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0.6 });
  hs.forEach((h) => io.observe(h));
  return () => io.disconnect();
}

function init() {
  if (live && !document.contains(live.el)) { live.stop(); live = null; }
  const article = document.querySelector('.post article');
  const prose = article && article.querySelector('.prose');
  if (!article || !prose) return;

  dropCap(article, prose);
  links(prose);

  const el = document.querySelector('[data-waterline]');
  if (el && !el.dataset.liveWater) {
    el.dataset.liveWater = '1';
    const stops = [waterline(el, article), headings(prose)].filter(Boolean);
    live = { el, stop: () => stops.forEach((f) => f()) };
  } else if (!el) {
    headings(prose);
  }
}

document.addEventListener('astro:page-load', init);
if (document.readyState !== 'loading') init(); else document.addEventListener('DOMContentLoaded', init);
