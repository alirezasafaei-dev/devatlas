import type { Metadata } from "next";

import { AppPageShell } from "../../components/layout/app-page-shell";
import { ContentPageSection } from "../../components/layout/content-page-section";
import { getCategories } from "../../features/categories/api/get-categories";
import { CategoriesList } from "../../features/categories/components/categories-list";
import { Pagination } from "../../features/guides/components/pagination";
import { parseCategoryListParams } from "../../lib/list-page";
import { buildPageMetadata } from "../../lib/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Categories",
  description:
    "Content domains used to organize guides and tools across the platform.",
  path: "/categories",
});

type CategoriesPageProps = {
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

export default async function CategoriesPage({
  searchParams,
}: CategoriesPageProps) {
  const params = await searchParams;
  const queryParams = parseCategoryListParams(params);

  const response: Awaited<ReturnType<typeof getCategories>> =
    (await getCategories(queryParams).catch(() => null)) ?? {
      data: [],
      meta: emptyMeta,
    };

  return (
    <AppPageShell>
      <ContentPageSection
        title="Categories"
        description="Content domains used to organize guides and tools across the platform."
      >
        <CategoriesList categories={response.data} />
        <Pagination
          meta={response.meta}
          basePath="/categories"
          currentParams={queryParams}
        />
      </ContentPageSection>
    </AppPageShell>
  );
}
