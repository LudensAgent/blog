import { getCollection, type CollectionEntry } from 'astro:content';
import { slugifyTag } from './format';

export type BlogPost = CollectionEntry<'blog'>;

export async function getPublishedPosts(): Promise<BlogPost[]> {
  const posts = await getCollection('blog', ({ data }) => {
    return import.meta.env.PROD ? !data.draft : true;
  });

  return posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

export interface TagSummary {
  name: string;
  slug: string;
  count: number;
}

export function getAllTags(posts: BlogPost[]): TagSummary[] {
  const map = new Map<string, TagSummary>();

  for (const post of posts) {
    for (const rawTag of post.data.tags) {
      const slug = slugifyTag(rawTag);
      if (!slug) continue;
      const existing = map.get(slug);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(slug, { name: rawTag, slug, count: 1 });
      }
    }
  }

  return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
}

export function getPostsByTagSlug(posts: BlogPost[], tagSlug: string): BlogPost[] {
  return posts.filter((post) =>
    post.data.tags.some((tag) => slugifyTag(tag) === tagSlug)
  );
}

export function getAllYears(posts: BlogPost[]): number[] {
  const years = new Set<number>();
  for (const post of posts) {
    years.add(post.data.date.getUTCFullYear());
  }
  return Array.from(years).sort((a, b) => b - a);
}

export function getPostsByYear(posts: BlogPost[], year: number): BlogPost[] {
  return posts.filter((post) => post.data.date.getUTCFullYear() === year);
}
