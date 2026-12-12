import { getCollection, type CollectionEntry } from 'astro:content';
import { slugifyTag } from './format';

export type BlogPost = CollectionEntry<'blog'>;
export type PostLang = 'en' | 'zh';

export interface ArticleEntry {
  slug: string;
  primary: BlogPost;
  defaultLang: PostLang;
  translations: Partial<Record<PostLang, BlogPost>>;
  availableLangs: PostLang[];
}

function getFileStem(post: BlogPost): string {
  const source = post.filePath ?? post.id;
  const normalized = source.replace(/\\/g, '/');
  const relative = normalized.replace(/^.*\/content\/blog\//, '');
  return relative.replace(/\.(md|mdx)$/i, '');
}

export function inferPostLang(post: BlogPost): PostLang {
  if (post.data.lang) return post.data.lang;
  const stem = getFileStem(post);
  if (/\.zh$/i.test(stem)) return 'zh';
  return 'en';
}

export function getCanonicalSlug(post: BlogPost): string {
  if (post.data.translationKey) return post.data.translationKey;
  const stem = getFileStem(post);
  return stem.replace(/\.(en|zh)$/i, '');
}

export async function getArticleEntries(): Promise<ArticleEntry[]> {
  const rawPosts = await getCollection('blog', ({ data }) => {
    return import.meta.env.PROD ? !data.draft : true;
  });

  const groups = new Map<string, Partial<Record<PostLang, BlogPost>>>();

  for (const post of rawPosts) {
    const slug = getCanonicalSlug(post);
    const lang = inferPostLang(post);
    const bucket = groups.get(slug) ?? {};
    bucket[lang] = post;
    groups.set(slug, bucket);
  }

  const entries: ArticleEntry[] = [];

  for (const [slug, translations] of groups.entries()) {
    const defaultLang: PostLang = translations.en ? 'en' : 'zh';
    const primary = translations[defaultLang]!;
    const availableLangs: PostLang[] = [];
    if (translations.en) availableLangs.push('en');
    if (translations.zh) availableLangs.push('zh');

    entries.push({
      slug,
      primary,
      defaultLang,
      translations,
      availableLangs,
    });
  }

  return entries.sort(
    (a, b) => b.primary.data.date.valueOf() - a.primary.data.date.valueOf()
  );
}

export interface TagSummary {
  name: string;
  slug: string;
  count: number;
}

export function getAllTags(entries: ArticleEntry[]): TagSummary[] {
  const map = new Map<string, TagSummary>();

  for (const entry of entries) {
    for (const rawTag of entry.primary.data.tags) {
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

export function getEntriesByTagSlug(
  entries: ArticleEntry[],
  tagSlug: string
): ArticleEntry[] {
  return entries.filter((entry) =>
    entry.primary.data.tags.some((tag) => slugifyTag(tag) === tagSlug)
  );
}

export function getAllYears(entries: ArticleEntry[]): number[] {
  const years = new Set<number>();
  for (const entry of entries) {
    years.add(entry.primary.data.date.getUTCFullYear());
  }
  return Array.from(years).sort((a, b) => b - a);
}

export function getEntriesByYear(
  entries: ArticleEntry[],
  year: number
): ArticleEntry[] {
  return entries.filter(
    (entry) => entry.primary.data.date.getUTCFullYear() === year
  );
}
