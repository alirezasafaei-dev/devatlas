import { renderHook, act } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useSearchQuery } from "./use-search-query";

describe("useSearchQuery", () => {
  it("returns empty string by default", () => {
    const { result } = renderHook(() => useSearchQuery());
    expect(result.current.query).toBe("");
    expect(result.current.normalizedQuery).toBe("");
  });

  it("uses initial value when provided", () => {
    const { result } = renderHook(() => useSearchQuery("hello"));
    expect(result.current.query).toBe("hello");
    expect(result.current.normalizedQuery).toBe("hello");
  });

  it("normalizes query to lowercase and trimmed", () => {
    const { result } = renderHook(() => useSearchQuery("  Hello World  "));
    expect(result.current.normalizedQuery).toBe("hello world");
  });

  it("updates query via setQuery", () => {
    const { result } = renderHook(() => useSearchQuery());
    act(() => {
      result.current.setQuery("nextjs");
    });
    expect(result.current.query).toBe("nextjs");
    expect(result.current.normalizedQuery).toBe("nextjs");
  });

  it("normalizes after update", () => {
    const { result } = renderHook(() => useSearchQuery());
    act(() => {
      result.current.setQuery("  React  ");
    });
    expect(result.current.normalizedQuery).toBe("react");
  });

  it("handles empty string update", () => {
    const { result } = renderHook(() => useSearchQuery("initial"));
    act(() => {
      result.current.setQuery("");
    });
    expect(result.current.query).toBe("");
    expect(result.current.normalizedQuery).toBe("");
  });
});
