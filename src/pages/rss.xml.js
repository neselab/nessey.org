import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';
import { SITE, sortPosts } from '../lib/site.js';

export async function GET(context) {
  const posts = sortPosts(await getCollection('writing', (p) => !p.data.draft));
  return rss({
    title: SITE.name,
    description: SITE.about,
    site: context.site,
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.summary,
      pubDate: post.data.date,
      link: `/writing/${post.id}/`,
    })),
  });
}
