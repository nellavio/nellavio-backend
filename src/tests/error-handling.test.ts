import { FastifyInstance } from "fastify";
import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import { auth } from "../auth.js";
import {
  mockAuthenticatedSession,
  mockUnauthenticatedSession,
} from "./helpers/authHelpers.js";
import { createTestApp } from "./helpers/buildTestApp.js";
import { mockPrisma } from "./helpers/mockPrisma.js";

interface MockAuth {
  handler: ReturnType<typeof vi.fn>;
  api: {
    getSession: ReturnType<typeof vi.fn>;
  };
}

const mockAuth = auth as unknown as MockAuth;

describe("Error handling - server errors", () => {
  let originalNodeEnv: string | undefined;

  beforeEach(() => {
    originalNodeEnv = process.env.NODE_ENV;
    vi.clearAllMocks();
  });

  afterEach(() => {
    process.env.NODE_ENV = originalNodeEnv;
  });

  it("in production sanitizes errors to 'Internal server error'", async () => {
    process.env.NODE_ENV = "production";
    const prodApp = await createTestApp();

    mockAuthenticatedSession();
    mockPrisma.product.findMany.mockRejectedValue(
      new Error("Sensitive DB connection string leaked"),
    );

    const response = await prodApp.inject({
      method: "GET",
      url: "/api/data/products",
    });

    expect(response.statusCode).toBe(500);
    expect(response.json()).toEqual({
      statusCode: 500,
      error: "Internal Server Error",
      message: "Internal server error",
    });
    expect(response.body).not.toContain(
      "Sensitive DB connection string leaked",
    );

    await prodApp.close();
  });

  it("in dev returns original error details", async () => {
    process.env.NODE_ENV = "test";
    const devApp = await createTestApp();

    mockAuthenticatedSession();
    mockPrisma.product.findMany.mockRejectedValue(
      new Error("Detailed error info"),
    );

    const response = await devApp.inject({
      method: "GET",
      url: "/api/data/products",
    });

    expect(response.statusCode).toBe(500);
    expect(response.json().message).toBe("Detailed error info");

    await devApp.close();
  });

  it("in production rate limit errors keep their 429 response", async () => {
    process.env.NODE_ENV = "production";
    const prodApp = await createTestApp();
    mockUnauthenticatedSession();

    const limit = 100;
    const batchSize = 25;

    for (let i = 0; i < limit; i += batchSize) {
      const batch = Array.from({ length: batchSize }, () =>
        prodApp.inject({ method: "GET", url: "/api/data/orders" }),
      );
      await Promise.all(batch);
    }

    const overLimitResponse = await prodApp.inject({
      method: "GET",
      url: "/api/data/orders",
    });

    expect(overLimitResponse.statusCode).toBe(429);
    const body = overLimitResponse.json();
    expect(body.statusCode).toBe(429);
    expect(body.error).toBe("Too Many Requests");
    expect(body.message).toContain("Rate limit exceeded");

    await prodApp.close();
  });
});

describe("Error handling - Session extraction failure", () => {
  let app: FastifyInstance;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("when getSession throws, request is treated as unauthorized (graceful degradation)", async () => {
    mockAuth.api.getSession.mockRejectedValue(
      new Error("Session service down"),
    );

    const response = await app.inject({
      method: "GET",
      url: "/api/data/products",
    });
    const body = response.json();

    expect(response.statusCode).toBe(401);
    expect(body.message).toBe("Not authenticated");
    expect(body.code).toBe("UNAUTHENTICATED");
  });

  it("when getSession throws, server does not crash and subsequent requests work", async () => {
    mockAuth.api.getSession.mockRejectedValueOnce(
      new Error("Temporary failure"),
    );

    const failedResponse = await app.inject({
      method: "GET",
      url: "/api/data/products",
    });
    expect(failedResponse.statusCode).toBe(401);

    mockAuthenticatedSession();
    mockPrisma.product.findMany.mockResolvedValue([]);

    const successResponse = await app.inject({
      method: "GET",
      url: "/api/data/products",
    });
    expect(successResponse.statusCode).toBe(200);
    expect(successResponse.json()).toEqual([]);
  });
});
