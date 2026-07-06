import type { GuideDetail } from "@devatlas/types";
import { cache } from "react";

import { guidesClient } from "../../../lib/api-client";

export const getGuideBySlug = cache(
  async (slug: string): Promise<GuideDetail> => {
    const response = await guidesClient.getBySlug(slug);
    return response.data as GuideDetail;
  },
);
