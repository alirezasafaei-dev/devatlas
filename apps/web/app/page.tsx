import { AppPageShell } from "../components/layout/app-page-shell";
import { getGuides } from "../features/guides/api/get-guides";
import { PlatformOverview } from "../features/home/components/platform-overview";
import { getTools } from "../features/tools/api/get-tools";

export const dynamic = "force-dynamic";

export default async function HomePage(): Promise<React.JSX.Element> {
  let guides: Array<{ title: string; slug: string; description: string; category: string; difficulty: string; readingTime: number }> = [];
  let tools: Array<{ name: string; slug: string; description: string; category: string }> = [];
  let guideCount = 0;
  let toolCount = 0;

  try {
    const [guideResponse, toolResponse] = await Promise.all([
      getGuides({ limit: 6 }),
      getTools({ page: 1, limit: 6 }),
    ]);
    guides = guideResponse.data.map((g) => ({
      title: g.title,
      slug: g.slug,
      description: g.description,
      category: g.category.name,
      difficulty: g.difficulty,
      readingTime: g.readingTime,
    }));
    tools = toolResponse.data.map((t) => ({
      name: t.name,
      slug: t.slug,
      description: t.description,
      category: t.category.name,
    }));
    guideCount = guideResponse.meta.total ?? guideResponse.data.length;
    toolCount = toolResponse.meta.total ?? toolResponse.data.length;
  } catch {
    guideCount = 0;
    toolCount = 0;
  }

  return (
    <AppPageShell>
      <PlatformOverview
        guides={guides}
        tools={tools}
        guideCount={guideCount}
        toolCount={toolCount}
      />
    </AppPageShell>
  );
}
