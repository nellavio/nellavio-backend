import { FastifyInstance } from "fastify";
import { readFileSync } from "fs";
import { join } from "path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { createTestApp } from "./helpers/buildTestApp.js";

describe("OpenAPI document", () => {
  let app: FastifyInstance;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app.close();
  });

  it("openapi.json in the repository matches the generated document (run npm run openapi:generate)", () => {
    const committed = JSON.parse(
      readFileSync(join(process.cwd(), "openapi.json"), "utf-8"),
    );

    expect(app.swagger()).toEqual(committed);
  });

  it("documents exactly the 7 data endpoints", () => {
    const document = app.swagger() as { paths: Record<string, unknown> };

    expect(Object.keys(document.paths)).toEqual([
      "/api/data/homepage",
      "/api/data/analytics",
      "/api/data/orders",
      "/api/data/customers",
      "/api/data/products",
      "/api/data/events",
      "/api/data/notifications",
    ]);
  });
});
