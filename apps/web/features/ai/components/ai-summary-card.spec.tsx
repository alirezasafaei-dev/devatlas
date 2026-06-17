import type { AiSummary } from "@devatlas/types";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { AiSummaryCard } from "./ai-summary-card";

const mockSummary: AiSummary = {
  id: "1",
  contentType: "guide",
  contentId: "guide-1",
  slug: "getting-started-nextjs",
  title: "Getting Started with Next.js",
  summary:
    "This guide covers the fundamentals of Next.js including routing, data fetching, and deployment.",
  model: "deterministic-local-v1",
  createdAt: "2026-01-01",
};

describe("AiSummaryCard", () => {
  it("renders AI Summary label", () => {
    render(<AiSummaryCard summary={mockSummary} />);
    expect(screen.getByText("AI Summary")).toBeInTheDocument();
  });

  it("renders title with content title", () => {
    render(<AiSummaryCard summary={mockSummary} />);
    expect(screen.getByText(/Quick context for/)).toBeInTheDocument();
    expect(
      screen.getByText(/Getting Started with Next.js/),
    ).toBeInTheDocument();
  });

  it("renders model name", () => {
    render(<AiSummaryCard summary={mockSummary} />);
    expect(screen.getByText("deterministic-local-v1")).toBeInTheDocument();
  });

  it("renders summary text", () => {
    render(<AiSummaryCard summary={mockSummary} />);
    expect(
      screen.getByText(/This guide covers the fundamentals/),
    ).toBeInTheDocument();
  });
});
