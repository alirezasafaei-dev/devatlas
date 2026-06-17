import type { ToolListItem } from "@devatlas/types";
import { ToolStatus } from "@devatlas/types";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ToolCard } from "./tool-card";

const mockTool: ToolListItem = {
  id: "1",
  slug: "tailwindcss",
  name: "Tailwind CSS",
  description: "Utility-first CSS framework",
  website: "https://tailwindcss.com",
  github: "https://github.com/tailwindlabs/tailwindcss",
  categoryId: "1",
  popularityScore: 95,
  status: ToolStatus.ACTIVE,
  createdAt: "2026-01-01",
  updatedAt: "2026-01-01",
  category: { id: "1", slug: "styling", name: "Styling" },
  tags: [{ id: "1", slug: "css", name: "CSS" }],
};

describe("ToolCard", () => {
  it("renders tool name", () => {
    render(<ToolCard tool={mockTool} />);
    expect(screen.getByText("Tailwind CSS")).toBeInTheDocument();
  });

  it("renders tool description", () => {
    render(<ToolCard tool={mockTool} />);
    expect(screen.getByText("Utility-first CSS framework")).toBeInTheDocument();
  });

  it("renders fallback description when description is empty", () => {
    render(<ToolCard tool={{ ...mockTool, description: "" }} />);
    expect(
      screen.getByText("No description available yet."),
    ).toBeInTheDocument();
  });

  it("renders category name", () => {
    render(<ToolCard tool={mockTool} />);
    expect(screen.getByText("Styling")).toBeInTheDocument();
  });

  it("renders tool status", () => {
    render(<ToolCard tool={mockTool} />);
    expect(screen.getByText(ToolStatus.ACTIVE)).toBeInTheDocument();
  });

  it("renders popularity score", () => {
    render(<ToolCard tool={mockTool} />);
    expect(screen.getByText("Score 95")).toBeInTheDocument();
  });

  it("renders link to tool detail", () => {
    render(<ToolCard tool={mockTool} />);
    const link = screen.getByRole("link");
    expect(link).toHaveAttribute("href", "/tools/tailwindcss");
  });
});
