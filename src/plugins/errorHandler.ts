import { FastifyError, FastifyInstance } from "fastify";
import { STATUS_CODES } from "http";

/**
 * Errors below 500 (validation, 401, 429) are sent unchanged, so Fastify
 * keeps its default shape. Server errors are logged in full and masked in production.
 */
export const registerDataErrorHandler = (fastify: FastifyInstance) => {
  fastify.setErrorHandler((error: FastifyError, request, reply) => {
    const statusCode =
      error.statusCode && error.statusCode >= 400 ? error.statusCode : 500;

    if (statusCode < 500) {
      return reply.code(statusCode).send(error);
    }

    request.log.error({ err: error }, "Data route error");

    const isProduction = process.env.NODE_ENV === "production";

    return reply.code(statusCode).send({
      statusCode,
      error: STATUS_CODES[statusCode] ?? "Internal Server Error",
      message: isProduction ? "Internal server error" : error.message,
      ...(!isProduction && error.code && { code: error.code }),
    });
  });
};
