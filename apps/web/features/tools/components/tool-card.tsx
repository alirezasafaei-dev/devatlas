import type { ToolListItem } from '@devatlas/types';
import Link from 'next/link';

interface ToolCardProps {
  tool: ToolListItem;
}

export function ToolCard({ tool }: ToolCardProps) {
  return (
    <article className="rounded-lg border border-border p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg dark:border-border">
      <Link href={`/tools/${tool.slug}`} className="block space-y-3">
        <div className="space-y-2">
          <h3 className="text-lg font-semibold">{tool.name}</h3>
          <p className="text-sm text-muted-foreground dark:text-muted-foreground">
            {tool.description || 'No description available yet.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <span className="rounded bg-muted px-2 py-0.5 dark:bg-muted">{tool.category.name}</span>
          <span>{tool.status}</span>
          <span>Score {tool.popularityScore}</span>
        </div>
      </Link>
    </article>
  );
}
