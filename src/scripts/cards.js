// Owned by the cards lane. Runs on every page load, including after a view transition.
const reduce = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let pondObserver = null;
let cardObserver = null;
let hashSync = null;

// Research tiles come alive while their link (or, on the research page, the tile) is hovered or focused.
// On leave they finish the current loop and stop at rest, so nothing snaps.
function tiles() {
  document.querySelectorAll('.tile-art').forEach((svg) => {
    if (svg.dataset.liveTile) return;
    svg.dataset.liveTile = '1';
    const link = svg.closest('a');
    const trigger = link || svg;
    let stopping = false;
    const on = () => {
      if (reduce()) return;
      stopping = false;
      svg.classList.add('is-live');
    };
    // Stay alive while the link still has keyboard focus or the pointer is still over it.
    const off = (still) => {
      if (!svg.classList.contains('is-live')) return;
      if (still) return;
      stopping = true;
    };
    trigger.addEventListener('pointerenter', on);
    trigger.addEventListener('pointerleave', () => off(link && link.matches(':focus-visible')));
    if (link) {
      link.addEventListener('focusin', () => { if (link.matches(':focus-visible')) on(); });
      link.addEventListener('focusout', () => off(link.matches(':hover')));
    }
    svg.addEventListener('animationiteration', (e) => {
      if (!stopping || !e.target.classList || !e.target.classList.contains('tl-beat')) return;
      stopping = false;
      svg.classList.remove('is-live');
    });
  });
}

// The pond loops in CSS. Pause it while it is off screen.
function pond() {
  if (pondObserver) { pondObserver.disconnect(); pondObserver = null; }
  const els = document.querySelectorAll('.pond-art');
  if (!els.length || !('IntersectionObserver' in window)) return;
  pondObserver = new IntersectionObserver((entries) => {
    for (const e of entries) e.target.classList.toggle('is-off', !e.isIntersecting);
  });
  els.forEach((el) => pondObserver.observe(el));
}

// Cards below the fold fade and rise into place once, lightly staggered.
function reveal(card, delay) {
  card.style.setProperty('--cw-d', `${delay}ms`);
  card.classList.add('cw-in');
  card.classList.remove('cw-wait');
  card.dataset.liveCard = 'seen';
  let t = 0;
  const done = (e) => {
    if (e && (e.target !== card || e.propertyName !== 'transform')) return;
    card.removeEventListener('transitionend', done);
    clearTimeout(t);
    card.classList.remove('cw-in');
    card.style.removeProperty('--cw-d');
  };
  card.addEventListener('transitionend', done);
  t = setTimeout(done, delay + 1300);
}

function cards() {
  if (cardObserver) { cardObserver.disconnect(); cardObserver = null; }
  const all = [...document.querySelectorAll('.card')];
  const ok = 'IntersectionObserver' in window && !reduce();
  const vh = window.innerHeight || document.documentElement.clientHeight;
  for (const c of all) {
    if (c.dataset.liveCard) continue;
    if (!ok || c.getBoundingClientRect().top < vh) { c.dataset.liveCard = 'seen'; continue; }
    c.dataset.liveCard = 'wait';
    c.classList.add('cw-wait');
    c.addEventListener('focusin', () => { if (c.dataset.liveCard === 'wait') reveal(c, 0); }, { once: true });
  }
  const waiting = all.filter((c) => c.dataset.liveCard === 'wait');
  if (!waiting.length) return;
  cardObserver = new IntersectionObserver((entries, obs) => {
    let i = 0;
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      obs.unobserve(e.target);
      if (e.target.dataset.liveCard === 'wait') reveal(e.target, Math.min(i++, 5) * 90);
    }
  }, { rootMargin: '0px 0px -8% 0px' });
  waiting.forEach((c) => cardObserver.observe(c));
}

// Topic chips on the writing page. The hash is #topic-<id>; "All" clears it.
function chips() {
  if (hashSync) { window.removeEventListener('hashchange', hashSync); hashSync = null; }
  const group = document.querySelector('[data-chips]');
  if (!group) return;
  const grid = document.getElementById('posts');
  if (!grid) return;
  const buttons = [...group.querySelectorAll('.chip')];
  const known = new Set(buttons.map((b) => b.dataset.topic));
  const fromHash = () => {
    const m = location.hash.match(/^#topic-(.+)$/);
    const t = m ? decodeURIComponent(m[1]) : '';
    return known.has(t) ? t : '';
  };
  let timer = 0;

  const apply = (topic, animate) => {
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.topic === topic)));
    const show = () => {
      grid.querySelectorAll('.card').forEach((c) => {
        const hide = topic !== '' && c.dataset.topic !== topic;
        c.hidden = hide;
        if (!hide && c.dataset.liveCard === 'wait' && c.getBoundingClientRect().top < window.innerHeight) reveal(c, 0);
      });
    };
    clearTimeout(timer);
    if (!animate || reduce()) { grid.classList.remove('cf-out'); show(); return; }
    grid.classList.add('cf', 'cf-out');
    timer = setTimeout(() => { show(); grid.classList.remove('cf-out'); }, 220);
  };

  const setHash = (topic) => {
    const url = topic ? `#topic-${topic}` : location.pathname + location.search;
    history.replaceState(history.state, '', url);
  };

  if (!group.dataset.liveChips) {
    group.dataset.liveChips = '1';
    group.addEventListener('click', (e) => {
      const b = e.target.closest('.chip');
      if (!b || !group.contains(b)) return;
      const topic = b.dataset.topic;
      setHash(topic);
      apply(topic, true);
    });
  }
  hashSync = () => apply(fromHash(), true);
  window.addEventListener('hashchange', hashSync);
  apply(fromHash(), false);
}

function init() {
  tiles();
  pond();
  cards();
  chips();
}
document.addEventListener('astro:page-load', init);
if (document.readyState !== 'loading') init(); else document.addEventListener('DOMContentLoaded', init);
