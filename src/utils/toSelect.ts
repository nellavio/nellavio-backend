import { z } from "zod";

/**
 * Builds a Prisma `select` from a Zod object schema,
 * so the database query reads exactly the fields the response exposes.
 */
export const toSelect = <T extends z.ZodRawShape>(schema: z.ZodObject<T>) =>
  Object.fromEntries(Object.keys(schema.shape).map((key) => [key, true])) as {
    [K in keyof T]: true;
  };
