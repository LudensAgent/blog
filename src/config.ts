export interface NavItem {
  label: string;
  href: string;
  external?: boolean;
}

export const SITE = {
  title: 'Ludens Journal',
  description:
    'Engineering notes, architecture deep dives, and field reports from building Ludens Agent — a general game agent framework.',
  url: 'https://blog.ludensagent.com',
  author: 'Ludens Agent',
  favicon: '/favicon.svg',
  logo: '/favicon.svg',
  footerTagline: 'Ludens Agent · Engineering Journal',
  /**
   * New UI Foundations tone variant:
   * - 'warm'    -> light--warm / dark--warm (editorial paper feel)
   * - 'cold'    -> light--cold / dark--cold
   * - 'neutral' -> light / dark
   */
  themeTone: 'warm' as 'warm' | 'cold' | 'neutral',
};

export const MENUS: NavItem[] = [
  { label: 'Posts', href: '/posts/' },
  { label: 'Tags', href: '/tags/' },
  { label: 'About', href: '/about/' },
  { label: 'Website ↗', href: 'https://ludensagent.com', external: true },
  { label: 'GitHub ↗', href: 'https://github.com/LudensAgent', external: true },
];
