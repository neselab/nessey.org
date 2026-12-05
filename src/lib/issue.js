// The site read as one issue. Every page gets a page number, in this order.
// Front page, Research, Writing, each post (newest first), People, About.
import { getCollection } from 'astro:content';
import { SITE, TOPICS, sortPosts, shortDate, monthYear } from './site.js';

export async function issuePages() {
  const posts = sortPosts(await getCollection('writing', (p) => !p.data.draft));
  const pages = [
    { href: '/', section: 'Front page', title: SITE.headline.join(' '), color: 'var(--yellow)', kind: 'front' },
    { href: '/research/', section: 'Section', title: 'Research', color: 'var(--blue)', kind: 'section' },
    { href: '/writing/', section: 'Section', title: 'Writing', color: 'var(--red)', kind: 'section' },
    ...posts.map((p) => ({
      href: `/writing/${p.id}/`,
      section: TOPICS[p.data.topic].name,
      title: p.data.title,
      date: shortDate(p.data.date),
      color: TOPICS[p.data.topic].color,
      kind: 'post',
    })),
    { href: '/people/', section: 'Section', title: 'People', color: 'var(--green)', kind: 'section' },
    { href: '/about/', section: 'Section', title: 'About', color: 'var(--violet)', kind: 'section' },
  ];
  return pages.map((p, i) => ({ ...p, n: i + 1 }));
}

export const folio = (n) => String(n).padStart(2, '0');

export function pageAt(pages, path) {
  const clean = path.endsWith('/') ? path : `${path}/`;
  const i = pages.findIndex((p) => p.href === clean);
  return { i, here: pages[i], prev: i > 0 ? pages[i - 1] : null, next: i >= 0 && i < pages.length - 1 ? pages[i + 1] : null };
}

// Same issue number and month as the home masthead.
export async function issueInfo() {
  const posts = sortPosts(await getCollection('writing', (p) => !p.data.draft));
  const latest = posts[0];
  if (!latest) return { issue: '', issueDate: '' };
  return { issue: `No. ${folio(latest.data.note ?? posts.length)}`, issueDate: monthYear(latest.data.date) };
}
