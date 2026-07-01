import type { GuideListItem, ToolListItem } from "@devatlas/types";
import { Badge, Card, Container, Section, Stack } from "@devatlas/ui";
import Link from "next/link";

import { GuideCard } from "../../guides/components/guide-card";
import { ToolCard } from "../../tools/components/tool-card";

type PlatformOverviewProps = {
  guides: GuideListItem[];
  tools: ToolListItem[];
  guideCount: number;
  toolCount: number;
  categoryCount: number;
  tagCount: number;
};

export function PlatformOverview({
  guides,
  tools,
  guideCount,
  toolCount,
  categoryCount,
  tagCount,
}: PlatformOverviewProps): React.JSX.Element {
  return (
    <>
      <Section spacing="lg">
        <Container>
          <Stack gap="lg" className="items-center text-center">
            <Badge variant="secondary" className="text-xs">Developer Platform</Badge>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
              Navigate the Developer Ecosystem
            </h1>
            <p className="max-w-2xl text-lg text-muted-foreground">
              In-depth guides, curated tools, and practical resources for modern
              software development &mdash; from frontend frameworks to DevOps
              infrastructure.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link
                href="/guides"
                className="inline-flex items-center rounded-lg bg-foreground px-5 py-2.5 text-sm font-medium text-background transition-opacity hover:opacity-90"
              >
                Browse Guides
              </Link>
              <Link
                href="/tools"
                className="inline-flex items-center rounded-lg border border-border px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
              >
                Explore Tools
              </Link>
              <Link
                href="/search"
                className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                Search
              </Link>
            </div>
          </Stack>
        </Container>
      </Section>

      <Section spacing="md">
        <Container>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <Card className="border-border/80 bg-card p-5 text-center">
              <p className="text-2xl font-bold text-card-foreground">{guideCount}</p>
              <p className="mt-1 text-xs text-muted-foreground">Guides</p>
            </Card>
            <Card className="border-border/80 bg-card p-5 text-center">
              <p className="text-2xl font-bold text-card-foreground">{toolCount}</p>
              <p className="mt-1 text-xs text-muted-foreground">Tools</p>
            </Card>
            <Card className="border-border/80 bg-card p-5 text-center">
              <p className="text-2xl font-bold text-card-foreground">{categoryCount}</p>
              <p className="mt-1 text-xs text-muted-foreground">Categories</p>
            </Card>
            <Card className="border-border/80 bg-card p-5 text-center">
              <p className="text-2xl font-bold text-card-foreground">{tagCount}</p>
              <p className="mt-1 text-xs text-muted-foreground">Tags</p>
            </Card>
          </div>
        </Container>
      </Section>

      {guides.length > 0 && (
        <Section spacing="md">
          <Container>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold">Latest Guides</h2>
              <Link href="/guides" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                View all &rarr;
              </Link>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {guides.map((guide) => (
                <GuideCard key={guide.id} guide={guide} />
              ))}
            </div>
          </Container>
        </Section>
      )}

      {tools.length > 0 && (
        <Section spacing="md">
          <Container>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold">Featured Tools</h2>
              <Link href="/tools" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                View all &rarr;
              </Link>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {tools.map((tool) => (
                <ToolCard key={tool.id} tool={tool} />
              ))}
            </div>
          </Container>
        </Section>
      )}

      <Section spacing="lg">
        <Container>
          <div className="rounded-xl border border-border bg-muted/50 p-8 text-center">
            <h2 className="text-2xl font-bold">Ready to Learn?</h2>
            <p className="mt-2 text-muted-foreground">
              Explore our collection of guides and tools to level up your development skills.
            </p>
            <div className="mt-4 flex justify-center gap-3">
              <Link
                href="/guides"
                className="inline-flex items-center rounded-lg bg-foreground px-5 py-2.5 text-sm font-medium text-background transition-opacity hover:opacity-90"
              >
                Start Reading
              </Link>
              <Link
                href="/categories"
                className="inline-flex items-center rounded-lg border border-border px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-background"
              >
                Browse by Category
              </Link>
            </div>
          </div>
        </Container>
      </Section>
    </>
  );
}
