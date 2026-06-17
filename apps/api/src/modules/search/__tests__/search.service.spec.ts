import { beforeEach, describe, expect, it, vi } from "vitest";

import type { SearchRepository } from "../search.repository";
import { SearchService } from "../search.service";

const mockRepository = (): Record<
  keyof SearchRepository,
  ReturnType<typeof vi.fn>
> => ({
  search: vi.fn(),
  logQuery: vi.fn(),
  replaceIndexWithGuides: vi.fn(),
  replaceIndexWithTools: vi.fn(),
});

describe("SearchService", () => {
  let service: SearchService;
  let repository: ReturnType<typeof mockRepository>;

  beforeEach(() => {
    repository = mockRepository();
    service = new SearchService(repository as unknown as SearchRepository);
  });

  it("returns mapped results and logs the query", async () => {
    repository.search.mockResolvedValue([
      {
        id: "guide-1",
        contentType: "guide",
        title: "React Search Patterns",
        description: "Search UX guide",
        category: "frontend",
        url: "/guides/react-search-patterns",
        tags: ["react"],
        score: 0.82,
      },
    ]);
    repository.logQuery.mockResolvedValue(undefined);

    await expect(
      service.search({ query: "  React search  ", limit: 5 }),
    ).resolves.toStrictEqual({
      query: "React search",
      total: 1,
      results: [
        {
          id: "guide-1",
          contentType: "guide",
          title: "React Search Patterns",
          description: "Search UX guide",
          category: "frontend",
          url: "/guides/react-search-patterns",
          tags: ["react"],
          score: 0.82,
        },
      ],
    });

    expect(repository.search).toHaveBeenCalledWith("React search", 5);
    expect(repository.logQuery).toHaveBeenCalledWith("React search", 1);
  });

  it("returns empty results for an already-trimmed empty query without logging it", async () => {
    await expect(
      service.search({ query: "", limit: 5 }),
    ).resolves.toStrictEqual({
      query: "",
      total: 0,
      results: [],
    });

    expect(repository.search).toHaveBeenCalledTimes(0);
    expect(repository.logQuery).toHaveBeenCalledTimes(0);
  });

  it("returns empty results for whitespace-only query without calling repository", async () => {
    await expect(
      service.search({ query: "   \t\n  ", limit: 10 }),
    ).resolves.toStrictEqual({
      query: "",
      total: 0,
      results: [],
    });

    expect(repository.search).not.toHaveBeenCalled();
    expect(repository.logQuery).not.toHaveBeenCalled();
  });

  it("propagates repository search errors", async () => {
    repository.search.mockRejectedValue(
      new Error("database connection failed"),
    );

    await expect(service.search({ query: "react", limit: 5 })).rejects.toThrow(
      "database connection failed",
    );
  });

  it("propagates repository logQuery errors after successful search", async () => {
    repository.search.mockResolvedValue([]);
    repository.logQuery.mockRejectedValue(new Error("log write failed"));

    await expect(service.search({ query: "react", limit: 5 })).rejects.toThrow(
      "log write failed",
    );
    expect(repository.search).toHaveBeenCalledWith("react", 5);
  });

  it("handles null tags from repository by defaulting to empty array", async () => {
    repository.search.mockResolvedValue([
      {
        id: "guide-1",
        contentType: "guide",
        title: "Test",
        description: "Desc",
        category: "cat",
        url: "/guides/test",
        tags: null,
        score: 0.5,
      },
    ]);
    repository.logQuery.mockResolvedValue(undefined);

    const result = await service.search({ query: "test", limit: 10 });
    expect(result.results[0].tags).toEqual([]);
  });

  it("coerces score to number", async () => {
    repository.search.mockResolvedValue([
      {
        id: "guide-1",
        contentType: "guide",
        title: "Test",
        description: "Desc",
        category: "cat",
        url: "/guides/test",
        tags: [],
        score: "0.75",
      },
    ]);
    repository.logQuery.mockResolvedValue(undefined);

    const result = await service.search({ query: "test", limit: 10 });
    expect(typeof result.results[0].score).toBe("number");
    expect(result.results[0].score).toBe(0.75);
  });

  it("trims query before passing to repository", async () => {
    repository.search.mockResolvedValue([]);
    repository.logQuery.mockResolvedValue(undefined);

    await service.search({ query: "  hello world  ", limit: 10 });
    expect(repository.search).toHaveBeenCalledWith("hello world", 10);
  });

  it("returns correct total count matching results length", async () => {
    repository.search.mockResolvedValue([
      {
        id: "1",
        contentType: "guide",
        title: "A",
        description: "",
        category: "",
        url: "",
        tags: [],
        score: 1,
      },
      {
        id: "2",
        contentType: "tool",
        title: "B",
        description: "",
        category: "",
        url: "",
        tags: [],
        score: 0.5,
      },
      {
        id: "3",
        contentType: "guide",
        title: "C",
        description: "",
        category: "",
        url: "",
        tags: [],
        score: 0.3,
      },
    ]);
    repository.logQuery.mockResolvedValue(undefined);

    const result = await service.search({ query: "test", limit: 10 });
    expect(result.total).toBe(3);
    expect(result.results).toHaveLength(3);
  });
});
