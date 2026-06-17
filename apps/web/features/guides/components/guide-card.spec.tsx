import type { GuideListItem } from "@devatlas/types";
import { ContentStatus, Difficulty } from "@devatlas/types";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { GuideCard } from "./guide-card";

const mockGuide: GuideListItem = {
  id: "1",
  slug: "getting-started-nextjs",
  title: "Getting Started with Next.js",
  description: "A comprehensive guide to Next.js",
  difficulty: Difficulty.BEGINNER,
  readingTime: 10,
  status: ContentStatus.PUBLISHED,
  category: { id: "1", slug: "web", name: "Web Development" },
  tags: [{ id: "1", slug: "react", name: "React" }],
  createdAt: "2026-01-01",
};

describe("GuideCard", () => {
  it("renders guide title", () => {
    render(<GuideCard guide={mockGuide} />);
    expect(
      screen.getByText("Getting Started with Next.js"),
    ).toBeInTheDocument();
  });

  it("renders guide description", () => {
    render(<GuideCard guide={mockGuide} />);
    expect(
      screen.getByText("A comprehensive guide to Next.js"),
    ).toBeInTheDocument();
  });

  it("renders difficulty label", () => {
    render(<GuideCard guide={mockGuide} />);
    expect(screen.getByText("Beginner")).toBeInTheDocument();
  });

  it("renders reading time", () => {
    render(<GuideCard guide={mockGuide} />);
    expect(screen.getByText("10 min read")).toBeInTheDocument();
  });

  it("renders category name", () => {
    render(<GuideCard guide={mockGuide} />);
    expect(screen.getByText("Web Development")).toBeInTheDocument();
  });

  it("renders link to guide detail", () => {
    render(<GuideCard guide={mockGuide} />);
    const link = screen.getByRole("link");
    expect(link).toHaveAttribute("href", "/guides/getting-started-nextjs");
  });

  it("renders intermediate difficulty", () => {
    render(
      <GuideCard
        guide={{ ...mockGuide, difficulty: Difficulty.INTERMEDIATE }}
      />,
    );
    expect(screen.getByText("Intermediate")).toBeInTheDocument();
  });

  it("renders advanced difficulty", () => {
    render(
      <GuideCard guide={{ ...mockGuide, difficulty: Difficulty.ADVANCED }} />,
    );
    expect(screen.getByText("Advanced")).toBeInTheDocument();
  });
});
