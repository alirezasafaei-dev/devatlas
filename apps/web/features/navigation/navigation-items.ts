export type NavigationItem = {
  href: string;
  label: string;
  match: "exact" | "prefix";
};

export const navigationItems: NavigationItem[] = [
  { href: "/", label: "Home", match: "exact" },
  { href: "/repo-intelligence", label: "Intelligence", match: "prefix" },
  { href: "/impact", label: "Impact", match: "prefix" },
  { href: "/guides", label: "Guides", match: "prefix" },
  { href: "/tools", label: "Tools", match: "prefix" },
  { href: "/search", label: "Search", match: "exact" },
  { href: "/pricing", label: "Pricing", match: "exact" },
  { href: "/demo", label: "Demo", match: "prefix" },
];
