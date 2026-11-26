import {
  FastifyPluginAsyncZod,
  serializerCompiler,
  validatorCompiler,
} from "@fastify/type-provider-zod";
import { z } from "zod";

import { prisma } from "../db.js";
import { registerDataErrorHandler } from "../plugins/errorHandler.js";
import { verifySession } from "../plugins/verifySession.js";
import { analyticsSchema } from "../schemas/analytics.js";
import { errorResponseSchema } from "../schemas/error.js";
import { homepageSchema } from "../schemas/homepage.js";
import {
  customerSchema,
  eventSchema,
  notificationSchema,
  orderSchema,
  productSchema,
} from "../schemas/lists.js";
import { getAnalytics } from "../services/analytics.js";
import { getHomepage } from "../services/homepage.js";
import { toSelect } from "../utils/toSelect.js";

const buildSchema = <T extends z.ZodType>(summary: string, response: T) => ({
  tags: ["data"],
  summary,
  response: {
    200: response,
    401: errorResponseSchema,
    500: errorResponseSchema,
  },
});

export const dataRoutes: FastifyPluginAsyncZod = async (fastify) => {
  fastify.setValidatorCompiler(validatorCompiler);
  fastify.setSerializerCompiler(serializerCompiler);
  registerDataErrorHandler(fastify);

  fastify.decorateRequest("session", null);
  fastify.addHook("preHandler", verifySession);

  fastify.addHook("onSend", async (_request, reply) => {
    reply.header("Cache-Control", "private, no-store");
  });

  fastify.get(
    "/homepage",
    { schema: buildSchema("Homepage dashboard data", homepageSchema) },
    () => getHomepage(),
  );

  fastify.get(
    "/analytics",
    { schema: buildSchema("Analytics dashboard data", analyticsSchema) },
    () => getAnalytics(),
  );

  fastify.get(
    "/orders",
    { schema: buildSchema("List of orders", z.array(orderSchema)) },
    () => prisma.order.findMany({ select: toSelect(orderSchema) }),
  );

  fastify.get(
    "/customers",
    { schema: buildSchema("List of customers", z.array(customerSchema)) },
    () => prisma.customer.findMany({ select: toSelect(customerSchema) }),
  );

  fastify.get(
    "/products",
    { schema: buildSchema("List of products", z.array(productSchema)) },
    () => prisma.product.findMany({ select: toSelect(productSchema) }),
  );

  fastify.get(
    "/events",
    { schema: buildSchema("List of calendar events", z.array(eventSchema)) },
    () => prisma.event.findMany({ select: toSelect(eventSchema) }),
  );

  fastify.get(
    "/notifications",
    {
      schema: buildSchema("List of notifications", z.array(notificationSchema)),
    },
    () =>
      prisma.notification.findMany({ select: toSelect(notificationSchema) }),
  );
};
