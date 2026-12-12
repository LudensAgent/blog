export interface NavItem {
  label: string;
  href: string;
  external?: boolean;
}

export const SITE = {
  title: 'Ludens Agent Journal',
  shortTitle: 'Ludens Journal',
  description:
    'Engineering notes, architecture deep dives, and field reports from building Ludens Agent — a general game agent framework.',
  url: 'https://blog.ludensagent.com',
  author: 'Ludens Agent Team',
  favicon: '/favicon.svg',
  logo: '/logo.svg',
  locale: 'en-US',
  /**
   * New UI Foundations tone variant:
   * - 'warm'    -> light--warm / dark--warm (editorial paper feel, Journal default)
   * - 'cold'    -> light--cold / dark--cold
   * - 'neutral' -> light / dark
   */
  themeTone: 'warm' as 'warm' | 'cold' | 'neutral',
};

export const MENUS: NavItem[] = [
  { label: 'Journal', href: '/' },
  { label: 'Archive', href: '/blog/' },
  { label: 'Tags', href: '/tags/' },
  { label: 'About', href: '/about/' },
  { label: 'Website', href: 'https://ludensagent.com', external: true },
  { label: 'GitHub', href: 'https://github.com/LudensAgent', external: true },
];

export const FOOTER_LINKS: NavItem[] = [
  { label: 'RSS', href: '/rss.xml' },
  { label: 'Sitemap', href: '/sitemap-index.xml' },
  { label: 'Ludens Agent', href: 'https://ludensagent.com', external: true },
  { label: 'GitHub', href: 'https://github.com/LudensAgent', external: true },
];
