import type { SearchResultItem } from "@devatlas/types";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { SearchResults } from "./search-results";

const mockResults: SearchResultItem[] = [
  {
    id: "1",
    contentType: "guide",
    title: "Getting Started with Next.js",
    description: "A beginner guide to Next.js",
    category: "Web Development",
    url: "/guides/getting-started-nextjs",
    tags: ["react", "nextjs"],
    score: 0.95,
  },
  {
    id: "2",
    contentType: "tool",
    title: "Tailwind CSS",
    description: "Utility-first CSS framework",
    category: "Styling",
    url: "/tools/tailwindcss",
    tags: ["css", "styling"],
    score: 0.85,
  },
];

describe("SearchResults", () => {
  it("renders empty state when no results", () => {
    render(<SearchResults query="nonexistent" results={[]} />);
    expect(screen.getByText(/No results found for/)).toBeInTheDocument();
    expect(screen.getByText(/nonexistent/)).toBeInTheDocument();
  });

  it("renders results when provided", () => {
    render(<SearchResults query="nextjs" results={mockResults} />);
    expect(
      screen.getByText("Getting Started with Next.js"),
    ).toBeInTheDocument();
    expect(screen.getByText("Tailwind CSS")).toBeInTheDocument();
  });

  it("renders result descriptions", () => {
    render(<SearchResults query="test" results={mockResults} />);
    expect(screen.getByText("A beginner guide to Next.js")).toBeInTheDocument();
    expect(screen.getByText("Utility-first CSS framework")).toBeInTheDocument();
  });

  it("renders result links with correct hrefs", () => {
    render(<SearchResults query="test" results={mockResults} />);
    const links = screen.getAllByRole("link");
    expect(links[0]).toHaveAttribute("href", "/guides/getting-started-nextjs");
    expect(links[1]).toHaveAttribute("href", "/tools/tailwindcss");
  });

  it("renders content types", () => {
    render(<SearchResults query="test" results={mockResults} />);
    expect(screen.getByText("guide")).toBeInTheDocument();
    expect(screen.getByText("tool")).toBeInTheDocument();
  });

  it("renders categories", () => {
    render(<SearchResults query="test" results={mockResults} />);
    expect(screen.getByText("Web Development")).toBeInTheDocument();
    expect(screen.getByText("Styling")).toBeInTheDocument();
  });

  it("renders tags", () => {
    render(<SearchResults query="test" results={mockResults} />);
    expect(screen.getByText("react")).toBeInTheDocument();
    expect(screen.getByText("nextjs")).toBeInTheDocument();
    expect(screen.getByText("css")).toBeInTheDocument();
    expect(screen.getByText("styling")).toBeInTheDocument();
  });

  it("renders single result", () => {
    render(<SearchResults query="test" results={[mockResults[0]!]} />);
    expect(
      screen.getByText("Getting Started with Next.js"),
    ).toBeInTheDocument();
    expect(screen.queryByText("Tailwind CSS")).not.toBeInTheDocument();
  });
});
