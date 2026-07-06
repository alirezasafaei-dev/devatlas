import type { ToolDetail } from "@devatlas/types";
import { ToolStatus } from "@devatlas/types";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { ToolDetailContent } from "./tool-detail-content";

vi.mock("../../ai/components/ai-summary-loader", () => ({
  AiSummaryLoader: () => <div>AI Summary Loader</div>,
}));

const mockTool: ToolDetail = {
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
  category: {
    id: "1",
    slug: "styling",
    name: "Styling",
    description: null,
    createdAt: "",
    updatedAt: "",
  },
  tags: [
    { id: "1", slug: "css", name: "CSS", createdAt: "", updatedAt: "" },
    {
      id: "2",
      slug: "tailwind",
      name: "Tailwind",
      createdAt: "",
      updatedAt: "",
    },
  ],
};

describe("ToolDetailContent", () => {
  it("renders tool name in heading", () => {
    render(<ToolDetailContent tool={mockTool} />);
    const names = screen.getAllByText("Tailwind CSS");
    expect(names.length).toBeGreaterThanOrEqual(1);
  });

  it("renders tool description", () => {
    render(<ToolDetailContent tool={mockTool} />);
    expect(screen.getByText("Utility-first CSS framework")).toBeInTheDocument();
  });

  it("renders fallback description when empty", () => {
    render(<ToolDetailContent tool={{ ...mockTool, description: "" }} />);
    expect(
      screen.getByText("A curated developer tool in the DevAtlas catalog."),
    ).toBeInTheDocument();
  });

  it("renders category name", () => {
    render(<ToolDetailContent tool={mockTool} />);
    const stylingElements = screen.getAllByText("Styling");
    expect(stylingElements.length).toBeGreaterThanOrEqual(1);
  });

  it("renders status", () => {
    render(<ToolDetailContent tool={mockTool} />);
    expect(screen.getByText(ToolStatus.ACTIVE)).toBeInTheDocument();
  });

  it("renders popularity score", () => {
    render(<ToolDetailContent tool={mockTool} />);
    expect(screen.getByText("Score 95")).toBeInTheDocument();
  });

  it("renders website link", () => {
    render(<ToolDetailContent tool={mockTool} />);
    const link = screen.getByText("https://tailwindcss.com");
    expect(link).toHaveAttribute("href", "https://tailwindcss.com");
  });

  it("renders GitHub link", () => {
    render(<ToolDetailContent tool={mockTool} />);
    const link = screen.getByText(
      "https://github.com/tailwindlabs/tailwindcss",
    );
    expect(link).toHaveAttribute(
      "href",
      "https://github.com/tailwindlabs/tailwindcss",
    );
  });

  it('renders "Not provided" when website is null', () => {
    render(<ToolDetailContent tool={{ ...mockTool, website: null }} />);
    const notProvided = screen.getAllByText("Not provided");
    expect(notProvided.length).toBeGreaterThanOrEqual(1);
  });

  it("renders tags", () => {
    render(<ToolDetailContent tool={mockTool} />);
    expect(screen.getByText("CSS")).toBeInTheDocument();
    expect(screen.getByText("Tailwind")).toBeInTheDocument();
  });

  it('renders "No tags assigned" when tags is empty', () => {
    render(<ToolDetailContent tool={{ ...mockTool, tags: [] }} />);
    expect(screen.getByText("No tags assigned.")).toBeInTheDocument();
  });

  it("renders lazy AI summary loader", () => {
    render(<ToolDetailContent tool={mockTool} />);
    expect(screen.getByText("AI Summary Loader")).toBeInTheDocument();
  });
});
