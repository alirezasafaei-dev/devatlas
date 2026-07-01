import type { CategoryListItem } from '@devatlas/types';
import Link from 'next/link';

interface CategoryCardProps {
  category: CategoryListItem;
}

export function CategoryCard({ category }: CategoryCardProps) {
  return (
    <Link
      href={`/categories/${category.slug}`}
      className="block rounded-lg border border-neutral-200 p-5 transition-shadow hover:shadow-md dark:border-neutral-800"
    >
      <div className="space-y-2">
        <h3 className="text-lg font-semibold">{category.name}</h3>
        <p className="text-sm text-neutral-600 dark:text-neutral-400">
          {category.description || 'A DevAtlas content category.'}
        </p>
      </div>
    </Link>
  );
}
