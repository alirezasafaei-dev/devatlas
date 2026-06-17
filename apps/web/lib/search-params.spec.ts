import { describe, expect, it } from "vitest";

import { buildSearchUrl, toSearchParams } from "./search-params";

describe("toSearchParams", () => {
  it("converts valid params to URLSearchParams", () => {
    const result = toSearchParams({ page: "1", limit: 10 });
    expect(result.get("page")).toBe("1");
    expect(result.get("limit")).toBe("10");
  });

  it("skips undefined values", () => {
    const result = toSearchParams({ page: "1", search: undefined });
    expect(result.has("search")).toBe(false);
    expect(result.get("page")).toBe("1");
  });

  it("skips null values", () => {
    const result = toSearchParams({ q: null, page: "2" });
    expect(result.has("q")).toBe(false);
    expect(result.get("page")).toBe("2");
  });

  it("converts number values to strings", () => {
    const result = toSearchParams({ limit: 25 });
    expect(result.get("limit")).toBe("25");
  });

  it("returns empty URLSearchParams for empty input", () => {
    const result = toSearchParams({});
    expect(result.toString()).toBe("");
  });

  it("preserves empty string values", () => {
    const result = toSearchParams({ search: "" });
    expect(result.has("search")).toBe(true);
    expect(result.get("search")).toBe("");
  });
});

describe("buildSearchUrl", () => {
  it("returns basePath when no params provided", () => {
    expect(buildSearchUrl("/guides", {})).toBe("/guides");
  });

  it("appends query string to basePath", () => {
    expect(buildSearchUrl("/guides", { page: "1" })).toBe("/guides?page=1");
  });

  it("appends multiple params", () => {
    const result = buildSearchUrl("/guides", { page: "2", limit: "10" });
    expect(result).toContain("/guides?");
    expect(result).toContain("page=2");
    expect(result).toContain("limit=10");
  });

  it("skips undefined and null values", () => {
    const result = buildSearchUrl("/guides", {
      page: "1",
      search: undefined,
      tag: null,
    });
    expect(result).toBe("/guides?page=1");
    expect(result).not.toContain("search");
    expect(result).not.toContain("tag");
  });

  it("handles numeric values", () => {
    const result = buildSearchUrl("/tools", { limit: 25 });
    expect(result).toBe("/tools?limit=25");
  });

  it("returns basePath with ? when only empty string values exist", () => {
    const result = buildSearchUrl("/search", { q: "" });
    expect(result).toBe("/search?q=");
  });
});
