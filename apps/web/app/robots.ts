import type { MetadataRoute } from "next";

import { webEnv } from "../lib/env";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/"],
      },
    ],
    sitemap: `${webEnv.siteUrl}/sitemap.xml`,
  };
}
