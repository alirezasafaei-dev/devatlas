import type { CategoryListItem } from '@devatlas/types';

import { CategoryCard } from './category-card';

interface CategoriesListProps {
  categories: CategoryListItem[];
}

export function CategoriesList({ categories }: CategoriesListProps) {
  if (categories.length === 0) {
    return (
      <div className="py-16 text-center">
        <p className="text-lg font-medium text-neutral-600 dark:text-neutral-400">No categories found</p>
        <p className="mt-2 text-sm text-neutral-500">
          Categories will appear as content is organized.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {categories.map((category) => (
        <CategoryCard key={category.id} category={category} />
      ))}
    </div>
  );
}
