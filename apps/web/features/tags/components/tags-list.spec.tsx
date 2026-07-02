import type { TagListItem } from "@devatlas/types";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { TagsList } from "./tags-list";

const mockTags: TagListItem[] = [
  {
    id: "1",
    slug: "react",
    name: "React",
    createdAt: "2026-01-01T00:00:00Z",
    updatedAt: "2026-01-01T00:00:00Z",
  },
  {
    id: "2",
    slug: "typescript",
    name: "TypeScript",
    createdAt: "2026-01-01T00:00:00Z",
    updatedAt: "2026-01-01T00:00:00Z",
  },
  {
    id: "3",
    slug: "nextjs",
    name: "Next.js",
    createdAt: "2026-01-01T00:00:00Z",
    updatedAt: "2026-01-01T00:00:00Z",
  },
];

describe("TagsList", () => {
  it("renders empty state message when no tags", () => {
    render(<TagsList tags={[]} />);
    expect(screen.getByText("No tags found")).toBeInTheDocument();
  });

  it("renders correct number of tag links", () => {
    render(<TagsList tags={mockTags} />);
    const links = screen.getAllByRole("link");
    expect(links).toHaveLength(3);
  });

  it("each tag has correct href", () => {
    render(<TagsList tags={mockTags} />);
    expect(screen.getByText("React")).toHaveAttribute("href", "/tags/react");
    expect(screen.getByText("TypeScript")).toHaveAttribute(
      "href",
      "/tags/typescript",
    );
    expect(screen.getByText("Next.js")).toHaveAttribute("href", "/tags/nextjs");
  });

  it("each tag displays the tag name", () => {
    render(<TagsList tags={mockTags} />);
    expect(screen.getByText("React")).toBeInTheDocument();
    expect(screen.getByText("TypeScript")).toBeInTheDocument();
    expect(screen.getByText("Next.js")).toBeInTheDocument();
  });

  it("tags have correct CSS classes for styling", () => {
    render(<TagsList tags={mockTags} />);
    const link = screen.getByText("React");
    expect(link.className).toContain("rounded-full");
    expect(link.className).toContain("px-4");
    expect(link.className).toContain("py-2");
    expect(link.className).toContain("text-sm");
  });
});
