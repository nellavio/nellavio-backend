import swagger from "@fastify/swagger";
import swaggerUi from "@fastify/swagger-ui";
import { createJsonSchemaTransform } from "@fastify/type-provider-zod";
import { FastifyInstance } from "fastify";

export const DATA_PREFIX = "/api/data";
export const DOCS_PREFIX = "/docs";

/**
 * Zod emits safe-integer bounds for z.int(), which Swagger UI shows as example values.
 */
const jsonSchemaTransform = createJsonSchemaTransform({
  zodToJsonConfig: {
    override: ({ jsonSchema }) => {
      if (jsonSchema.type !== "integer") {
        return;
      }
      if (jsonSchema.minimum === Number.MIN_SAFE_INTEGER) {
        delete jsonSchema.minimum;
      }
      if (jsonSchema.maximum === Number.MAX_SAFE_INTEGER) {
        delete jsonSchema.maximum;
      }
    },
  },
});

type SwaggerTransformInput = Parameters<typeof jsonSchemaTransform>[0];

const dataOnlyTransform = (input: SwaggerTransformInput) =>
  input.url.startsWith(`${DATA_PREFIX}/`)
    ? jsonSchemaTransform(input)
    : { schema: { hide: true }, url: input.url };

export const registerApiDocs = async (
  fastify: FastifyInstance,
  version: string,
) => {
  await fastify.register(swagger, {
    openapi: {
      openapi: "3.1.0",
      info: {
        title: "Nellavio Backend API",
        description:
          "REST API for the Nellavio dashboard. Every endpoint requires a session cookie issued by /api/auth.",
        version,
      },
    },
    transform: dataOnlyTransform,
  });

  if (process.env.NODE_ENV !== "production") {
    await fastify.register(swaggerUi, { routePrefix: DOCS_PREFIX });
  }
};
