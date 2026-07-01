import { Difficulty, type GuideListItem } from '@devatlas/types';
import Link from 'next/link';

const difficultyLabels: Record<Difficulty, string> = {
  [Difficulty.BEGINNER]: 'Beginner',
  [Difficulty.INTERMEDIATE]: 'Intermediate',
  [Difficulty.ADVANCED]: 'Advanced',
};

interface GuideCardProps {
  guide: GuideListItem;
}

export function GuideCard({ guide }: GuideCardProps) {
  return (
    <article className="rounded-lg border border-border p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg dark:border-border">
      <Link href={`/guides/${guide.slug}`} className="block space-y-2">
        <h3 className="text-lg font-semibold">{guide.title}</h3>
        <p className="text-sm text-muted-foreground dark:text-muted-foreground">{guide.description}</p>
        <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
          <span>{difficultyLabels[guide.difficulty] ?? guide.difficulty}</span>
          <span>{guide.readingTime} min read</span>
          <span>{guide.category.name}</span>
        </div>
      </Link>
    </article>
  );
}
