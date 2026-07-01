import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { PlatformOverview } from "./platform-overview";

const mockGuides = [
  { title: "Guide One", slug: "guide-one", description: "First guide", category: "frontend", difficulty: "beginner", readingTime: 5 },
  { title: "Guide Two", slug: "guide-two", description: "Second guide", category: "backend", difficulty: "intermediate", readingTime: 10 },
];

const mockTools = [
  { name: "Tool One", slug: "tool-one", description: "First tool", category: "editors" },
];

describe("PlatformOverview", () => {
  it("renders hero heading", () => {
    render(<PlatformOverview guides={mockGuides} tools={mockTools} guideCount={5} toolCount={3} />);
    expect(screen.getByText("Navigate the Developer Ecosystem")).toBeInTheDocument();
  });

  it("renders guide count", () => {
    render(<PlatformOverview guides={mockGuides} tools={mockTools} guideCount={5} toolCount={3} />);
    expect(screen.getByText("5")).toBeInTheDocument();
  });

  it("renders tool count", () => {
    render(<PlatformOverview guides={mockGuides} tools={mockTools} guideCount={5} toolCount={3} />);
    const threes = screen.getAllByText("3");
    expect(threes.length).toBeGreaterThanOrEqual(1);
  });

  it("renders zero counts", () => {
    render(<PlatformOverview guides={[]} tools={[]} guideCount={0} toolCount={0} />);
    const zeros = screen.getAllByText("0");
    expect(zeros.length).toBeGreaterThanOrEqual(2);
  });

  it("renders featured guides", () => {
    render(<PlatformOverview guides={mockGuides} tools={mockTools} guideCount={5} toolCount={3} />);
    expect(screen.getByText("Guide One")).toBeInTheDocument();
    expect(screen.getByText("Guide Two")).toBeInTheDocument();
  });

  it("renders featured tools", () => {
    render(<PlatformOverview guides={mockGuides} tools={mockTools} guideCount={5} toolCount={3} />);
    expect(screen.getByText("Tool One")).toBeInTheDocument();
  });

  it("renders browse links", () => {
    render(<PlatformOverview guides={mockGuides} tools={mockTools} guideCount={5} toolCount={3} />);
    expect(screen.getByText("Browse Guides")).toBeInTheDocument();
    expect(screen.getByText("Explore Tools")).toBeInTheDocument();
    expect(screen.getByText("Search")).toBeInTheDocument();
  });
});
