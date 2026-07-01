import type { Metadata } from 'next';

import { AppPageShell } from '../../components/layout/app-page-shell';
import { ContentPageSection } from '../../components/layout/content-page-section';
import { Pagination } from '../../features/guides/components/pagination';
import { getTags } from '../../features/tags/api/get-tags';
import { TagsList } from '../../features/tags/components/tags-list';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Tags',
  description: 'Browse all tags used to categorize content on DevAtlas.',
  openGraph: {
    title: 'Tags - DevAtlas',
    description: 'Browse all tags used to categorize content on DevAtlas.',
  },
};

type TagsPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const emptyMeta = {
  page: 1,
  limit: 50,
  total: 0,
  totalPages: 0,
  hasNextPage: false,
  hasPrevPage: false,
};

export default async function TagsPage({ searchParams }: TagsPageProps) {
  const params = await searchParams;
  const page = Number(params['page'] || '1');

  let response: { data: Awaited<ReturnType<typeof getTags>>['data']; meta: typeof emptyMeta } = { data: [], meta: emptyMeta };

  try {
    response = await getTags({ page, limit: 50 });
  } catch {
    response = { data: [], meta: emptyMeta };
  }

  return (
    <AppPageShell>
      <ContentPageSection
        title="Tags"
        description="Browse all tags used to organize guides and tools."
      >
        <TagsList tags={response.data} />
        <Pagination
          meta={response.meta}
          basePath="/tags"
          currentParams={{ page: String(page) }}
        />
      </ContentPageSection>
    </AppPageShell>
  );
}
