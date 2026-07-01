import { AppPageShell } from "../components/layout/app-page-shell";
import { getCategories } from "../features/categories/api/get-categories";
import { getGuides } from "../features/guides/api/get-guides";
import { PlatformOverview } from "../features/home/components/platform-overview";
import { getTags } from "../features/tags/api/get-tags";
import { getTools } from "../features/tools/api/get-tools";

export const dynamic = "force-dynamic";

export default async function HomePage(): Promise<React.JSX.Element> {
  let guides: Awaited<ReturnType<typeof getGuides>>["data"] = [];
  let tools: Awaited<ReturnType<typeof getTools>>["data"] = [];
  let guideCount = 0;
  let toolCount = 0;
  let categoryCount = 0;
  let tagCount = 0;

  try {
    const [guideResponse, toolResponse, categoryResponse, tagResponse] =
      await Promise.all([
        getGuides({ limit: 6 }),
        getTools({ page: 1, limit: 6 }),
        getCategories({ page: 1, limit: 1 }),
        getTags({ page: 1, limit: 1 }),
      ]);
    guides = guideResponse.data;
    tools = toolResponse.data;
    guideCount = guideResponse.meta.total ?? guideResponse.data.length;
    toolCount = toolResponse.meta.total ?? toolResponse.data.length;
    categoryCount = categoryResponse.meta.total ?? categoryResponse.data.length;
    tagCount = tagResponse.meta.total ?? tagResponse.data.length;
  } catch {
    guideCount = 0;
    toolCount = 0;
    categoryCount = 0;
    tagCount = 0;
  }

  return (
    <AppPageShell>
      <PlatformOverview
        guides={guides}
        tools={tools}
        guideCount={guideCount}
        toolCount={toolCount}
        categoryCount={categoryCount}
        tagCount={tagCount}
      />
    </AppPageShell>
  );
}
