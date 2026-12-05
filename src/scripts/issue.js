// The site read as one issue. Adds arrow keys and swipes to move between pages,
// and runs the contents sheet stack. Runs on every page load, including after client navigation.
import { navigate } from 'astro:transitions/client';

const reduce = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
// Close the contents stack before the next page loads.
document.addEventListener('astro:before-preparation', () => {
  const d = document.querySelector('[data-contents]');
  if (d && d.open) d.close();
});

function go(rel) {
  const a = document.querySelector(`.corner[rel="${rel}"]`);
  if (a) navigate(a.getAttribute('href'));
}

const typing = (el) => el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));

// Left and right arrow keys turn the page.
document.addEventListener('keydown', (e) => {
  if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
  if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
  if (typing(document.activeElement)) return;
  const d = document.querySelector('[data-contents]');
  if (d && d.open) return;
  const sc = document.activeElement && document.activeElement.closest && document.activeElement.closest('pre, table');
  if (sc && sc.scrollWidth > sc.clientWidth) return;
  e.preventDefault();
  go(e.key === 'ArrowRight' ? 'next' : 'prev');
});

// A quick sideways swipe turns the page on touch screens.
let touch = null;
document.addEventListener('touchstart', (e) => {
  if (e.touches.length !== 1) { touch = null; return; }
  const t = e.touches[0];
  const w = window.innerWidth;
  if (t.clientX < 28 || t.clientX > w - 28) { touch = null; return; }
  if (e.target.closest && e.target.closest('pre, table, [data-sheets], dialog')) { touch = null; return; }
  touch = { x: t.clientX, y: t.clientY, at: Date.now() };
}, { passive: true });
document.addEventListener('touchend', (e) => {
  if (!touch) return;
  const t = e.changedTouches[0];
  const dx = t.clientX - touch.x;
  const dy = t.clientY - touch.y;
  const fast = Date.now() - touch.at < 650;
  touch = null;
  if (!fast || Math.abs(dx) < 80 || Math.abs(dy) > Math.abs(dx) * 0.5) return;
  if (window.getSelection && String(window.getSelection())) return;
  go(dx < 0 ? 'next' : 'prev');
}, { passive: true });

// Contents: open from the folio button, show the current sheet in the middle,
// move between sheets with the arrow keys, scroll the row with the wheel.
function contents() {
  const d = document.querySelector('[data-contents]');
  if (!d || d.dataset.live) return;
  d.dataset.live = '1';
  const row = d.querySelector('[data-sheets]');
  const links = () => [...row.querySelectorAll('a')];

  const centre = (el) => {
    const li = el.closest('.sheet');
    row.scrollLeft = li.offsetLeft - (row.clientWidth - li.offsetWidth) / 2;
  };

  document.querySelectorAll('[data-open-contents]').forEach((b) => {
    b.addEventListener('click', () => {
      d.showModal();
      const here = row.querySelector('[aria-current="page"]') || links()[0];
      if (here) {
        here.focus({ preventScroll: true });
        centre(here);
        requestAnimationFrame(() => centre(here));
      }
    });
  });

  // A click on the empty area around the sheets closes the stack.
  d.addEventListener('click', (e) => {
    if (e.target === d || e.target === row) d.close();
  });

  row.addEventListener('keydown', (e) => {
    const all = links();
    const i = all.indexOf(document.activeElement);
    if (i < 0) return;
    let j = -1;
    if (e.key === 'ArrowRight') j = Math.min(i + 1, all.length - 1);
    else if (e.key === 'ArrowLeft') j = Math.max(i - 1, 0);
    else if (e.key === 'Home') j = 0;
    else if (e.key === 'End') j = all.length - 1;
    if (j < 0) return;
    e.preventDefault();
    all[j].focus({ preventScroll: true });
    all[j].closest('.sheet').scrollIntoView({ inline: 'center', block: 'nearest', behavior: reduce() ? 'auto' : 'smooth' });
  });

  row.addEventListener('wheel', (e) => {
    if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
    e.preventDefault();
    row.scrollLeft += e.deltaY;
  }, { passive: false });
}

document.addEventListener('astro:page-load', contents);
if (document.readyState !== 'loading') contents(); else document.addEventListener('DOMContentLoaded', contents);
