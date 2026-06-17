import type { CategoryListItem, TagListItem } from "@devatlas/types";
import { describe, expect, it, vi } from "vitest";

import {
  buildTaxonomyFilterGroups,
  getNumberSearchParam,
  getSingleSearchParam,
  parseCategoryListParams,
  parseGuideListParams,
  parseToolListParams,
} from "./list-page";

vi.mock("../features/categories/api/get-categories", () => ({
  getCategories: vi.fn(),
}));

vi.mock("../features/tags/api/get-tags", () => ({
  getTags: vi.fn(),
}));

describe("getSingleSearchParam", () => {
  it("returns string value when key exists", () => {
    expect(getSingleSearchParam({ page: "3" }, "page")).toBe("3");
  });

  it("returns undefined for missing key", () => {
    expect(getSingleSearchParam({}, "page")).toBeUndefined();
  });

  it("returns undefined for array value", () => {
    expect(getSingleSearchParam({ page: ["1", "2"] }, "page")).toBeUndefined();
  });

  it("returns undefined for undefined value", () => {
    expect(getSingleSearchParam({ page: undefined }, "page")).toBeUndefined();
  });
});

describe("getNumberSearchParam", () => {
  it("returns parsed number for valid string", () => {
    expect(getNumberSearchParam({ page: "5" }, "page", 1)).toBe(5);
  });

  it("returns fallback for missing key", () => {
    expect(getNumberSearchParam({}, "page", 1)).toBe(1);
  });

  it("returns fallback for non-numeric string", () => {
    expect(getNumberSearchParam({ page: "abc" }, "page", 10)).toBeNaN();
  });

  it("returns fallback for empty string", () => {
    expect(getNumberSearchParam({ page: "" }, "page", 7)).toBe(7);
  });
});

describe("buildTaxonomyFilterGroups", () => {
  const categories: CategoryListItem[] = [
    {
      id: "1",
      slug: "web",
      name: "Web Dev",
      description: null,
      createdAt: "",
      updatedAt: "",
    },
    {
      id: "2",
      slug: "mobile",
      name: "Mobile",
      description: null,
      createdAt: "",
      updatedAt: "",
    },
  ];
  const tags: TagListItem[] = [
    { id: "1", slug: "react", name: "React", createdAt: "", updatedAt: "" },
  ];

  it("returns two groups for categories and tags", () => {
    const groups = buildTaxonomyFilterGroups(categories, tags);
    expect(groups).toHaveLength(2);
    expect(groups[0]!.key).toBe("categorySlug");
    expect(groups[1]!.key).toBe("tagSlug");
  });

  it("maps category names and slugs to options", () => {
    const groups = buildTaxonomyFilterGroups(categories, tags);
    expect(groups[0]!.options).toEqual([
      { label: "Web Dev", value: "web" },
      { label: "Mobile", value: "mobile" },
    ]);
  });

  it("maps tag names and slugs to options", () => {
    const groups = buildTaxonomyFilterGroups(categories, tags);
    expect(groups[1]!.options).toEqual([{ label: "React", value: "react" }]);
  });

  it("handles empty arrays", () => {
    const groups = buildTaxonomyFilterGroups([], []);
    expect(groups).toHaveLength(2);
    expect(groups[0]!.options).toEqual([]);
    expect(groups[1]!.options).toEqual([]);
  });
});

describe("parseGuideListParams", () => {
  it("returns defaults for empty params", () => {
    const result = parseGuideListParams({});
    expect(result).toEqual({
      page: 1,
      limit: 12,
      categorySlug: undefined,
      tagSlug: undefined,
      difficulty: undefined,
      search: undefined,
      sortBy: "createdAt",
      sortOrder: "desc",
    });
  });

  it("parses page and limit from string values", () => {
    const result = parseGuideListParams({ page: "3", limit: "20" });
    expect(result.page).toBe(3);
    expect(result.limit).toBe(20);
  });

  it("parses category and tag slugs", () => {
    const result = parseGuideListParams({
      categorySlug: "web",
      tagSlug: "react",
    });
    expect(result.categorySlug).toBe("web");
    expect(result.tagSlug).toBe("react");
  });

  it("parses difficulty and search", () => {
    const result = parseGuideListParams({
      difficulty: "advanced",
      search: "nextjs",
    });
    expect(result.difficulty).toBe("advanced");
    expect(result.search).toBe("nextjs");
  });

  it("parses sortBy and sortOrder", () => {
    const result = parseGuideListParams({ sortBy: "title", sortOrder: "asc" });
    expect(result.sortBy).toBe("title");
    expect(result.sortOrder).toBe("asc");
  });
});

describe("parseToolListParams", () => {
  it("returns defaults for empty params", () => {
    const result = parseToolListParams({});
    expect(result).toEqual({
      page: 1,
      limit: 12,
      categorySlug: undefined,
      tagSlug: undefined,
      tier: undefined,
      price: undefined,
    });
  });

  it("parses tier and price", () => {
    const result = parseToolListParams({ tier: "FREE", price: "PAID" });
    expect(result.tier).toBe("FREE");
    expect(result.price).toBe("PAID");
  });

  it("parses category and tag slugs", () => {
    const result = parseToolListParams({
      categorySlug: "devops",
      tagSlug: "docker",
    });
    expect(result.categorySlug).toBe("devops");
    expect(result.tagSlug).toBe("docker");
  });
});

describe("parseCategoryListParams", () => {
  it("returns defaults for empty params", () => {
    const result = parseCategoryListParams({});
    expect(result).toEqual({ page: 1, limit: 12 });
  });

  it("parses page and limit", () => {
    const result = parseCategoryListParams({ page: "5", limit: "30" });
    expect(result).toEqual({ page: 5, limit: 30 });
  });
});
