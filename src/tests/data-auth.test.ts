import { FastifyInstance } from "fastify";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import {
  mockAuthenticatedSession,
  mockUnauthenticatedSession,
} from "./helpers/authHelpers.js";
import { createTestApp } from "./helpers/buildTestApp.js";
import { mockPrisma } from "./helpers/mockPrisma.js";

const DATA_ROUTES = [
  "/api/data/homepage",
  "/api/data/analytics",
  "/api/data/orders",
  "/api/data/customers",
  "/api/data/products",
  "/api/data/events",
  "/api/data/notifications",
];

describe("Data API Authentication", () => {
  let app: FastifyInstance;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    mockUnauthenticatedSession();
  });

  it("Request without session returns 401 Not authenticated", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/api/data/products",
    });

    expect(response.statusCode).toBe(401);
    expect(response.json()).toEqual({
      statusCode: 401,
      error: "Unauthorized",
      message: "Not authenticated",
      code: "UNAUTHENTICATED",
    });
  });

  it("Request with valid session passes", async () => {
    mockAuthenticatedSession();
    mockPrisma.product.findMany.mockResolvedValue([]);

    const response = await app.inject({
      method: "GET",
      url: "/api/data/products",
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual([]);
  });

  it("Error contains UNAUTHENTICATED code", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/api/data/products",
    });

    expect(response.json().code).toBe("UNAUTHENTICATED");
  });

  it("All data routes without session - all blocked", async () => {
    for (const url of DATA_ROUTES) {
      const response = await app.inject({ method: "GET", url });

      expect(response.statusCode).toBe(401);
      expect(response.json().message).toBe("Not authenticated");
    }
  });
});
