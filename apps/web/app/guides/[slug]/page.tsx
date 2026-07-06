import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { AppPageShell } from "../../../components/layout/app-page-shell";
import { getGuideBySlug } from "../../../features/guides/api/get-guide-by-slug";
import { getRelatedGuides } from "../../../features/guides/api/get-related-guides";
import { GuideDetailContent } from "../../../features/guides/components/guide-detail-content";
import { buildPageMetadata } from "../../../lib/metadata";

export const revalidate = 3600;

type GuidePageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: GuidePageProps): Promise<Metadata> {
  const { slug } = await params;

  try {
    const guide = await getGuideBySlug(slug);
    return buildPageMetadata({
      title: guide.title,
      description: guide.description,
      path: `/guides/${slug}`,
      openGraph: {
        title: guide.title,
        description: guide.description,
        type: "article",
      },
    });
  } catch {
    return {
      title: "Guide Not Found",
    };
  }
}

export default async function GuidePage({ params }: GuidePageProps) {
  const { slug } = await params;

  try {
    const guide = await getGuideBySlug(slug);
    const related = await getRelatedGuides(guide.id);

    return (
      <AppPageShell>
        <GuideDetailContent guide={guide} related={related} />
      </AppPageShell>
    );
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";

    if (message.includes("API error 404") || message.includes("404")) {
      notFound();
    }

    throw error;
  }
}
