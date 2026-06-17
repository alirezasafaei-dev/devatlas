import type { PaginationMeta } from "@devatlas/types";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Pagination } from "./pagination";

const page1Meta: PaginationMeta = {
  page: 1,
  limit: 12,
  total: 30,
  totalPages: 3,
  hasNextPage: true,
  hasPrevPage: false,
};

const page2Meta: PaginationMeta = {
  page: 2,
  limit: 12,
  total: 30,
  totalPages: 3,
  hasNextPage: true,
  hasPrevPage: true,
};

const lastPageMeta: PaginationMeta = {
  page: 3,
  limit: 12,
  total: 30,
  totalPages: 3,
  hasNextPage: false,
  hasPrevPage: true,
};

const singlePageMeta: PaginationMeta = {
  page: 1,
  limit: 12,
  total: 5,
  totalPages: 1,
  hasNextPage: false,
  hasPrevPage: false,
};

describe("Pagination", () => {
  it("returns null for single page", () => {
    const { container } = render(
      <Pagination
        meta={singlePageMeta}
        basePath="/guides"
        currentParams={{}}
      />,
    );
    expect(container.innerHTML).toBe("");
  });

  it("renders page info", () => {
    render(
      <Pagination meta={page1Meta} basePath="/guides" currentParams={{}} />,
    );
    expect(screen.getByText("Page 1 of 3")).toBeInTheDocument();
  });

  it("renders Next link on first page", () => {
    render(
      <Pagination meta={page1Meta} basePath="/guides" currentParams={{}} />,
    );
    expect(screen.getByText("Next")).toHaveAttribute("href", "/guides?page=2");
  });

  it("does not render Previous on first page", () => {
    render(
      <Pagination meta={page1Meta} basePath="/guides" currentParams={{}} />,
    );
    expect(screen.queryByText("Previous")).not.toBeInTheDocument();
  });

  it("renders both Previous and Next on middle page", () => {
    render(
      <Pagination meta={page2Meta} basePath="/guides" currentParams={{}} />,
    );
    expect(screen.getByText("Previous")).toHaveAttribute(
      "href",
      "/guides?page=1",
    );
    expect(screen.getByText("Next")).toHaveAttribute("href", "/guides?page=3");
  });

  it("renders Previous on last page without Next", () => {
    render(
      <Pagination meta={lastPageMeta} basePath="/guides" currentParams={{}} />,
    );
    expect(screen.getByText("Previous")).toHaveAttribute(
      "href",
      "/guides?page=2",
    );
    expect(screen.queryByText("Next")).not.toBeInTheDocument();
  });

  it("preserves current params in page URLs", () => {
    render(
      <Pagination
        meta={page1Meta}
        basePath="/guides"
        currentParams={{ categorySlug: "web", difficulty: "beginner" }}
      />,
    );
    const nextLink = screen.getByText("Next");
    const href = nextLink.getAttribute("href") ?? "";
    expect(href).toContain("categorySlug=web");
    expect(href).toContain("difficulty=beginner");
    expect(href).toContain("page=2");
  });
});
