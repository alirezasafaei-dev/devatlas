import type { RelatedContentItem, ToolDetail } from "@devatlas/types";

import { Breadcrumbs } from "../../../components/layout/breadcrumbs";
import { AiSummaryLoader } from "../../ai/components/ai-summary-loader";
import { RelatedContentSection } from "../../content-relations/components/related-content-section";

interface ToolDetailContentProps {
  tool: ToolDetail;
  related?: RelatedContentItem[];
}

export function ToolDetailContent({
  tool,
  related = [],
}: ToolDetailContentProps) {
  return (
    <article className="mx-auto max-w-4xl px-4 py-10">
      <Breadcrumbs
        items={[{ label: "Tools", href: "/tools" }, { label: tool.name }]}
      />

      <header className="mb-8 space-y-4">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold leading-tight">{tool.name}</h1>
          <p className="text-lg text-muted-foreground dark:text-muted-foreground">
            {tool.description ||
              "A curated developer tool in the DevAtlas catalog."}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
          <span className="rounded bg-muted px-2 py-0.5 dark:bg-muted">
            {tool.category.name}
          </span>
          <span>{tool.status}</span>
          <span>Score {tool.popularityScore}</span>
        </div>
      </header>

      <AiSummaryLoader contentType="tool" slug={tool.slug} />

      <section className="grid divide-y divide-border gap-4 rounded-xl border border-border p-5 dark:border-border sm:grid-cols-2 sm:divide-y-0 sm:divide-x">
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Website
          </h2>
          {tool.website ? (
            <a
              href={tool.website}
              className="mt-2 inline-flex text-sm text-blue-600 hover:underline"
              target="_blank"
              rel="noreferrer"
            >
              {tool.website}
            </a>
          ) : (
            <p className="mt-2 text-sm text-muted-foreground">Not provided</p>
          )}
        </div>
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            GitHub
          </h2>
          {tool.github ? (
            <a
              href={tool.github}
              className="mt-2 inline-flex text-sm text-blue-600 hover:underline"
              target="_blank"
              rel="noreferrer"
            >
              {tool.github}
            </a>
          ) : (
            <p className="mt-2 text-sm text-muted-foreground">Not provided</p>
          )}
        </div>
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Category
          </h2>
          <p className="mt-2 text-sm">{tool.category.name}</p>
        </div>
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Tags
          </h2>
          <div className="mt-2 flex flex-wrap gap-2">
            {tool.tags.length > 0 ? (
              tool.tags.map((tag) => (
                <span
                  key={tag.id}
                  className="rounded-full bg-muted px-2.5 py-1 text-xs dark:bg-muted"
                >
                  {tag.name}
                </span>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">No tags assigned.</p>
            )}
          </div>
        </div>
      </section>

      <RelatedContentSection
        items={related}
        title="Related guides and alternatives"
      />
    </article>
  );
}
