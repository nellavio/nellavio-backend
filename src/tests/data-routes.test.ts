import { FastifyInstance } from "fastify";
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import { mockAuthenticatedSession } from "./helpers/authHelpers.js";
import { createTestApp } from "./helpers/buildTestApp.js";
import { mockPrisma } from "./helpers/mockPrisma.js";

describe("Data API Routes", () => {
  let app: FastifyInstance;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    vi.clearAllMocks();
    mockAuthenticatedSession();
  });

  it("when Prisma throws an error, response is a 500 error", async () => {
    mockPrisma.product.findMany.mockRejectedValue(new Error("DB error"));

    const response = await app.inject({
      method: "GET",
      url: "/api/data/products",
    });

    expect(response.statusCode).toBe(500);
    expect(response.json().statusCode).toBe(500);
  });

  it("queries the database only for the fields the response exposes", async () => {
    mockPrisma.order.findMany.mockResolvedValue([]);

    await app.inject({ method: "GET", url: "/api/data/orders" });

    expect(mockPrisma.order.findMany).toHaveBeenCalledWith({
      select: {
        orderId: true,
        productName: true,
        user: true,
        price: true,
        deliveryType: true,
        date: true,
        status: true,
      },
    });
  });

  it("responses are marked as private and not cacheable", async () => {
    mockPrisma.event.findMany.mockResolvedValue([]);

    const response = await app.inject({
      method: "GET",
      url: "/api/data/events",
    });

    expect(response.headers["cache-control"]).toBe("private, no-store");
  });
});
