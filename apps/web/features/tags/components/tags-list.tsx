import type { TagListItem } from '@devatlas/types';
import Link from 'next/link';

interface TagsListProps {
  tags: TagListItem[];
}

export function TagsList({ tags }: TagsListProps) {
  if (tags.length === 0) {
    return (
      <div className="py-16 text-center">
        <p className="text-lg font-medium text-neutral-600 dark:text-neutral-400">No tags found</p>
        <p className="mt-2 text-sm text-neutral-500">
          Tags will appear as content is added to the platform.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap gap-2">
      {tags.map((tag) => (
        <Link
          key={tag.id}
          href={`/tags/${tag.slug}`}
          className="inline-flex items-center rounded-full border border-border px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted"
        >
          {tag.name}
        </Link>
      ))}
    </div>
  );
}
