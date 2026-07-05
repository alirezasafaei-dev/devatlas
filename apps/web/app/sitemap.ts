import type { MetadataRoute } from "next";

import { getCategories } from "../features/categories/api/get-categories";
import { getGuides } from "../features/guides/api/get-guides";
import { getTags } from "../features/tags/api/get-tags";
import { getTools } from "../features/tools/api/get-tools";
import { webEnv } from "../lib/env";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = webEnv.siteUrl;

  const staticPages: MetadataRoute.Sitemap = [
    {
      url: base,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${base}/guides`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${base}/tools`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${base}/categories`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: `${base}/tags`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.5,
    },
    {
      url: `${base}/search`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.3,
    },
    // YC launch vertical slice pages
    {
      url: `${base}/launch`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${base}/pricing`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.75,
    },
    {
      url: `${base}/repo-intelligence`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: `${base}/impact`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.65,
    },
    {
      url: `${base}/demo`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.55,
    },
    {
      url: `${base}/demo/dashboard`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.45,
    },
  ];

  let guidePages: MetadataRoute.Sitemap = [];
  let toolPages: MetadataRoute.Sitemap = [];
  let categoryPages: MetadataRoute.Sitemap = [];
  let tagPages: MetadataRoute.Sitemap = [];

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

  try {
    const categories = await getCategories({ page: 1, limit: 50 });
    categoryPages = categories.data.map((cat) => ({
      url: `${base}/categories/${cat.slug}`,
      lastModified: new Date(cat.updatedAt || cat.createdAt),
      changeFrequency: "monthly" as const,
      priority: 0.5,
    }));
  } catch {
    // ignore
  }

  try {
    const tags = await getTags({ page: 1, limit: 100 });
    tagPages = tags.data.map((tag) => ({
      url: `${base}/tags/${tag.slug}`,
      lastModified: new Date(tag.updatedAt || tag.createdAt),
      changeFrequency: "monthly" as const,
      priority: 0.4,
    }));
  } catch {
    // ignore
  }

  return [
    ...staticPages,
    ...guidePages,
    ...toolPages,
    ...categoryPages,
    ...tagPages,
  ];
}
