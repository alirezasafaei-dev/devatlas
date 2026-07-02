import { HttpStatus } from "@nestjs/common";
import { HttpException } from "@nestjs/common";
import { describe, expect, it, vi, beforeEach } from "vitest";

import { DomainError } from "../../errors/domain-error";
import { HttpExceptionFilter } from "../http-exception.filter";

const createMockResponse = () => {
  const res = {
    status: vi.fn().mockReturnThis(),
    json: vi.fn().mockReturnThis(),
    setHeader: vi.fn(),
    locals: {} as Record<string, unknown>,
  };
  return res;
};

const createMockRequest = (overrides?: Record<string, unknown>) => {
  return {
    url: "/api/test",
    method: "GET",
    headers: {},
    ...overrides,
  };
};

const createMockHost = (
  req: Record<string, unknown>,
  res: ReturnType<typeof createMockResponse>,
) => {
  return {
    switchToHttp: vi.fn().mockReturnValue({
      getResponse: vi.fn().mockReturnValue(res),
      getRequest: vi.fn().mockReturnValue(req),
    }),
  };
};

describe("HttpExceptionFilter", () => {
  let filter: HttpExceptionFilter;
  let response: ReturnType<typeof createMockResponse>;
  let request: Record<string, unknown>;

  beforeEach(() => {
    filter = new HttpExceptionFilter();
    response = createMockResponse();
    request = createMockRequest();
  });

  it("handles DomainError with correct status and error shape", () => {
    const error = new DomainError("NOT_FOUND", "Resource not found", 404);
    const host = createMockHost(request, response);

    filter.catch(error, host as never);

    expect(response.status).toHaveBeenCalledWith(404);
    expect(response.json).toHaveBeenCalledWith(
      expect.objectContaining({
        success: false,
        error: {
          code: "NOT_FOUND",
          message: "Resource not found",
          status: 404,
        },
      }),
    );
  });

  it("handles HttpException with correct status", () => {
    const error = new HttpException("Bad request", HttpStatus.BAD_REQUEST);
    const host = createMockHost(request, response);

    filter.catch(error, host as never);

    expect(response.status).toHaveBeenCalledWith(400);
    expect(response.json).toHaveBeenCalledWith(
      expect.objectContaining({
        success: false,
        error: expect.objectContaining({
          status: 400,
        }),
      }),
    );
  });

  it("handles HttpException with string response", () => {
    const error = new HttpException("Unauthorized", HttpStatus.UNAUTHORIZED);
    const host = createMockHost(request, response);

    filter.catch(error, host as never);

    expect(response.json).toHaveBeenCalledWith(
      expect.objectContaining({
        error: expect.objectContaining({
          message: "Unauthorized",
        }),
      }),
    );
  });

  it("handles unknown error with 500 status", () => {
    const error = new Error("Something unexpected");
    const host = createMockHost(request, response);

    filter.catch(error, host as never);

    expect(response.status).toHaveBeenCalledWith(500);
    expect(response.json).toHaveBeenCalledWith(
      expect.objectContaining({
        success: false,
        error: {
          code: "UNKNOWN_ERROR",
          message: "Internal server error",
          status: 500,
        },
      }),
    );
  });

  it("returns correct envelope shape", () => {
    const error = new DomainError("TEST", "test", 400);
    const host = createMockHost(request, response);

    filter.catch(error, host as never);

    const body = (response.json as ReturnType<typeof vi.fn>).mock.calls[0]?.[0];
    expect(body).toHaveProperty("success", false);
    expect(body).toHaveProperty("error");
    expect(body).toHaveProperty("meta");
    expect(body).toHaveProperty("traceId");
    expect(body).toHaveProperty("timestamp");
  });

  it("includes request path and method in meta", () => {
    const error = new DomainError("TEST", "test", 400);
    const host = createMockHost(request, response);

    filter.catch(error, host as never);

    const body = (response.json as ReturnType<typeof vi.fn>).mock.calls[0]?.[0];
    expect(body.meta).toEqual({
      path: "/api/test",
      method: "GET",
    });
  });

  it("preserves traceId from request headers", () => {
    const traceId = "abc-123-trace";
    request = createMockRequest({
      headers: { "x-trace-id": traceId },
    });
    const host = createMockHost(request, response);
    const error = new DomainError("TEST", "test", 400);

    filter.catch(error, host as never);

    const body = (response.json as ReturnType<typeof vi.fn>).mock.calls[0]?.[0];
    expect(body.traceId).toBe(traceId);
  });
});
