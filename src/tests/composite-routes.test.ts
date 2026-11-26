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

/** Helper: mock all 10 analytics queries with empty results */
const mockAllAnalytics = () => {
  mockPrisma.asset.findMany.mockResolvedValue([]);
  mockPrisma.revenueTrend.findMany.mockResolvedValue([]);
  mockPrisma.todaySales.findMany.mockResolvedValue([]);
  mockPrisma.yearOverview.findMany.mockResolvedValue([]);
  mockPrisma.marketMetrics.findMany.mockResolvedValue([]);
  mockPrisma.kpi.findMany.mockResolvedValue([]);
  mockPrisma.recentTransaction.findMany.mockResolvedValue([]);
  mockPrisma.topCustomer.findMany.mockResolvedValue([]);
  mockPrisma.salesChannel.findMany.mockResolvedValue([]);
  mockPrisma.analyticsSummary.findFirst.mockResolvedValue(null);
};

/** Helper: mock all 8 homepage queries with empty arrays */
const mockAllHomepage = () => {
  mockPrisma.bestSellingProduct.findMany.mockResolvedValue([]);
  mockPrisma.customerSatisfaction.findMany.mockResolvedValue([]);
  mockPrisma.threeSmallCard.findMany.mockResolvedValue([]);
  mockPrisma.fourSmallCard.findMany.mockResolvedValue([]);
  mockPrisma.revenueOverTime.findMany.mockResolvedValue([]);
  mockPrisma.revenuePerCountry.findMany.mockResolvedValue([]);
  mockPrisma.weeklyPerformance.findMany.mockResolvedValue([]);
  mockPrisma.weeklyActivity.findMany.mockResolvedValue([]);
};

describe("Composite routes - analytics", () => {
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

  it("returns nested data from multiple tables", async () => {
    mockAllAnalytics();
    mockPrisma.asset.findMany.mockResolvedValue([
      {
        id: "1",
        name: "Asset A",
        industry: "Tech",
        sales: 100,
        delta: 5.2,
        deltaType: "up",
        status: "active",
      },
    ]);
    mockPrisma.revenueTrend.findMany.mockResolvedValue([
      { id: "1", month: "Jan", sales: 1000, profit: 500 },
    ]);

    const response = await app.inject({
      method: "GET",
      url: "/api/data/analytics",
    });
    const body = response.json();

    expect(response.statusCode).toBe(200);
    expect(body.assets).toEqual([
      {
        name: "Asset A",
        industry: "Tech",
        sales: 100,
        delta: 5.2,
        deltaType: "up",
        status: "active",
      },
    ]);
    expect(body.revenueTrends).toEqual([
      { month: "Jan", sales: 1000, profit: 500 },
    ]);
  });

  it("one failing query causes error in entire analytics (Promise.all)", async () => {
    mockAllAnalytics();
    mockPrisma.asset.findMany.mockRejectedValue(
      new Error("Assets table corrupted"),
    );

    const response = await app.inject({
      method: "GET",
      url: "/api/data/analytics",
    });

    expect(response.statusCode).toBe(500);
    expect(response.json()).not.toHaveProperty("assets");
  });

  it("returns empty arrays and null summary when no data", async () => {
    mockAllAnalytics();

    const response = await app.inject({
      method: "GET",
      url: "/api/data/analytics",
    });
    const body = response.json();

    expect(response.statusCode).toBe(200);
    expect(body.assets).toEqual([]);
    expect(body.revenueTrends).toEqual([]);
    expect(body.todaySales).toEqual([]);
    expect(body.summary).toBeNull();
  });
});

describe("Composite routes - homepage", () => {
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

  it("returns nested data from multiple tables", async () => {
    mockAllHomepage();
    mockPrisma.bestSellingProduct.findMany.mockResolvedValue([
      { id: "1", name: "Phone", sales: 500, profit: 200 },
    ]);
    mockPrisma.weeklyActivity.findMany.mockResolvedValue([
      {
        id: 1,
        user: "Admin",
        action: "login",
        time: "10:00",
        icon: "user",
        color: "blue",
      },
    ]);

    const response = await app.inject({
      method: "GET",
      url: "/api/data/homepage",
    });
    const body = response.json();

    expect(response.statusCode).toBe(200);
    expect(body.bestSellingProducts).toEqual([
      { name: "Phone", sales: 500, profit: 200 },
    ]);
    expect(body.weeklyActivities).toEqual([
      {
        id: 1,
        user: "Admin",
        action: "login",
        time: "10:00",
        icon: "user",
        color: "blue",
      },
    ]);
  });

  it("one failing query causes error in entire homepage (Promise.all)", async () => {
    mockAllHomepage();
    mockPrisma.bestSellingProduct.findMany.mockRejectedValue(
      new Error("Best selling table down"),
    );

    const response = await app.inject({
      method: "GET",
      url: "/api/data/homepage",
    });

    expect(response.statusCode).toBe(500);
    expect(response.json()).not.toHaveProperty("bestSellingProducts");
  });

  it("returns empty arrays when no data", async () => {
    mockAllHomepage();

    const response = await app.inject({
      method: "GET",
      url: "/api/data/homepage",
    });
    const body = response.json();

    expect(response.statusCode).toBe(200);
    expect(body.bestSellingProducts).toEqual([]);
    expect(body.weeklyActivities).toEqual([]);
    expect(body.threeSmallCards).toEqual([]);
  });
});
