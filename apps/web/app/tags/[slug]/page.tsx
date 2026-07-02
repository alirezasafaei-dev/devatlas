import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { AppPageShell } from "../../../components/layout/app-page-shell";
import { ContentPageSection } from "../../../components/layout/content-page-section";
import { getGuides } from "../../../features/guides/api/get-guides";
import { GuidesList } from "../../../features/guides/components/guides-list";
import { getTagBySlug } from "../../../features/tags/api/get-tag-by-slug";
import { getTools } from "../../../features/tools/api/get-tools";
import { ToolsList } from "../../../features/tools/components/tools-list";

export const dynamic = "force-dynamic";

type TagPageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({
  params,
}: TagPageProps): Promise<Metadata> {
  const { slug } = await params;
  try {
    const tag = await getTagBySlug(slug);
    return {
      title: tag.name,
      description: `Content tagged with ${tag.name} on DevAtlas.`,
      openGraph: {
        title: tag.name,
        description: `Content tagged with ${tag.name} on DevAtlas.`,
      },
    };
  } catch {
    return { title: "Tag Not Found" };
  }
}

export default async function TagPage({ params, searchParams }: TagPageProps) {
  const { slug } = await params;
  const search = await searchParams;

  let tag;
  try {
    tag = await getTagBySlug(slug);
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
      getGuides({ tagSlug: slug, page, limit: 12 }),
      getTools({ tagSlug: slug, page, limit: 12 }),
    ]);
  } catch {
    // keep defaults
  }

  const totalResults = guides.meta.total + tools.meta.total;

  return (
    <AppPageShell>
      <ContentPageSection
        title={`#${tag.name}`}
        description={`Content tagged with ${tag.name}.`}
      >
        {totalResults === 0 ? (
          <div className="py-16 text-center">
            <p className="text-lg font-medium text-neutral-600 dark:text-neutral-400">
              No content with this tag yet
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
