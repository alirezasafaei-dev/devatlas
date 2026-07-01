import type { GuideListItem } from '@devatlas/types';
import Link from 'next/link';

import { GuideCard } from './guide-card';

interface GuidesListProps {
  guides: GuideListItem[];
}

export function GuidesList({ guides }: GuidesListProps) {
  if (guides.length === 0) {
    return (
      <div className="py-16 text-center">
        <p className="text-lg font-medium text-neutral-600 dark:text-neutral-400">No guides found</p>
        <p className="mt-2 text-sm text-neutral-500">
          Check back later for new guides, or{' '}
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
      {guides.map((guide) => (
        <GuideCard key={guide.id} guide={guide} />
      ))}
    </div>
  );
}
