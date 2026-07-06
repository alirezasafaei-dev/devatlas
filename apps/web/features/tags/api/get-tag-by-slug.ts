import type { TagDetail } from "@devatlas/types";
import { cache } from "react";

import { tagsClient } from "../../../lib/api-client";

export const getTagBySlug = cache(async (slug: string): Promise<TagDetail> => {
  const response = await tagsClient.getBySlug(slug);
  return response.data as TagDetail;
});
