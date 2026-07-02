import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { AppPageShell } from "../../../components/layout/app-page-shell";
import { Breadcrumbs } from "../../../components/layout/breadcrumbs";
import { ContentPageSection } from "../../../components/layout/content-page-section";
import { getCategoryBySlug } from "../../../features/categories/api/get-category-by-slug";
import { getGuides } from "../../../features/guides/api/get-guides";
import { GuidesList } from "../../../features/guides/components/guides-list";
import { getTools } from "../../../features/tools/api/get-tools";
import { ToolsList } from "../../../features/tools/components/tools-list";

export const dynamic = "force-dynamic";

type CategoryPageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  try {
    const category = await getCategoryBySlug(slug);
    return {
      title: category.name,
      description:
        category.description ||
        `Browse guides and tools in the ${category.name} category.`,
      openGraph: {
        title: category.name,
        description:
          category.description ||
          `Browse guides and tools in the ${category.name} category.`,
      },
    };
  } catch {
    return { title: "Category Not Found" };
  }
}

export default async function CategoryPage({
  params,
  searchParams,
}: CategoryPageProps) {
  const { slug } = await params;
  const search = await searchParams;

  let category;
  try {
    category = await getCategoryBySlug(slug);
  } catch {
    notFound();
  }

  const page = Number(search["page"] || "1");

  const emptyMeta = {
    page: 1,
    limit: 12,
    total: 0,
    totalPages: 0,
    hasNextPage: false,
    hasPrevPage: false,
  };

  let guides: {
    data: Awaited<ReturnType<typeof getGuides>>["data"];
    meta: typeof emptyMeta;
  } = { data: [], meta: emptyMeta };
  let tools: {
    data: Awaited<ReturnType<typeof getTools>>["data"];
    meta: typeof emptyMeta;
  } = { data: [], meta: emptyMeta };

  try {
    [guides, tools] = await Promise.all([
      getGuides({ categorySlug: slug, page, limit: 12 }),
      getTools({ categorySlug: slug, page, limit: 12 }),
    ]);
  } catch {
    // keep defaults
  }

  const totalResults = guides.meta.total + tools.meta.total;

  return (
    <AppPageShell>
      <ContentPageSection
        title={category.name}
        description={
          category.description ||
          `Guides and tools in the ${category.name} category.`
        }
      >
        <Breadcrumbs
          items={[
            { label: "Categories", href: "/categories" },
            { label: category.name },
          ]}
        />

        {totalResults === 0 ? (
          <div className="py-16 text-center">
            <p className="text-lg font-medium text-neutral-600 dark:text-neutral-400">
              No content in this category yet
            </p>
            <p className="mt-2 text-sm text-neutral-500">
              Check back later, or browse{" "}
              <Link href="/guides" className="underline hover:text-foreground">
                all guides
              </Link>{" "}
              and{" "}
              <Link href="/tools" className="underline hover:text-foreground">
                all tools
              </Link>
              .
            </p>
          </div>
        ) : (
          <div className="space-y-10">
            {guides.data.length > 0 && (
              <div>
                <h2 className="mb-4 text-xl font-bold">
                  Guides ({guides.meta.total})
                </h2>
                <GuidesList guides={guides.data} />
              </div>
            )}
            {tools.data.length > 0 && (
              <div>
                <h2 className="mb-4 text-xl font-bold">
                  Tools ({tools.meta.total})
                </h2>
                <ToolsList tools={tools.data} />
              </div>
            )}
          </div>
        )}
      </ContentPageSection>
    </AppPageShell>
  );
}
