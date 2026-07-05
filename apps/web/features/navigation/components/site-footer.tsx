import { Container } from "@devatlas/ui";
import Link from "next/link";

import { webEnv } from "../../../lib/env";

const footerLinks = [
  {
    title: "Product",
    links: [
      { href: "/repo-intelligence", label: "Intelligence" },
      { href: "/impact", label: "Impact" },
      { href: "/demo", label: "Demo" },
      { href: "/pricing", label: "Pricing" },
    ],
  },
  {
    title: "Content",
    links: [
      { href: "/guides", label: "Guides" },
      { href: "/tools", label: "Tools" },
      { href: "/categories", label: "Categories" },
      { href: "/tags", label: "Tags" },
    ],
  },
  {
    title: "Platform",
    links: [
      { href: "/search", label: "Search" },
      { href: "/launch", label: "Launch" },
      { href: `${webEnv.apiBaseUrl}/api/v1/health/ready`, label: "API Status" },
      { href: webEnv.apiBaseUrl, label: "API Docs" },
    ],
  },
];

export function SiteFooter(): React.JSX.Element {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t bg-background">
      <Container className="py-10">
        <div className="grid gap-8 sm:grid-cols-2 md:grid-cols-3">
          <div className="sm:col-span-2">
            <Link
              href="/"
              className="flex items-center gap-2 text-lg font-bold"
            >
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-foreground text-[10px] font-bold text-background">
                DA
              </span>
              DevAtlas
            </Link>
            <p className="mt-3 max-w-xs text-sm text-muted-foreground">
              Repo intelligence platform. Automatically map, measure, and
              monitor your codebase.
            </p>
          </div>

          {footerLinks.map((group) => (
            <div key={group.title}>
              <h3 className="text-sm font-semibold text-foreground">
                {group.title}
              </h3>
              <ul className="mt-3 space-y-2">
                {group.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-8 border-t pt-6 text-center text-xs text-muted-foreground">
          &copy; {year} DevAtlas. Built for developers, by developers.
        </div>
      </Container>
    </footer>
  );
}
