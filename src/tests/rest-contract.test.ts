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

import { mockContractData } from "./fixtures/contractData.js";
import recordedResponses from "./fixtures/restResponses.json" with { type: "json" };
import { mockAuthenticatedSession } from "./helpers/authHelpers.js";
import { createTestApp } from "./helpers/buildTestApp.js";

/**
 * Fixtures were recorded from the previous API for the same mock data,
 * so a strict string match also guards field order and omitted fields.
 */
const cases = [
  { key: "homepage", url: "/api/data/homepage", summary: true },
  { key: "analytics", url: "/api/data/analytics", summary: true },
  {
    key: "analyticsWithoutSummary",
    url: "/api/data/analytics",
    summary: false,
  },
  { key: "orders", url: "/api/data/orders", summary: true },
  { key: "customers", url: "/api/data/customers", summary: true },
  { key: "products", url: "/api/data/products", summary: true },
  { key: "events", url: "/api/data/events", summary: true },
  { key: "notifications", url: "/api/data/notifications", summary: true },
] as const;

describe("Contract: REST responses match recorded responses", () => {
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

  it.each(cases)("$key", async ({ key, url, summary }) => {
    mockContractData(
      summary ? { id: "summary-1", todaySalesTotal: 2276000.5 } : null,
    );

    const response = await app.inject({ method: "GET", url });

    expect(response.statusCode).toBe(200);
    expect(response.body).toBe(JSON.stringify(recordedResponses[key]));
  });
});
