// Site-wide settings. Change the words here, not in the page files.

export const SITE = {
  name: 'Nessy',
  url: 'https://nessey.org',
  kicker: 'An AI research lab',
  tagline: 'Proof for things people only believe',
  headline: ['We go', 'and look.'],
  about: 'Nessy is an AI research lab. We study agents, access control and verification, and we publish what we find.',
  caption: '“Still no sign of it.”',
  github: 'https://github.com/',
};

export const NAV = [
  { href: '/research/', label: 'Research' },
  { href: '/writing/', label: 'Writing' },
  { href: '/people/', label: 'People' },
  { href: '/about/', label: 'About' },
];

// The three research areas. "art" picks the painted tile.
export const AREAS = [
  { id: 'agents', name: 'Agents', line: 'How agents act when the system is real.', color: 'var(--red)', art: 'boat' },
  { id: 'access-control', name: 'Access control', line: 'Who may do what, settled by proof.', color: 'var(--blue)', art: 'key' },
  { id: 'verification', name: 'Verification', line: 'Environments built to check an agent’s work.', color: 'var(--violet)', art: 'glass' },
];

// Topics a post can carry, with the label colour used in lists.
export const TOPICS = {
  agents: { name: 'Agents', color: 'var(--green)' },
  'access-control': { name: 'Access control', color: 'var(--red)' },
  verification: { name: 'Verification', color: 'var(--violet)' },
  environments: { name: 'Environments', color: 'var(--blue)' },
  lab: { name: 'Lab', color: 'var(--ink)' },
};

// Which post topics belong to which research area.
export const AREA_TOPICS = {
  agents: ['agents'],
  'access-control': ['access-control'],
  verification: ['verification', 'environments'],
};

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const two = (n) => String(n).padStart(2, '0');

export const shortDate = (d) => `${two(d.getUTCDate())} ${MONTHS[d.getUTCMonth()]}`;
export const fullDate = (d) => `${two(d.getUTCDate())} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
export const monthYear = (d) => `${LONG[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
export const readTime = (text = '') => Math.max(1, Math.round(text.split(/\s+/).filter(Boolean).length / 220));

export const sortPosts = (posts) => [...posts].sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
