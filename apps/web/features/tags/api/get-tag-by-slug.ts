import type { TagDetail } from '@devatlas/types';

import { tagsClient } from '../../../lib/api-client';

export async function getTagBySlug(slug: string): Promise<TagDetail> {
  const response = await tagsClient.getBySlug(slug);
  return (response as { data: TagDetail }).data ?? (response as unknown as TagDetail);
}
