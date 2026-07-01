import type { ExecutionContext } from "@nestjs/common";
import { UnauthorizedException } from "@nestjs/common";
import { describe, expect, it, vi } from "vitest";

import { ApiKeyGuard } from "../api-key.guard";

function createContext(adminKey?: string): ExecutionContext {
  return {
    getClass: vi.fn(),
    getHandler: vi.fn(),
    switchToHttp: () => ({
      getRequest: () => ({
        ip: "127.0.0.1",
        headers: adminKey ? { "x-admin-key": adminKey } : {},
      }),
    }),
  } as unknown as ExecutionContext;
}

describe("ApiKeyGuard", () => {
  it("allows requests with valid admin key", () => {
    const configService = {
      get: vi.fn((key: string) => {
        if (key === "app.adminKey") return "test-secret-key";
        return undefined;
      }),
    };
    const guard = new ApiKeyGuard(configService as never);

    expect(guard.canActivate(createContext("test-secret-key"))).toBe(true);
  });

  it("rejects requests without admin key header", () => {
    const configService = {
      get: vi.fn((key: string) => {
        if (key === "app.adminKey") return "test-secret-key";
        return undefined;
      }),
    };
    const guard = new ApiKeyGuard(configService as never);

    expect(() => guard.canActivate(createContext())).toThrow(UnauthorizedException);
  });

  it("rejects requests with wrong admin key", () => {
    const configService = {
      get: vi.fn((key: string) => {
        if (key === "app.adminKey") return "test-secret-key";
        return undefined;
      }),
    };
    const guard = new ApiKeyGuard(configService as never);

    expect(() => guard.canActivate(createContext("wrong-key"))).toThrow(UnauthorizedException);
  });

  it("rejects when admin key is not configured", () => {
    const configService = {
      get: vi.fn(() => undefined),
    };
    const guard = new ApiKeyGuard(configService as never);

    expect(() => guard.canActivate(createContext("any-key"))).toThrow(UnauthorizedException);
  });
});
