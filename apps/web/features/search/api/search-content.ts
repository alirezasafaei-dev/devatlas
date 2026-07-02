import type { SearchResponse } from "@devatlas/types";

import { searchClient } from "../../../lib/api-client";

const DEFAULT_LIMIT = 12;

export async function searchContent(
  query: string,
  options?: { page?: number; limit?: number },
): Promise<SearchResponse> {
  return searchClient
    .search({
      query,
      limit: options?.limit ?? DEFAULT_LIMIT,
    })
    .then((response) => response.data);
}
