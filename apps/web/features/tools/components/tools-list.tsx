import type { ToolListItem } from '@devatlas/types';
import Link from 'next/link';

import { ToolCard } from './tool-card';

interface ToolsListProps {
  tools: ToolListItem[];
}

export function ToolsList({ tools }: ToolsListProps) {
  if (tools.length === 0) {
    return (
      <div className="py-16 text-center">
        <p className="text-lg font-medium text-neutral-600 dark:text-neutral-400">No tools found</p>
        <p className="mt-2 text-sm text-neutral-500">
          Check back later for new tools, or{' '}
          <Link href="/categories" className="underline hover:text-foreground">
            browse by category
          </Link>
          .
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {tools.map((tool) => (
        <ToolCard key={tool.id} tool={tool} />
      ))}
    </div>
  );
}
