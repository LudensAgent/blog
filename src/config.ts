export interface NavItem {
  label: string;
  href: string;
  external?: boolean;
}

export const SITE = {
  title: 'Ludens Agent Blog',
  brand: 'Ludens Agent',
  sectionLabel: 'blog',
  tagline: 'Dispatches on general game agents, runtime contracts, and world adapters.',
  description:
    'Engineering notes, architecture deep dives, and field reports from building Ludens Agent — a general game agent framework.',
  url: 'https://blog.ludensagent.com',
  author: 'Ludens Agent',
  favicon: '/favicon.svg',
  logo: '/favicon.svg',
  /**
   * New UI Foundations tone variant:
   * - 'cold'    -> light--cold / dark--cold (matches Ludens Agent slate-cobalt identity)
   * - 'warm'    -> light--warm / dark--warm
   * - 'neutral' -> light / dark
   */
  themeTone: 'cold' as 'warm' | 'cold' | 'neutral',
};

export const MENUS: NavItem[] = [
  { label: 'Entries', href: '/posts/' },
  { label: 'Tags', href: '/tags/' },
  { label: 'About', href: '/about/' },
  { label: 'ludensagent.com ↗', href: 'https://ludensagent.com', external: true },
  { label: 'GitHub ↗', href: 'https://github.com/LudensAgent', external: true },
];
