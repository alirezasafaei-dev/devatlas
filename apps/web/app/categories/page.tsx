import type { Metadata } from "next";

import { AppPageShell } from "../../components/layout/app-page-shell";
import { ContentPageSection } from "../../components/layout/content-page-section";
import { getCategories } from "../../features/categories/api/get-categories";
import { CategoriesList } from "../../features/categories/components/categories-list";
import { Pagination } from "../../features/guides/components/pagination";
import { parseCategoryListParams } from "../../lib/list-page";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Categories",
  description: "Content domains used to organize guides and tools across the platform.",
  openGraph: {
    title: "Categories - DevAtlas",
    description: "Content domains used to organize guides and tools across the platform.",
  },
};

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

  let response: Awaited<ReturnType<typeof getCategories>> = {
    data: [],
    meta: emptyMeta,
  };

  try {
    response = await getCategories(queryParams);
  } catch {
    response = { data: [], meta: emptyMeta };
  }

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
