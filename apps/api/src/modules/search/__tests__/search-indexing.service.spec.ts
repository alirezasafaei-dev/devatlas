import { describe, expect, it, vi } from "vitest";

import { SearchIndexingService } from "../search-indexing.service";
import type { SearchRepository } from "../search.repository";

const mockRepository = (): Record<
  "replaceIndexWithGuides" | "replaceIndexWithTools",
  ReturnType<typeof vi.fn>
> => ({
  replaceIndexWithGuides: vi.fn(),
  replaceIndexWithTools: vi.fn(),
});

describe("SearchIndexingService", () => {
  it("returns an aggregated rebuild summary", async () => {
    const repository = mockRepository();
    repository.replaceIndexWithGuides.mockResolvedValue(12);
    repository.replaceIndexWithTools.mockResolvedValue(8);

    const service = new SearchIndexingService(
      repository as unknown as SearchRepository,
    );
    const result = await service.rebuildSearchDocuments();

    expect(repository.replaceIndexWithGuides).toHaveBeenCalledTimes(1);
    expect(repository.replaceIndexWithTools).toHaveBeenCalledTimes(1);
    expect(result).toStrictEqual({
      guides: 12,
      tools: 8,
      total: 20,
    });
  });

  it("handles zero guides and zero tools", async () => {
    const repository = mockRepository();
    repository.replaceIndexWithGuides.mockResolvedValue(0);
    repository.replaceIndexWithTools.mockResolvedValue(0);

    const service = new SearchIndexingService(
      repository as unknown as SearchRepository,
    );
    const result = await service.rebuildSearchDocuments();

    expect(result).toStrictEqual({ guides: 0, tools: 0, total: 0 });
  });

  it("propagates guide indexing errors", async () => {
    const repository = mockRepository();
    repository.replaceIndexWithGuides.mockRejectedValue(
      new Error("guide index failed"),
    );

    const service = new SearchIndexingService(
      repository as unknown as SearchRepository,
    );
    await expect(service.rebuildSearchDocuments()).rejects.toThrow(
      "guide index failed",
    );
  });

  it("propagates tool indexing errors", async () => {
    const repository = mockRepository();
    repository.replaceIndexWithGuides.mockResolvedValue(5);
    repository.replaceIndexWithTools.mockRejectedValue(
      new Error("tool index failed"),
    );

    const service = new SearchIndexingService(
      repository as unknown as SearchRepository,
    );
    await expect(service.rebuildSearchDocuments()).rejects.toThrow(
      "tool index failed",
    );
    expect(repository.replaceIndexWithGuides).toHaveBeenCalledTimes(1);
  });

  it("calls guides and tools indexing sequentially", async () => {
    const repository = mockRepository();
    const callOrder: string[] = [];
    repository.replaceIndexWithGuides.mockImplementation(async () => {
      callOrder.push("guides");
      return 3;
    });
    repository.replaceIndexWithTools.mockImplementation(async () => {
      callOrder.push("tools");
      return 2;
    });

    const service = new SearchIndexingService(
      repository as unknown as SearchRepository,
    );
    await service.rebuildSearchDocuments();

    expect(callOrder).toEqual(["guides", "tools"]);
  });
});
