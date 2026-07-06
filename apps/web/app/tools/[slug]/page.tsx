import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { AppPageShell } from "../../../components/layout/app-page-shell";
import { getRelatedTools } from "../../../features/tools/api/get-related-tools";
import { getToolBySlug } from "../../../features/tools/api/get-tool-by-slug";
import { ToolDetailContent } from "../../../features/tools/components/tool-detail-content";
import { buildPageMetadata } from "../../../lib/metadata";

export const revalidate = 3600;

type ToolPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: ToolPageProps): Promise<Metadata> {
  const { slug } = await params;

  try {
    const tool = await getToolBySlug(slug);
    const description = tool.description || `Explore ${tool.name} on DevAtlas.`;
    return buildPageMetadata({
      title: tool.name,
      description,
      path: `/tools/${slug}`,
      openGraph: {
        title: tool.name,
        description,
        type: "article",
      },
    });
  } catch {
    return {
      title: "Tool Not Found",
    };
  }
}

export default async function ToolPage({ params }: ToolPageProps) {
  const { slug } = await params;

  try {
    const tool = await getToolBySlug(slug);
    const related = await getRelatedTools(tool.id);

    return (
      <AppPageShell>
        <ToolDetailContent tool={tool} related={related} />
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
