import type { CategoryDetail } from "@devatlas/types";
import { cache } from "react";

import { categoriesClient } from "../../../lib/api-client";

export const getCategoryBySlug = cache(
  async (slug: string): Promise<CategoryDetail> => {
    const response = await categoriesClient.getBySlug(slug);
    return response.data as CategoryDetail;
  },
);
