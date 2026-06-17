import type { GuideListItem } from "@devatlas/types";
import { ContentStatus, Difficulty } from "@devatlas/types";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { GuidesList } from "./guides-list";

const mockGuides: GuideListItem[] = [
  {
    id: "1",
    slug: "guide-1",
    title: "Guide One",
    description: "First guide",
    difficulty: Difficulty.BEGINNER,
    readingTime: 5,
    status: ContentStatus.PUBLISHED,
    category: { id: "1", slug: "web", name: "Web" },
    tags: [],
    createdAt: "2026-01-01",
  },
  {
    id: "2",
    slug: "guide-2",
    title: "Guide Two",
    description: "Second guide",
    difficulty: Difficulty.ADVANCED,
    readingTime: 15,
    status: ContentStatus.PUBLISHED,
    category: { id: "2", slug: "mobile", name: "Mobile" },
    tags: [],
    createdAt: "2026-01-02",
  },
];

describe("GuidesList", () => {
  it("renders empty state when no guides", () => {
    render(<GuidesList guides={[]} />);
    expect(screen.getByText("No guides found.")).toBeInTheDocument();
  });

  it("renders guide cards when guides provided", () => {
    render(<GuidesList guides={mockGuides} />);
    expect(screen.getByText("Guide One")).toBeInTheDocument();
    expect(screen.getByText("Guide Two")).toBeInTheDocument();
  });

  it("does not render empty state when guides exist", () => {
    render(<GuidesList guides={mockGuides} />);
    expect(screen.queryByText("No guides found.")).not.toBeInTheDocument();
  });

  it("renders correct number of guide cards", () => {
    render(<GuidesList guides={mockGuides} />);
    const links = screen.getAllByRole("link");
    expect(links).toHaveLength(2);
  });
});
