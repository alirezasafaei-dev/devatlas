"use client";

import type { AiContentType, AiSummary } from "@devatlas/types";
import { useEffect, useState } from "react";

import { aiClient } from "../../../lib/api-client";

import { AiSummaryCard } from "./ai-summary-card";

interface AiSummaryLoaderProps {
  contentType: AiContentType;
  slug: string;
}

export function AiSummaryLoader({
  contentType,
  slug,
}: AiSummaryLoaderProps): React.JSX.Element | null {
  const [summary, setSummary] = useState<AiSummary | null>(null);

  useEffect(() => {
    let cancelled = false;

    aiClient
      .getSummary({ contentType, slug })
      .then((response) => {
        if (!cancelled) {
          setSummary(response.data);
        }
      })
      .catch(() => {
        // AI summary is optional; page renders without it on failure.
      });

    return () => {
      cancelled = true;
    };
  }, [contentType, slug]);

  if (!summary) {
    return null;
  }

  return <AiSummaryCard summary={summary} />;
}
