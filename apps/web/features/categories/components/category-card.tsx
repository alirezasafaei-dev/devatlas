import type { CategoryListItem } from '@devatlas/types';
import Link from 'next/link';

interface CategoryCardProps {
  category: CategoryListItem;
}

export function CategoryCard({ category }: CategoryCardProps) {
  return (
    <Link
      href={`/categories/${category.slug}`}
      className="block rounded-lg border border-border p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg dark:border-border"
    >
      <div className="space-y-2">
        <h3 className="text-lg font-semibold">{category.name}</h3>
        <p className="text-sm text-muted-foreground dark:text-muted-foreground">
          {category.description || 'A DevAtlas content category.'}
        </p>
      </div>
    </Link>
  );
}
