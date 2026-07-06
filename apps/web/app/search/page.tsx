import type { Metadata } from "next";

import { AppPageShell } from "../../components/layout/app-page-shell";
import { ContentPageSection } from "../../components/layout/content-page-section";
import { searchContent } from "../../features/search/api/search-content";
import { SearchResults } from "../../features/search/components/search-results";
import { buildPageMetadata } from "../../lib/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Search",
  description: "Search guides and tools across DevAtlas.",
  path: "/search",
});

const MAX_QUERY_LENGTH = 200;

type SearchPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function getQueryValue(value: string | string[] | undefined): string {
  if (Array.isArray(value)) {
    return value[0] ?? "";
  }

  return value ?? "";
}

function getPositiveInt(
  value: string | string[] | undefined,
  fallback: number,
  max: number,
): number {
  const raw = Array.isArray(value) ? value[0] : value;
  if (!raw) return fallback;

  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed <= 0 || !Number.isInteger(parsed))
    return fallback;
  return Math.min(Math.floor(parsed), max);
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const params = await searchParams;
  const query = getQueryValue(params["q"]).trim();
  const page = getPositiveInt(params["page"], 1, 1000);
  const limit = getPositiveInt(params["limit"], 12, 100);
  const isQueryTooLong = query.length > MAX_QUERY_LENGTH;
  let response = null;
  let searchError: string | null = null;

  if (query && !isQueryTooLong) {
    try {
      response = await searchContent(query, { page, limit });
    } catch (error) {
      searchError =
        error instanceof Error
          ? error.message
          : "Search is temporarily unavailable. Try again in a moment.";
    }
  }

  return (
    <AppPageShell>
      <ContentPageSection
        title="Search"
        description="Search across guides and tools from one canonical API-backed entry point."
      >
        <form
          action="/search"
          aria-label="Search"
          className="mb-8 flex flex-col gap-3 sm:flex-row"
        >
          <label htmlFor="search-q" className="sr-only">
            Search
          </label>
          <div className="relative flex-1">
            <svg
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z"
              />
            </svg>
            <input
              id="search-q"
              type="search"
              name="q"
              defaultValue={query}
              placeholder="Search guides, tools, and topics"
              className="min-h-12 w-full rounded-lg border border-border pl-10 pr-4 py-3 text-sm outline-none ring-0 transition-colors duration-200 focus:border-foreground/30 focus:ring-2 focus:ring-foreground/10 dark:border-border dark:bg-background"
            />
          </div>
          <button
            type="submit"
            className="rounded-lg bg-primary px-5 py-3 text-sm font-medium text-primary-foreground transition hover:bg-primary/90 dark:bg-background dark:text-foreground dark:hover:bg-background/90"
          >
            Search
          </button>
        </form>

        {isQueryTooLong ? (
          <p className="rounded-lg border border-border bg-destructive/10 px-4 py-6 text-sm text-destructive dark:border-destructive dark:bg-destructive/10 dark:text-destructive">
            Query is too long. Please use up to {MAX_QUERY_LENGTH} characters.
          </p>
        ) : query ? (
          <div className="space-y-4">
            {searchError ? (
              <p className="rounded-lg border border-border bg-destructive/10 px-4 py-6 text-sm text-destructive dark:border-destructive dark:bg-destructive/10 dark:text-destructive">
                Search failed. {searchError}
              </p>
            ) : (
              <>
                <p className="text-sm text-muted-foreground">
                  {response?.total ?? 0} result(s) for "{query}".
                </p>
                <SearchResults
                  query={query}
                  results={response?.results ?? []}
                />
              </>
            )}
          </div>
        ) : (
          <p className="rounded-lg border border-dashed border-border px-4 py-10 text-center text-muted-foreground dark:border-border dark:text-muted-foreground">
            Start with a query to search guides and tools.
          </p>
        )}
      </ContentPageSection>
    </AppPageShell>
  );
}
