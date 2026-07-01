import type { TagListItem } from '@devatlas/types';
import Link from 'next/link';

interface TagsListProps {
  tags: TagListItem[];
}

export function TagsList({ tags }: TagsListProps) {
  if (tags.length === 0) {
    return (
      <div className="rounded-lg border border-border py-16 text-center">
        <svg
          className="mx-auto h-12 w-12 text-muted-foreground/40"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={1.5}
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M9.568 3H5.25A2.25 2.25 0 003 5.25v4.318c0 .597.237 1.17.659 1.591l9.581 9.581c.699.699 1.78.872 2.607.33a18.095 18.095 0 005.223-5.223c.542-.827.369-1.908-.33-2.607L11.16 3.66A2.25 2.25 0 009.568 3z"
          />
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 6h.008v.008H6V6z" />
        </svg>
        <p className="mt-4 text-lg font-medium text-neutral-600 dark:text-neutral-400">No tags found</p>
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
