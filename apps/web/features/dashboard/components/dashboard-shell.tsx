"use client";

import { Badge } from "@devatlas/ui";
import Link from "next/link";
import { type ReactNode, useState } from "react";

const sidebarLinks = [
  { label: "Overview", href: "/demo/dashboard", icon: "◉" },
  { label: "Projects", href: "#", icon: "▣" },
  { label: "Analytics", href: "#", icon: "△" },
  { label: "Team", href: "#", icon: "▤" },
  { label: "Settings", href: "#", icon: "⚙" },
];

type DashboardShellProps = {
  children: ReactNode;
  score?: number | null;
  loading?: boolean;
  error?: string | null;
};

export function DashboardShell({
  children,
  score,
  loading,
  error,
}: DashboardShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <aside
        className={`flex flex-col border-r bg-card transition-all duration-200 ${
          sidebarOpen ? "w-56" : "w-14"
        }`}
      >
        <div className="flex h-14 items-center justify-between border-b px-4">
          {sidebarOpen && (
            <Link href="/demo" className="text-sm font-semibold">
              DevAtlas Demo
            </Link>
          )}
          <button
            type="button"
            onClick={() => setSidebarOpen((o) => !o)}
            className="rounded-md p-1.5 text-muted-foreground hover:bg-muted"
            aria-label="Toggle sidebar"
          >
            <svg
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"
              />
            </svg>
          </button>
        </div>
        <nav className="flex-1 space-y-1 p-2">
          {sidebarLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <span className="text-base">{link.icon}</span>
              {sidebarOpen && <span>{link.label}</span>}
            </Link>
          ))}
        </nav>
        {score !== null && score !== undefined && sidebarOpen && (
          <div className="border-t p-4">
            <p className="text-xs text-muted-foreground">DevAtlas Score</p>
            <p className="text-2xl font-bold">{score}</p>
          </div>
        )}
      </aside>

      <div className="flex flex-1 flex-col">
        <header className="flex h-14 items-center justify-between border-b bg-card px-6">
          <h1 className="text-lg font-semibold">Dashboard Overview</h1>
          <div className="flex items-center gap-3">
            {loading && (
              <span className="text-xs text-muted-foreground">Loading...</span>
            )}
            <Badge variant="secondary" className="text-xs">
              Demo Mode
            </Badge>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6">
          {error && (
            <div className="mb-4 rounded-lg border border-yellow-200 bg-yellow-50 p-4 text-sm text-yellow-800 dark:border-yellow-800 dark:bg-yellow-950 dark:text-yellow-200">
              {error}
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
