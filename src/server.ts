import "dotenv/config";

import compress from "@fastify/compress";
import cors from "@fastify/cors";
import helmet from "@fastify/helmet";
import rateLimit from "@fastify/rate-limit";
import Fastify from "fastify";
import { existsSync, readFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

import { auth } from "./auth.js";
import { validateEnv } from "./config.js";
import { prisma } from "./db.js";
import {
  DATA_PREFIX,
  DOCS_PREFIX,
  registerApiDocs,
} from "./plugins/apiDocs.js";
import { dataRoutes } from "./routes/data.js";

/** Get package.json for version info (used in health endpoint) */
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const packageJsonPath = existsSync(join(__dirname, "../../package.json"))
  ? join(__dirname, "../../package.json")
  : join(__dirname, "../package.json");
const packageJson = JSON.parse(readFileSync(packageJsonPath, "utf-8"));

/**
 * Build and configure Fastify application
 * Separated from listen() to enable testing via inject()
 */
export const buildApp = async () => {
  /** Validate environment variables before starting */
  validateEnv();

  const fastify = Fastify({
    logger: {
      level: "info",
    },
  });

  /**
   * Security: Helmet headers (XSS, clickjacking protection)
   * CSP disabled in dev for Swagger UI, enabled in production
   */
  await fastify.register(helmet, {
    contentSecurityPolicy: process.env.NODE_ENV === "production",
    global: true,
  });

  /** Performance: Response compression (gzip/deflate) */
  await fastify.register(compress, {
    global: true,
    encodings: ["gzip", "deflate"],
  });

  /** Security: Rate limiting to prevent DOS attacks */
  await fastify.register(rateLimit, {
    max: process.env.NODE_ENV === "production" ? 100 : 1000, // 100 req/min in prod
    timeWindow: "1 minute",
    errorResponseBuilder: (_req, context) => ({
      statusCode: 429,
      error: "Too Many Requests",
      message: `Rate limit exceeded. Try again in ${context.after}`,
    }),
  });

  /** CORS configuration - dynamic origins in production, localhost in dev */
  await fastify.register(cors, {
    origin:
      process.env.NODE_ENV === "production"
        ? (process.env.ALLOWED_ORIGINS || "")
            .split(",")
            .filter((o) => o.trim().length > 0)
        : [
            "http://localhost:3000",
            "http://localhost:4000",
            "http://localhost:5004",
          ],
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
    maxAge: 86400, // Cache preflight requests for 24 hours
  });

  /** Prevent caching of auth responses (tokens, session data) */
  fastify.addHook("onSend", async (request, reply) => {
    if (request.url.startsWith("/api/auth/")) {
      reply.header("Cache-Control", "no-store, no-cache, must-revalidate");
      reply.header("Pragma", "no-cache");
    }
  });

  /**
   * Better Auth endpoint
   * Converts Fastify request to Fetch API Request (required by Better Auth)
   */
  fastify.all("/api/auth/*", async (request, reply) => {
    try {
      // Construct full URL
      const url = new URL(request.url, `http://${request.headers.host}`);

      // Convert Fastify headers to standard Headers object
      const headers = new Headers();
      Object.entries(request.headers).forEach(([key, value]) => {
        if (value) headers.append(key, value.toString());
      });

      // Create Fetch API-compatible request
      const req = new Request(url.toString(), {
        method: request.method,
        headers,
        body: request.body ? JSON.stringify(request.body) : undefined,
      });

      // Process authentication request
      const response = await auth.handler(req);

      // Forward response to client
      reply.status(response.status);
      response.headers.forEach((value, key) => reply.header(key, value));
      return reply.send(response.body ? await response.text() : null);
    } catch (error) {
      fastify.log.error({ err: error }, "Better Auth Error");
      return reply.status(500).send({
        error: "Internal authentication error",
        code: "AUTH_FAILURE",
      });
    }
  });

  /** OpenAPI document for the data API, Swagger UI outside production */
  await registerApiDocs(fastify, packageJson.version);

  /** REST data API, every route requires a session */
  await fastify.register(dataRoutes, { prefix: DATA_PREFIX });

  /**
   * Health check endpoint
   * Returns full diagnostics in dev, minimal status in production
   */
  fastify.get("/health", async (_request, reply) => {
    const startTime = Date.now();

    // Check database connection
    let dbStatus = "healthy";
    let dbResponseTime = 0;
    let dbError = null;
    try {
      const dbStart = Date.now();
      await prisma.$queryRaw`SELECT 1`;
      dbResponseTime = Date.now() - dbStart;
    } catch (error) {
      dbStatus = "unhealthy";
      dbError = error instanceof Error ? error.message : "Unknown error";
      fastify.log.error({ err: error }, "Database health check failed");
    }

    // Calculate uptime
    const uptime = process.uptime();

    // Memory usage with percentage
    const memoryUsage = process.memoryUsage();
    const heapUsedPercent = Math.round(
      (memoryUsage.heapUsed / memoryUsage.heapTotal) * 100,
    );
    const memoryUsageMB = {
      rss: Math.round(memoryUsage.rss / 1024 / 1024),
      heapTotal: Math.round(memoryUsage.heapTotal / 1024 / 1024),
      heapUsed: Math.round(memoryUsage.heapUsed / 1024 / 1024),
      heapUsedPercent: `${heapUsedPercent}%`,
      external: Math.round(memoryUsage.external / 1024 / 1024),
      arrayBuffers: Math.round(memoryUsage.arrayBuffers / 1024 / 1024),
    };

    // CPU usage (in microseconds)
    const cpuUsage = process.cpuUsage();
    const cpuUsageMs = {
      user: Math.round(cpuUsage.user / 1000), // Convert to milliseconds
      system: Math.round(cpuUsage.system / 1000),
      total: Math.round((cpuUsage.user + cpuUsage.system) / 1000),
    };

    const totalResponseTime = Date.now() - startTime;
    const isHealthy = dbStatus === "healthy";
    const isReady = isHealthy; // Ready to serve traffic only if DB is healthy

    const healthData = {
      status: isHealthy ? "healthy" : "degraded",
      ready: isReady,
      alive: true, // Process is alive since it's responding
      timestamp: new Date().toISOString(),

      version: {
        api: packageJson.version,
        name: packageJson.name,
        node: process.version,
      },

      uptime: {
        seconds: Math.round(uptime),
        human: `${Math.floor(uptime / 3600)}h ${Math.floor((uptime % 3600) / 60)}m ${Math.floor(uptime % 60)}s`,
      },

      database: {
        status: dbStatus,
        responseTime: `${dbResponseTime}ms`,
        ...(dbError && { error: dbError }),
      },

      memory: {
        usage: memoryUsageMB,
        unit: "MB",
      },

      cpu: {
        usage: cpuUsageMs,
        unit: "milliseconds",
      },

      process: {
        pid: process.pid,
        platform: process.platform,
        arch: process.arch,
        environment: process.env.NODE_ENV || "development",
      },

      endpoints: {
        data: `${DATA_PREFIX}/*`,
        auth: "/api/auth/*",
        health: "/health",
        docs: DOCS_PREFIX,
      },

      responseTime: `${totalResponseTime}ms`,
    };

    const statusCode = isHealthy ? 200 : 503;

    // Production: minimal response for load balancers (no internals exposed)
    if (process.env.NODE_ENV === "production") {
      return reply.status(statusCode).send({
        status: isHealthy ? "healthy" : "degraded",
        ready: isReady,
      });
    }

    // Development: full diagnostics
    return reply.status(statusCode).send(healthData);
  });

  return fastify;
};

/** Start server (only when run directly, not when imported for testing) */
const isDirectRun =
  process.argv[1] &&
  (process.argv[1].endsWith("server.js") ||
    process.argv[1].endsWith("server.ts"));

if (isDirectRun) {
  const fastify = await buildApp();

  /** Graceful shutdown on SIGINT/SIGTERM */
  const signals = ["SIGINT", "SIGTERM"];
  signals.forEach((signal) => {
    process.on(signal, async () => {
      fastify.log.info(`Received ${signal}, closing server...`);
      await fastify.close();
      process.exit(0);
    });
  });

  /** Start server */
  const PORT = Number(process.env.PORT) || 4000;
  const HOST = process.env.HOST || "0.0.0.0";

  try {
    await fastify.listen({ port: PORT, host: HOST });
    console.log("🚀 Nellavio Backend (Fastify) started");
    console.log(`📊 REST API: http://localhost:${PORT}${DATA_PREFIX}`);
    console.log(`🔐 Better Auth endpoint: http://localhost:${PORT}/api/auth/*`);
    console.log(`💚 Health check: http://localhost:${PORT}/health`);
    if (process.env.NODE_ENV !== "production") {
      console.log(`📖 API docs: http://localhost:${PORT}${DOCS_PREFIX}`);
    }
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
}
