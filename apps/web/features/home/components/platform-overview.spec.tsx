import { ContentStatus, Difficulty, ToolStatus } from "@devatlas/types";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { PlatformOverview } from "./platform-overview";

const mockGuides = [
  {
    id: "1",
    title: "Guide One",
    slug: "guide-one",
    description: "First guide",
    category: { id: "cat-1", slug: "frontend", name: "Frontend" },
    difficulty: Difficulty.BEGINNER,
    readingTime: 5,
    status: ContentStatus.PUBLISHED,
    tags: [],
    createdAt: "2024-01-01",
  },
  {
    id: "2",
    title: "Guide Two",
    slug: "guide-two",
    description: "Second guide",
    category: { id: "cat-2", slug: "backend", name: "Backend" },
    difficulty: Difficulty.INTERMEDIATE,
    readingTime: 10,
    status: ContentStatus.PUBLISHED,
    tags: [],
    createdAt: "2024-01-01",
  },
];

const mockTools = [
  {
    id: "1",
    name: "Tool One",
    slug: "tool-one",
    description: "First tool",
    category: { id: "cat-1", slug: "editors", name: "Editors" },
    website: null,
    github: null,
    categoryId: "cat-1",
    popularityScore: 0,
    status: ToolStatus.ACTIVE,
    tags: [],
    createdAt: "2024-01-01",
    updatedAt: "2024-01-01",
  },
];

describe("PlatformOverview", () => {
  it("renders hero heading", () => {
    render(
      <PlatformOverview
        guides={mockGuides}
        tools={mockTools}
        guideCount={5}
        toolCount={3}
        categoryCount={10}
        tagCount={40}
      />,
    );
    expect(screen.getByText("Navigate the Developer Ecosystem")).toBeInTheDocument();
  });

  it("renders guide count", () => {
    render(
      <PlatformOverview
        guides={mockGuides}
        tools={mockTools}
        guideCount={5}
        toolCount={3}
        categoryCount={10}
        tagCount={40}
      />,
    );
    expect(screen.getByText("5")).toBeInTheDocument();
  });

  it("renders tool count", () => {
    render(
      <PlatformOverview
        guides={mockGuides}
        tools={mockTools}
        guideCount={5}
        toolCount={3}
        categoryCount={10}
        tagCount={40}
      />,
    );
    const threes = screen.getAllByText("3");
    expect(threes.length).toBeGreaterThanOrEqual(1);
  });

  it("renders zero counts", () => {
    render(
      <PlatformOverview
        guides={[]}
        tools={[]}
        guideCount={0}
        toolCount={0}
        categoryCount={0}
        tagCount={0}
      />,
    );
    const zeros = screen.getAllByText("0");
    expect(zeros.length).toBeGreaterThanOrEqual(2);
  });

  it("renders featured guides", () => {
    render(
      <PlatformOverview
        guides={mockGuides}
        tools={mockTools}
        guideCount={5}
        toolCount={3}
        categoryCount={10}
        tagCount={40}
      />,
    );
    expect(screen.getByText("Guide One")).toBeInTheDocument();
    expect(screen.getByText("Guide Two")).toBeInTheDocument();
  });

  it("renders featured tools", () => {
    render(
      <PlatformOverview
        guides={mockGuides}
        tools={mockTools}
        guideCount={5}
        toolCount={3}
        categoryCount={10}
        tagCount={40}
      />,
    );
    expect(screen.getByText("Tool One")).toBeInTheDocument();
  });

  it("renders browse links", () => {
    render(
      <PlatformOverview
        guides={mockGuides}
        tools={mockTools}
        guideCount={5}
        toolCount={3}
        categoryCount={10}
        tagCount={40}
      />,
    );
    expect(screen.getByText("Browse Guides")).toBeInTheDocument();
    expect(screen.getByText("Explore Tools")).toBeInTheDocument();
    expect(screen.getByText("Search")).toBeInTheDocument();
  });
});
