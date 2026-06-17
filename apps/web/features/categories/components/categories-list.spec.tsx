import type { CategoryListItem } from "@devatlas/types";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CategoriesList } from "./categories-list";

const mockCategories: CategoryListItem[] = [
  {
    id: "1",
    slug: "web",
    name: "Web Development",
    description: "Web dev topics",
    createdAt: "2026-01-01",
    updatedAt: "2026-01-01",
  },
  {
    id: "2",
    slug: "mobile",
    name: "Mobile Development",
    description: "Mobile dev topics",
    createdAt: "2026-01-02",
    updatedAt: "2026-01-02",
  },
];

describe("CategoriesList", () => {
  it("renders empty state when no categories", () => {
    render(<CategoriesList categories={[]} />);
    expect(screen.getByText("No categories found.")).toBeInTheDocument();
  });

  it("renders category cards when categories provided", () => {
    render(<CategoriesList categories={mockCategories} />);
    expect(screen.getByText("Web Development")).toBeInTheDocument();
    expect(screen.getByText("Mobile Development")).toBeInTheDocument();
  });

  it("does not render empty state when categories exist", () => {
    render(<CategoriesList categories={mockCategories} />);
    expect(screen.queryByText("No categories found.")).not.toBeInTheDocument();
  });
});
