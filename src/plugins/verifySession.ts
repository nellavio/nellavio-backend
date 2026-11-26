import { fromNodeHeaders } from "better-auth/node";
import { FastifyReply, FastifyRequest } from "fastify";

import { auth } from "../auth.js";

export type BetterAuthSession = Awaited<ReturnType<typeof auth.api.getSession>>;

declare module "fastify" {
  interface FastifyRequest {
    session: BetterAuthSession;
  }
}

export const verifySession = async (
  request: FastifyRequest,
  reply: FastifyReply,
) => {
  let session: BetterAuthSession = null;

  try {
    session = await auth.api.getSession({
      headers: fromNodeHeaders(request.headers),
    });
  } catch (error) {
    request.log.error({ err: error }, "Session extraction failed");
  }

  if (!session) {
    return reply.code(401).send({
      statusCode: 401,
      error: "Unauthorized",
      message: "Not authenticated",
      code: "UNAUTHENTICATED",
    });
  }

  request.session = session;
};
