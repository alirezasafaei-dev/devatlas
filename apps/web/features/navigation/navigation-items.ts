export type NavigationItem = {
  href: string;
  label: string;
  match: 'exact' | 'prefix';
};

export const navigationItems: NavigationItem[] = [
  { href: '/', label: 'Home', match: 'exact' },
  { href: '/guides', label: 'Guides', match: 'prefix' },
  { href: '/tools', label: 'Tools', match: 'prefix' },
  { href: '/categories', label: 'Categories', match: 'prefix' },
  { href: '/tags', label: 'Tags', match: 'prefix' },
  { href: '/search', label: 'Search', match: 'exact' },
];
