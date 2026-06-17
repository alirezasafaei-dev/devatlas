import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ListFilters } from "./list-filters";

const mockGroups = [
  {
    key: "categorySlug",
    label: "Category",
    options: [
      { label: "Web Dev", value: "web" },
      { label: "Mobile", value: "mobile" },
    ],
  },
  {
    key: "tagSlug",
    label: "Tag",
    options: [
      { label: "React", value: "react" },
      { label: "Vue", value: "vue" },
    ],
  },
];

describe("ListFilters", () => {
  it("renders group labels", () => {
    render(
      <ListFilters basePath="/guides" groups={mockGroups} currentParams={{}} />,
    );
    expect(screen.getByText("Category")).toBeInTheDocument();
    expect(screen.getByText("Tag")).toBeInTheDocument();
  });

  it("renders filter options as links", () => {
    render(
      <ListFilters basePath="/guides" groups={mockGroups} currentParams={{}} />,
    );
    expect(screen.getByText("Web Dev")).toHaveAttribute(
      "href",
      "/guides?page=1&categorySlug=web",
    );
    expect(screen.getByText("Mobile")).toHaveAttribute(
      "href",
      "/guides?page=1&categorySlug=mobile",
    );
    expect(screen.getByText("React")).toHaveAttribute(
      "href",
      "/guides?page=1&tagSlug=react",
    );
    expect(screen.getByText("Vue")).toHaveAttribute(
      "href",
      "/guides?page=1&tagSlug=vue",
    );
  });

  it("shows Clear link when a filter is active", () => {
    render(
      <ListFilters
        basePath="/guides"
        groups={mockGroups}
        currentParams={{ categorySlug: "web" }}
      />,
    );
    expect(screen.getByText("Clear")).toHaveAttribute("href", "/guides?page=1");
  });

  it("does not show Clear link when no filter is active", () => {
    render(
      <ListFilters basePath="/guides" groups={mockGroups} currentParams={{}} />,
    );
    expect(screen.queryByText("Clear")).not.toBeInTheDocument();
  });

  it("preserves other params in filter links", () => {
    render(
      <ListFilters
        basePath="/guides"
        groups={mockGroups}
        currentParams={{ page: 2, difficulty: "beginner" }}
      />,
    );
    const webLink = screen.getByText("Web Dev");
    const href = webLink.getAttribute("href") ?? "";
    expect(href).toContain("page=1");
    expect(href).toContain("difficulty=beginner");
    expect(href).toContain("categorySlug=web");
  });

  it("renders empty groups", () => {
    render(<ListFilters basePath="/guides" groups={[]} currentParams={{}} />);
    expect(screen.queryByText("Category")).not.toBeInTheDocument();
  });
});
