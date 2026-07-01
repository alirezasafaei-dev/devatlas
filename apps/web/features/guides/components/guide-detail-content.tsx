import { Difficulty, type AiSummary, type GuideDetail, type RelatedContentItem } from '@devatlas/types';

import { Breadcrumbs } from '../../../components/layout/breadcrumbs';
import { sanitizeHtml } from '../../../lib/sanitize';
import { AiSummaryCard } from '../../ai/components/ai-summary-card';
import { RelatedContentSection } from '../../content-relations/components/related-content-section';

const difficultyLabels: Record<Difficulty, string> = {
  [Difficulty.BEGINNER]: 'Beginner',
  [Difficulty.INTERMEDIATE]: 'Intermediate',
  [Difficulty.ADVANCED]: 'Advanced',
};

interface GuideDetailContentProps {
  guide: GuideDetail;
  summary?: AiSummary | null;
  related?: RelatedContentItem[];
}

export function GuideDetailContent({ guide, summary, related = [] }: GuideDetailContentProps) {
  return (
    <article className="mx-auto max-w-4xl px-4 py-10">
      <Breadcrumbs items={[
        { label: 'Guides', href: '/guides' },
        { label: guide.title },
      ]} />

      <header className="mb-8 space-y-3">
        <h1 className="text-3xl font-bold leading-tight">{guide.title}</h1>
        <p className="text-lg text-muted-foreground dark:text-muted-foreground">{guide.description}</p>
        <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
          <span className="rounded bg-muted px-2 py-0.5 dark:bg-muted">{guide.category.name}</span>
          <span>{difficultyLabels[guide.difficulty] ?? guide.difficulty}</span>
          <span>{guide.readingTime} min read</span>
        </div>
      </header>

      {summary ? <AiSummaryCard summary={summary} /> : null}

      <div className="prose prose-neutral max-w-[65ch] dark:prose-invert">
        <div dangerouslySetInnerHTML={{ __html: sanitizeHtml(guide.content) }} />
      </div>

      <RelatedContentSection items={related} title="Continue with related content" />
    </article>
  );
}
