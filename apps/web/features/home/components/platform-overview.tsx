import { Badge, Card, Container, Grid, Section, Stack } from "@devatlas/ui";
import Link from "next/link";

type PlatformOverviewProps = {
  guides: Array<{ title: string; slug: string; description: string; category: string; difficulty: string; readingTime: number }>;
  tools: Array<{ name: string; slug: string; description: string; category: string }>;
  guideCount: number;
  toolCount: number;
};

export function PlatformOverview({
  guides,
  tools,
  guideCount,
  toolCount,
}: PlatformOverviewProps): React.JSX.Element {
  return (
    <>
      <Section spacing="lg">
        <Container>
          <Stack gap="lg" className="items-center text-center">
            <Badge variant="secondary" className="text-xs">Developer Platform</Badge>
            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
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
                className="inline-flex items-center rounded-lg border border-border px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
              >
                Search
              </Link>
            </div>
          </Stack>
        </Container>
      </Section>

      <Section spacing="md">
        <Container>
          <Grid columns={4} gap="md">
            <Card className="border-border/80 bg-card p-5 text-center">
              <p className="text-2xl font-bold text-card-foreground">{guideCount}</p>
              <p className="mt-1 text-xs text-muted-foreground">Guides</p>
            </Card>
            <Card className="border-border/80 bg-card p-5 text-center">
              <p className="text-2xl font-bold text-card-foreground">{toolCount}</p>
              <p className="mt-1 text-xs text-muted-foreground">Tools</p>
            </Card>
            <Card className="border-border/80 bg-card p-5 text-center">
              <p className="text-2xl font-bold text-card-foreground">10</p>
              <p className="mt-1 text-xs text-muted-foreground">Categories</p>
            </Card>
            <Card className="border-border/80 bg-card p-5 text-center">
              <p className="text-2xl font-bold text-card-foreground">3</p>
              <p className="mt-1 text-xs text-muted-foreground">Skill Levels</p>
            </Card>
          </Grid>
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
                <Link key={guide.slug} href={`/guides/${guide.slug}`} className="block rounded-lg border border-border p-5 transition-shadow hover:shadow-md">
                  <h3 className="font-semibold">{guide.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground line-clamp-2">{guide.description}</p>
                  <div className="mt-3 flex flex-wrap gap-2 text-xs text-muted-foreground">
                    <span className="rounded bg-muted px-2 py-0.5">{guide.category}</span>
                    <span>{guide.difficulty}</span>
                    <span>{guide.readingTime} min</span>
                  </div>
                </Link>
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
                <Link key={tool.slug} href={`/tools/${tool.slug}`} className="block rounded-lg border border-border p-5 transition-shadow hover:shadow-md">
                  <h3 className="font-semibold">{tool.name}</h3>
                  <p className="mt-1 text-sm text-muted-foreground line-clamp-2">{tool.description}</p>
                  <div className="mt-3">
                    <span className="rounded bg-muted px-2 py-0.5 text-xs text-muted-foreground">{tool.category}</span>
                  </div>
                </Link>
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
