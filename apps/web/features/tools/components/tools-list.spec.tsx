import type { ToolListItem } from "@devatlas/types";
import { ToolStatus } from "@devatlas/types";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ToolsList } from "./tools-list";

const mockTools: ToolListItem[] = [
  {
    id: "1",
    slug: "tool-1",
    name: "Tool One",
    description: "First tool",
    website: null,
    github: null,
    categoryId: "1",
    popularityScore: 80,
    status: ToolStatus.ACTIVE,
    createdAt: "2026-01-01",
    updatedAt: "2026-01-01",
    category: { id: "1", slug: "dev", name: "Dev Tools" },
    tags: [],
  },
  {
    id: "2",
    slug: "tool-2",
    name: "Tool Two",
    description: "Second tool",
    website: null,
    github: null,
    categoryId: "1",
    popularityScore: 70,
    status: ToolStatus.ACTIVE,
    createdAt: "2026-01-02",
    updatedAt: "2026-01-02",
    category: { id: "1", slug: "dev", name: "Dev Tools" },
    tags: [],
  },
];

describe("ToolsList", () => {
  it("renders empty state when no tools", () => {
    render(<ToolsList tools={[]} />);
    expect(screen.getByText("No tools found.")).toBeInTheDocument();
  });

  it("renders tool cards when tools provided", () => {
    render(<ToolsList tools={mockTools} />);
    expect(screen.getByText("Tool One")).toBeInTheDocument();
    expect(screen.getByText("Tool Two")).toBeInTheDocument();
  });

  it("does not render empty state when tools exist", () => {
    render(<ToolsList tools={mockTools} />);
    expect(screen.queryByText("No tools found.")).not.toBeInTheDocument();
  });

  it("renders correct number of tool cards", () => {
    render(<ToolsList tools={mockTools} />);
    const links = screen.getAllByRole("link");
    expect(links).toHaveLength(2);
  });
});
