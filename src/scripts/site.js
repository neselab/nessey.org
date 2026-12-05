// Owned by the site lane. Runs on every page load, including after a view transition.
const reduce = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let inkObserver = null;

// The ink-js class lives on <html>. Astro swaps root attributes on navigation, so set it again.
function markRoot() {
  const ok = 'IntersectionObserver' in window && !reduce();
  document.documentElement.classList.toggle('ink-js', ok);
  return ok;
}

// Rules under section heads and the masthead draw in once, when they come into view.
function inkRules() {
  if (inkObserver) { inkObserver.disconnect(); inkObserver = null; }
  const els = [...document.querySelectorAll('.sec-head, .mast .rule')];
  if (!markRoot()) { els.forEach((el) => { el.dataset.ink = 'drawn'; }); return; }
  const waiting = els.filter((el) => el.dataset.ink !== 'drawn');
  if (!waiting.length) return;
  inkObserver = new IntersectionObserver((entries, obs) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      e.target.dataset.ink = 'drawn';
      obs.unobserve(e.target);
    }
  }, { rootMargin: '0px 0px -6% 0px' });
  waiting.forEach((el) => { el.dataset.ink = 'wait'; inkObserver.observe(el); });
}

// Put the trailing arrow of "More →" links in its own span so it can nudge. Text stays the same.
function moreArrows() {
  document.querySelectorAll('a.more').forEach((a) => {
    if (a.dataset.liveMore) return;
    a.dataset.liveMore = '1';
    const t = a.lastChild;
    if (!t || t.nodeType !== 3) return;
    const m = t.nodeValue.match(/^([\s\S]*?)→(\s*)$/);
    if (!m) return;
    t.nodeValue = m[1];
    const s = document.createElement('span');
    s.className = 'more-arr';
    s.textContent = '→';
    a.appendChild(s);
    if (m[2]) a.appendChild(document.createTextNode(m[2]));
  });
}

function init() {
  inkRules();
  moreArrows();
}

document.addEventListener('astro:after-swap', markRoot);
document.addEventListener('astro:before-swap', () => { if (inkObserver) { inkObserver.disconnect(); inkObserver = null; } });
document.addEventListener('astro:page-load', init);
if (document.readyState !== 'loading') init(); else document.addEventListener('DOMContentLoaded', init);
