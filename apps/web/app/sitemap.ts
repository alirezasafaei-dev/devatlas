import type { MetadataRoute } from "next";

import { getGuides } from "../features/guides/api/get-guides";
import { getTools } from "../features/tools/api/get-tools";
import { webEnv } from "../lib/env";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = webEnv.siteUrl;

  const staticPages: MetadataRoute.Sitemap = [
    { url: base, lastModified: new Date(), changeFrequency: "weekly", priority: 1 },
    { url: `${base}/guides`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/tools`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/categories`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.7 },
    { url: `${base}/search`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.3 },
  ];

  let guidePages: MetadataRoute.Sitemap = [];
  let toolPages: MetadataRoute.Sitemap = [];

  try {
    const guides = await getGuides({ page: 1, limit: 100 });
    guidePages = guides.data.map((guide) => ({
      url: `${base}/guides/${guide.slug}`,
      lastModified: new Date(guide.createdAt),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    }));
  } catch {
    // ignore
  }

  try {
    const tools = await getTools({ page: 1, limit: 100 });
    toolPages = tools.data.map((tool) => ({
      url: `${base}/tools/${tool.slug}`,
      lastModified: new Date(tool.createdAt),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    }));
  } catch {
    // ignore
  }

  return [...staticPages, ...guidePages, ...toolPages];
}
