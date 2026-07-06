import type { Metadata } from "next";

import { webEnv } from "./env";

type PageMetadataInput = {
  title: string;
  description: string;
  path: string;
  openGraph?: Metadata["openGraph"];
  twitter?: Metadata["twitter"];
};

export function pageUrl(path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return new URL(normalized, webEnv.siteUrl).toString();
}

export function buildPageMetadata({
  title,
  description,
  path,
  openGraph,
  twitter,
}: PageMetadataInput): Metadata {
  const url = pageUrl(path);

  return {
    title,
    description,
    alternates: {
      canonical: url,
    },
    openGraph: {
      title,
      description,
      url,
      type: "website",
      ...(typeof openGraph === "object" && openGraph !== null ? openGraph : {}),
    },
    twitter: twitter ?? {
      card: "summary",
      title,
      description,
    },
  };
}
