import type { Metadata } from "next";

import { AppPageShell } from "../../components/layout/app-page-shell";
import { ContentPageSection } from "../../components/layout/content-page-section";
import { ListFilters } from "../../features/guides/components/list-filters";
import { Pagination } from "../../features/guides/components/pagination";
import { getTools } from "../../features/tools/api/get-tools";
import { ToolsList } from "../../features/tools/components/tools-list";
import { getTaxonomyFilters, parseToolListParams } from "../../lib/list-page";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Tools",
  description: "Explore vetted developer tools with category context and quick metadata.",
  openGraph: {
    title: "Tools - DevAtlas",
    description: "Explore vetted developer tools with category context and quick metadata.",
  },
};

type ToolsPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const emptyMeta = {
  page: 1,
  limit: 12,
  total: 0,
  totalPages: 0,
  hasNextPage: false,
  hasPrevPage: false,
} as const;

export default async function ToolsPage({ searchParams }: ToolsPageProps) {
  const params = await searchParams;
  const queryParams = parseToolListParams(params);

  let response: Awaited<ReturnType<typeof getTools>> = {
    data: [],
    meta: emptyMeta,
  };
  let taxonomy: Awaited<ReturnType<typeof getTaxonomyFilters>> = {
    categories: { data: [], meta: emptyMeta },
    tags: { data: [], meta: emptyMeta },
    groups: [],
  };

  try {
    [response, taxonomy] = await Promise.all([
      getTools(queryParams),
      getTaxonomyFilters(),
    ]);
  } catch {
    response = { data: [], meta: emptyMeta };
    taxonomy = {
      categories: { data: [], meta: emptyMeta },
      tags: { data: [], meta: emptyMeta },
      groups: [],
    };
  }

  return (
    <AppPageShell>
      <ContentPageSection
        title="Tools"
        description="Explore vetted developer tooling with category context and quick metadata."
      >
        <ListFilters
          basePath="/tools"
          currentParams={queryParams}
          groups={taxonomy.groups}
        />
        <ToolsList tools={response.data} />
        <Pagination
          meta={response.meta}
          basePath="/tools"
          currentParams={queryParams}
        />
      </ContentPageSection>
    </AppPageShell>
  );
}
