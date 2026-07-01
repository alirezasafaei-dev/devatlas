import type { CategoryDetail } from '@devatlas/types';

import { categoriesClient } from '../../../lib/api-client';

export async function getCategoryBySlug(slug: string): Promise<CategoryDetail> {
  const response = await categoriesClient.getBySlug(slug);
  return (response as { data: CategoryDetail }).data ?? (response as unknown as CategoryDetail);
}
