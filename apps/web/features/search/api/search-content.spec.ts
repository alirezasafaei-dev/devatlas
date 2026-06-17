import { describe, expect, it, vi } from "vitest";

import { searchClient } from "../../../lib/api-client";

import { searchContent } from "./search-content";

vi.mock("../../../lib/api-client", () => ({
  searchClient: {
    search: vi.fn(),
  },
}));

const mockSearchClient = vi.mocked(searchClient);

describe("searchContent", () => {
  it("calls searchClient.search with query and default limit", async () => {
    mockSearchClient.search.mockResolvedValue({
      data: { query: "react", results: [], total: 0 },
    } as never);

    await searchContent("react");

    expect(mockSearchClient.search).toHaveBeenCalledWith({
      query: "react",
      limit: 12,
    });
  });

  it("returns the data from the response", async () => {
    const mockResponse = {
      query: "react",
      results: [
        {
          id: "1",
          contentType: "guide" as const,
          title: "React Guide",
          description: "A guide",
          category: "web",
          url: "/guides/react",
          tags: ["react"],
          score: 0.9,
        },
      ],
      total: 1,
    };
    mockSearchClient.search.mockResolvedValue({
      data: mockResponse,
    } as never);

    const result = await searchContent("react");
    expect(result).toEqual(mockResponse);
  });

  it("propagates errors from searchClient", async () => {
    mockSearchClient.search.mockRejectedValue(new Error("Network error"));

    await expect(searchContent("react")).rejects.toThrow("Network error");
  });

  it("handles empty query", async () => {
    mockSearchClient.search.mockResolvedValue({
      data: { query: "", results: [], total: 0 },
    } as never);

    const result = await searchContent("");
    expect(result.results).toEqual([]);
    expect(result.total).toBe(0);
  });
});
