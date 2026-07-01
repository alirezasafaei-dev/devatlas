import type { GuideDetail } from "@devatlas/types";
import { ContentStatus, Difficulty } from "@devatlas/types";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { GuideDetailContent } from "./guide-detail-content";

const mockGuide: GuideDetail = {
  id: "1",
  slug: "getting-started-nextjs",
  title: "Getting Started with Next.js",
  description: "A comprehensive guide to Next.js",
  content: "<p>Guide content here</p>",
  difficulty: Difficulty.BEGINNER,
  readingTime: 10,
  categoryId: "1",
  status: ContentStatus.PUBLISHED,
  category: {
    id: "1",
    slug: "web",
    name: "Web Development",
    description: null,
    createdAt: "",
    updatedAt: "",
  },
  tags: [
    { id: "1", slug: "react", name: "React", createdAt: "", updatedAt: "" },
  ],
  createdAt: "2026-01-01",
  updatedAt: "2026-01-01",
};

describe("GuideDetailContent", () => {
  it("renders guide title in heading", () => {
    render(<GuideDetailContent guide={mockGuide} />);
    const headings = screen.getAllByText("Getting Started with Next.js");
    expect(headings.length).toBeGreaterThanOrEqual(1);
  });

  it("renders guide description", () => {
    render(<GuideDetailContent guide={mockGuide} />);
    expect(
      screen.getByText("A comprehensive guide to Next.js"),
    ).toBeInTheDocument();
  });

  it("renders category name", () => {
    render(<GuideDetailContent guide={mockGuide} />);
    expect(screen.getByText("Web Development")).toBeInTheDocument();
  });

  it("renders difficulty label", () => {
    render(<GuideDetailContent guide={mockGuide} />);
    expect(screen.getByText("Beginner")).toBeInTheDocument();
  });

  it("renders reading time", () => {
    render(<GuideDetailContent guide={mockGuide} />);
    expect(screen.getByText("10 min read")).toBeInTheDocument();
  });

  it("renders guide content", () => {
    render(<GuideDetailContent guide={mockGuide} />);
    expect(screen.getByText("Guide content here")).toBeInTheDocument();
  });

  it("renders AI summary when provided", () => {
    render(
      <GuideDetailContent
        guide={mockGuide}
        summary={{
          id: "1",
          contentType: "guide",
          contentId: "1",
          slug: "getting-started-nextjs",
          title: "Getting Started with Next.js",
          summary: "AI generated summary",
          model: "deterministic-local-v1",
          createdAt: "2026-01-01",
        }}
      />,
    );
    expect(screen.getByText("AI Summary")).toBeInTheDocument();
    expect(screen.getByText(/AI generated summary/)).toBeInTheDocument();
  });

  it("does not render AI summary when not provided", () => {
    render(<GuideDetailContent guide={mockGuide} />);
    expect(screen.queryByText("AI Summary")).not.toBeInTheDocument();
  });

  it("renders related content section", () => {
    render(<GuideDetailContent guide={mockGuide} related={[]} />);
    expect(
      screen.queryByText("Continue with related content"),
    ).not.toBeInTheDocument();
  });
});
