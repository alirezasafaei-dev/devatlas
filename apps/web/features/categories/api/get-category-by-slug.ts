import type { CategoryDetail } from "@devatlas/types";

import { categoriesClient } from "../../../lib/api-client";

export async function getCategoryBySlug(slug: string): Promise<CategoryDetail> {
  const response = await categoriesClient.getBySlug(slug);
  return response.data as CategoryDetail;
}
