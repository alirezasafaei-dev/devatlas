import type { CategoryListItem } from "@devatlas/types";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CategoryCard } from "./category-card";

const mockCategory: CategoryListItem = {
  id: "1",
  slug: "web",
  name: "Web Development",
  description: "Everything about web development",
  createdAt: "2026-01-01",
  updatedAt: "2026-01-01",
};

describe("CategoryCard", () => {
  it("renders category name", () => {
    render(<CategoryCard category={mockCategory} />);
    expect(screen.getByText("Web Development")).toBeInTheDocument();
  });

  it("renders category description", () => {
    render(<CategoryCard category={mockCategory} />);
    expect(
      screen.getByText("Everything about web development"),
    ).toBeInTheDocument();
  });

  it("renders fallback description when description is null", () => {
    render(<CategoryCard category={{ ...mockCategory, description: null }} />);
    expect(
      screen.getByText("A DevAtlas content category."),
    ).toBeInTheDocument();
  });

  it("renders fallback description when description is empty", () => {
    render(<CategoryCard category={{ ...mockCategory, description: "" }} />);
    expect(
      screen.getByText("A DevAtlas content category."),
    ).toBeInTheDocument();
  });
});
