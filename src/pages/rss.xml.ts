import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { SITE } from '../config';
import { getArticleEntries } from '../helpers/posts';

export async function GET(context: APIContext) {
  const entries = await getArticleEntries();

  return rss({
    title: SITE.title,
    description: SITE.description,
    site: context.site ?? SITE.url,
    items: entries.map((entry) => ({
      title: entry.primary.data.title,
      description: entry.primary.data.description,
      pubDate: entry.primary.data.date,
      link: `/posts/${entry.slug}/`,
      categories: entry.primary.data.tags,
    })),
    customData: '<language>en-us</language>',
  });
}
