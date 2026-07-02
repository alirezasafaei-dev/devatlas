import { beforeEach, describe, expect, it, vi } from "vitest";

import { DomainError } from "../../../common/errors/domain-error";
import type { SearchService } from "../../search/search.service";
import type { AiAnswerRepository } from "../ai-answer.repository";
import type { AiSummaryRepository } from "../ai-summary.repository";
import type { AiSummarySource } from "../ai-summary.repository";
import { AiService } from "../ai.service";

const mockSummaryRepo = (): Record<
  keyof AiSummaryRepository,
  ReturnType<typeof vi.fn>
> => ({
  findLatestByContent: vi.fn(),
  findSourceBySlug: vi.fn(),
  saveSummary: vi.fn(),
  listSourcesMissingSummaries: vi.fn(),
});

const mockAnswerRepo = (): Record<
  keyof AiAnswerRepository,
  ReturnType<typeof vi.fn>
> => ({
  create: vi.fn(),
});

const mockSearchService = (): Record<
  keyof SearchService,
  ReturnType<typeof vi.fn>
> => ({
  search: vi.fn(),
});

const source = (overrides: Partial<AiSummarySource> = {}): AiSummarySource => ({
  contentType: "guide",
  contentId: "content-1",
  slug: "react-fundamentals",
  title: "React Fundamentals",
  description: "Learn React from scratch",
  body: "",
  category: "Web Development",
  tags: ["react", "javascript", "hooks"],
  metadata: { difficulty: "beginner" },
  ...overrides,
});

describe("AiService", () => {
  let service: AiService;
  let summaryRepo: ReturnType<typeof mockSummaryRepo>;
  let answerRepo: ReturnType<typeof mockAnswerRepo>;
  let searchService: ReturnType<typeof mockSearchService>;

  beforeEach(() => {
    summaryRepo = mockSummaryRepo();
    answerRepo = mockAnswerRepo();
    searchService = mockSearchService();
    service = new AiService(
      summaryRepo as unknown as AiSummaryRepository,
      answerRepo as unknown as AiAnswerRepository,
      searchService as unknown as SearchService,
    );
  });

  describe("normalizeContentType (via getSummary)", () => {
    it("returns guide for guide input", async () => {
      summaryRepo.findSourceBySlug.mockResolvedValue(source());
      summaryRepo.findLatestByContent.mockResolvedValue(null);
      summaryRepo.saveSummary.mockResolvedValue({
        id: "sum-1",
        contentType: "guide",
        contentId: "content-1",
        summary: "test summary",
        model: "deterministic-local-v1",
        createdAt: new Date(),
      });

      const result = await service.getSummary("guide", "react-fundamentals");
      expect(result.contentType).toBe("guide");
    });

    it("returns tool for tool input", async () => {
      summaryRepo.findSourceBySlug.mockResolvedValue(
        source({ contentType: "tool", metadata: { tier: "free" } }),
      );
      summaryRepo.findLatestByContent.mockResolvedValue(null);
      summaryRepo.saveSummary.mockResolvedValue({
        id: "sum-2",
        contentType: "tool",
        contentId: "content-1",
        summary: "test summary",
        model: "deterministic-local-v1",
        createdAt: new Date(),
      });

      const result = await service.getSummary("tool", "some-tool");
      expect(result.contentType).toBe("tool");
    });

    it("throws DomainError for invalid content type", async () => {
      await expect(service.getSummary("invalid", "slug")).rejects.toThrow(
        DomainError,
      );
    });
  });

  describe("extractSlug (via ask)", () => {
    it("extracts slug from URL path", async () => {
      summaryRepo.listSourcesMissingSummaries.mockResolvedValue([]);
      searchService.search.mockResolvedValue({
        results: [{ url: "/guides/react-fundamentals", contentType: "guide" }],
      });
      summaryRepo.findLatestByContent.mockResolvedValue(null);
      summaryRepo.saveSummary.mockResolvedValue({
        id: "sum-1",
        contentType: "guide",
        contentId: "c1",
        summary: "s",
        model: "deterministic-local-v1",
        createdAt: new Date(),
      });
      summaryRepo.findSourceBySlug.mockResolvedValue(source());
      answerRepo.create.mockResolvedValue({
        id: "a1",
        question: "q",
        answer: "a",
        sources: [],
        createdAt: new Date(),
      });

      await service.ask({ question: "what is react", limit: 3 });
      expect(summaryRepo.findSourceBySlug).toHaveBeenCalledWith(
        "guide",
        "react-fundamentals",
      );
    });

    it("returns null for empty URL", async () => {
      summaryRepo.listSourcesMissingSummaries.mockResolvedValue([]);
      searchService.search.mockResolvedValue({
        results: [{ url: "", contentType: "guide" }],
      });
      summaryRepo.findLatestByContent.mockResolvedValue(null);
      summaryRepo.saveSummary.mockResolvedValue({
        id: "sum-1",
        contentType: "guide",
        contentId: "c1",
        summary: "s",
        model: "deterministic-local-v1",
        createdAt: new Date(),
      });
      answerRepo.create.mockResolvedValue({
        id: "a1",
        question: "q",
        answer: "fallback",
        sources: [],
        createdAt: new Date(),
      });

      await service.ask({ question: "question", limit: 3 });
      expect(summaryRepo.findSourceBySlug).not.toHaveBeenCalled();
    });
  });

  describe("cleanText and limitText (via composeSummary)", () => {
    it("cleanText removes HTML tags", async () => {
      summaryRepo.findSourceBySlug.mockResolvedValue(
        source({ description: "<p>Hello <b>world</b></p>" }),
      );
      summaryRepo.findLatestByContent.mockResolvedValue(null);
      summaryRepo.saveSummary.mockImplementation(({ summary }) => {
        return Promise.resolve({
          id: "sum-1",
          contentType: "guide",
          contentId: "content-1",
          summary,
          model: "deterministic-local-v1",
          createdAt: new Date(),
        });
      });

      const result = await service.getSummary("guide", "react-fundamentals");
      expect(result.summary).not.toContain("<p>");
      expect(result.summary).not.toContain("<b>");
      expect(result.summary).toContain("Hello world");
    });

    it("cleanText collapses whitespace", async () => {
      summaryRepo.findSourceBySlug.mockResolvedValue(
        source({ description: "Hello   world   test" }),
      );
      summaryRepo.findLatestByContent.mockResolvedValue(null);
      summaryRepo.saveSummary.mockImplementation(({ summary }) => {
        return Promise.resolve({
          id: "sum-1",
          contentType: "guide",
          contentId: "content-1",
          summary,
          model: "deterministic-local-v1",
          createdAt: new Date(),
        });
      });

      const result = await service.getSummary("guide", "react-fundamentals");
      expect(result.summary).not.toContain("   ");
    });

    it("limitText returns original if under max length", async () => {
      summaryRepo.findSourceBySlug.mockResolvedValue(
        source({ description: "Short text" }),
      );
      summaryRepo.findLatestByContent.mockResolvedValue(null);
      summaryRepo.saveSummary.mockImplementation(({ summary }) => {
        return Promise.resolve({
          id: "sum-1",
          contentType: "guide",
          contentId: "content-1",
          summary,
          model: "deterministic-local-v1",
          createdAt: new Date(),
        });
      });

      const result = await service.getSummary("guide", "react-fundamentals");
      expect(result.summary).not.toMatch(/\.\.\.$/);
    });

    it("limitText truncates with ellipsis if over max length", async () => {
      const longDescription = "A".repeat(400);
      summaryRepo.findSourceBySlug.mockResolvedValue(
        source({ description: longDescription }),
      );
      summaryRepo.findLatestByContent.mockResolvedValue(null);
      summaryRepo.saveSummary.mockImplementation(({ summary }) => {
        return Promise.resolve({
          id: "sum-1",
          contentType: "guide",
          contentId: "content-1",
          summary,
          model: "deterministic-local-v1",
          createdAt: new Date(),
        });
      });

      const result = await service.getSummary("guide", "react-fundamentals");
      expect(result.summary).toMatch(/\.\.\.$/);
    });
  });

  describe("composeSummary", () => {
    it("builds guide summary with difficulty", async () => {
      summaryRepo.findSourceBySlug.mockResolvedValue(
        source({ metadata: { difficulty: "advanced" } }),
      );
      summaryRepo.findLatestByContent.mockResolvedValue(null);
      summaryRepo.saveSummary.mockImplementation(({ summary }) => {
        return Promise.resolve({
          id: "sum-1",
          contentType: "guide",
          contentId: "content-1",
          summary,
          model: "deterministic-local-v1",
          createdAt: new Date(),
        });
      });

      const result = await service.getSummary("guide", "react-fundamentals");
      expect(result.summary).toContain("advanced");
      expect(result.summary).toContain("guide");
      expect(result.summary).toContain("Web Development");
    });

    it("builds tool summary with tier", async () => {
      summaryRepo.findSourceBySlug.mockResolvedValue(
        source({
          contentType: "tool",
          title: "VS Code",
          metadata: { tier: "free", price: "0" },
        }),
      );
      summaryRepo.findLatestByContent.mockResolvedValue(null);
      summaryRepo.saveSummary.mockImplementation(({ summary }) => {
        return Promise.resolve({
          id: "sum-1",
          contentType: "tool",
          contentId: "content-1",
          summary,
          model: "deterministic-local-v1",
          createdAt: new Date(),
        });
      });

      const result = await service.getSummary("tool", "vs-code");
      expect(result.summary).toContain("free");
      expect(result.summary).toContain("tool");
      expect(result.summary).toContain("Web Development");
    });
  });

  describe("composeAnswer", () => {
    it("returns fallback when no sources", async () => {
      summaryRepo.listSourcesMissingSummaries.mockResolvedValue([]);
      searchService.search.mockResolvedValue({ results: [] });
      answerRepo.create.mockImplementation(({ question, answer, sources }) =>
        Promise.resolve({
          id: "a1",
          question,
          answer,
          sources,
          createdAt: new Date(),
        }),
      );

      const result = await service.ask({ question: "what is react", limit: 3 });
      expect(result.answer).toContain("what is react");
      expect(answerRepo.create).toHaveBeenCalledWith(
        expect.objectContaining({
          question: "what is react",
          sources: [],
        }),
      );
    });

    it("builds answer from sources", async () => {
      summaryRepo.listSourcesMissingSummaries.mockResolvedValue([]);
      searchService.search.mockResolvedValue({
        results: [{ url: "/guides/react", contentType: "guide" }],
      });
      summaryRepo.findSourceBySlug.mockResolvedValue(source());
      summaryRepo.findLatestByContent.mockResolvedValue(null);
      summaryRepo.saveSummary.mockResolvedValue({
        id: "sum-1",
        contentType: "guide",
        contentId: "c1",
        summary: "summary text",
        model: "deterministic-local-v1",
        createdAt: new Date(),
      });
      answerRepo.create.mockImplementation(({ question, answer, sources }) =>
        Promise.resolve({
          id: "a1",
          question,
          answer,
          sources,
          createdAt: new Date(),
        }),
      );

      await service.ask({ question: "q", limit: 3 });
      expect(answerRepo.create).toHaveBeenCalledWith(
        expect.objectContaining({
          sources: expect.arrayContaining([
            expect.objectContaining({ title: "React Fundamentals" }),
          ]),
        }),
      );
    });
  });
});
