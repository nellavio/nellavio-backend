import { z } from "zod";

export const errorResponseSchema = z.object({
  statusCode: z.int(),
  error: z.string(),
  message: z.string(),
  code: z.string().optional(),
});
