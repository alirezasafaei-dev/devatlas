import type { RelatedContentItem } from "@devatlas/types";
import { RelationType } from "@devatlas/types";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { RelatedContentSection } from "./related-content-section";

const mockItems: RelatedContentItem[] = [
  {
    id: "1",
    slug: "related-guide",
    contentType: "guide",
    title: "Related Guide",
    description: "A related guide about something",
    category: { id: "1", slug: "web", name: "Web Development" },
    tags: [
      { id: "1", slug: "react", name: "React" },
      { id: "2", slug: "nextjs", name: "Next.js" },
      { id: "3", slug: "typescript", name: "TypeScript" },
      { id: "4", slug: "tailwind", name: "Tailwind" },
    ],
    relationType: RelationType.RELATES_TO,
    weight: 0.85,
    url: "/guides/related-guide",
  },
  {
    id: "2",
    slug: "related-tool",
    contentType: "tool",
    title: "Related Tool",
    description: "A related tool",
    category: { id: "2", slug: "tools", name: "Tools" },
    tags: [],
    relationType: RelationType.ALTERNATIVE,
    weight: null,
    url: "/tools/related-tool",
  },
];

describe("RelatedContentSection", () => {
  it("returns null when items is empty", () => {
    const { container } = render(<RelatedContentSection items={[]} />);
    expect(container.innerHTML).toBe("");
  });

  it("renders default title", () => {
    render(<RelatedContentSection items={mockItems} />);
    expect(screen.getByText("Related content")).toBeInTheDocument();
  });

  it("renders custom title", () => {
    render(<RelatedContentSection items={mockItems} title="Custom Title" />);
    expect(screen.getByText("Custom Title")).toBeInTheDocument();
  });

  it("renders item titles", () => {
    render(<RelatedContentSection items={mockItems} />);
    expect(screen.getByText("Related Guide")).toBeInTheDocument();
    expect(screen.getByText("Related Tool")).toBeInTheDocument();
  });

  it("renders item descriptions", () => {
    render(<RelatedContentSection items={mockItems} />);
    expect(
      screen.getByText("A related guide about something"),
    ).toBeInTheDocument();
    expect(screen.getByText("A related tool")).toBeInTheDocument();
  });

  it("renders links with correct hrefs", () => {
    render(<RelatedContentSection items={mockItems} />);
    const links = screen.getAllByRole("link");
    expect(links[0]).toHaveAttribute("href", "/guides/related-guide");
    expect(links[1]).toHaveAttribute("href", "/tools/related-tool");
  });

  it("renders content types", () => {
    render(<RelatedContentSection items={mockItems} />);
    expect(screen.getByText("guide")).toBeInTheDocument();
    expect(screen.getByText("tool")).toBeInTheDocument();
  });

  it("renders relation types formatted", () => {
    render(<RelatedContentSection items={mockItems} />);
    expect(screen.getByText("relates to")).toBeInTheDocument();
    expect(screen.getByText("alternative")).toBeInTheDocument();
  });

  it("renders weight when present", () => {
    render(<RelatedContentSection items={mockItems} />);
    expect(screen.getByText("Weight 0.85")).toBeInTheDocument();
  });

  it("does not render weight when null", () => {
    render(<RelatedContentSection items={mockItems} />);
    const weightElements = screen.queryAllByText(/Weight/);
    expect(weightElements).toHaveLength(1);
  });

  it("renders category names", () => {
    render(<RelatedContentSection items={mockItems} />);
    expect(screen.getByText("Web Development")).toBeInTheDocument();
    expect(screen.getByText("Tools")).toBeInTheDocument();
  });

  it("renders tags", () => {
    render(<RelatedContentSection items={mockItems} />);
    expect(screen.getByText("#React")).toBeInTheDocument();
    expect(screen.getByText("#Next.js")).toBeInTheDocument();
  });

  it("slices tags to max 3", () => {
    render(<RelatedContentSection items={mockItems} />);
    expect(screen.queryByText("#Tailwind")).not.toBeInTheDocument();
  });
});
