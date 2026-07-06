import type { Metadata } from "next";

import { AppPageShell } from "../../components/layout/app-page-shell";
import { ContentPageSection } from "../../components/layout/content-page-section";
import { getGuides } from "../../features/guides/api/get-guides";
import { GuidesList } from "../../features/guides/components/guides-list";
import { ListFilters } from "../../features/guides/components/list-filters";
import { Pagination } from "../../features/guides/components/pagination";
import { getTaxonomyFilters, parseGuideListParams } from "../../lib/list-page";
import { buildPageMetadata } from "../../lib/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Guides",
  description:
    "Browse developer guides and tutorials covering frontend, backend, DevOps, and more.",
  path: "/guides",
});

type GuidesPageProps = {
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

export default async function GuidesPage({ searchParams }: GuidesPageProps) {
  const params = await searchParams;
  const queryParams = parseGuideListParams(params);

  const fetched = await Promise.all([
    getGuides(queryParams),
    getTaxonomyFilters(),
  ]).catch(() => null);

  const response: Awaited<ReturnType<typeof getGuides>> = fetched?.[0] ?? {
    data: [],
    meta: emptyMeta,
  };
  const taxonomy: Awaited<ReturnType<typeof getTaxonomyFilters>> =
    fetched?.[1] ?? {
      categories: { data: [], meta: emptyMeta },
      tags: { data: [], meta: emptyMeta },
      groups: [],
    };

  return (
    <AppPageShell>
      <ContentPageSection
        title="Guides"
        description="In-depth tutorials and walkthroughs for developers."
      >
        <ListFilters
          basePath="/guides"
          currentParams={queryParams}
          groups={taxonomy.groups}
        />
        <GuidesList guides={response.data} />
        <Pagination
          meta={response.meta}
          basePath="/guides"
          currentParams={queryParams}
        />
      </ContentPageSection>
    </AppPageShell>
  );
}
