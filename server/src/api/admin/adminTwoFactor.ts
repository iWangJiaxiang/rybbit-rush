import { and, eq, like, or } from "drizzle-orm";
import { FastifyReply, FastifyRequest } from "fastify";

import { db } from "../../db/postgres/postgres.js";
import { session, twoFactor, user, verification } from "../../db/postgres/schema.js";
import { TRUSTED_DEVICE_IDENTIFIER_PATTERN } from "../../lib/twoFactor.js";

export async function resetAdminUserTwoFactor(
  request: FastifyRequest<{ Params: { userId: string } }>,
  reply: FastifyReply
) {
  const { userId } = request.params;
  if (!request.user || request.user.id === userId) {
    return reply.status(403).send({ error: "Use Account settings to manage your own two-factor authentication" });
  }
  try {
    const target = await db.transaction(async tx => {
      const [updated] = await tx
        .update(user)
        .set({ twoFactorEnabled: false })
        // Protect other administrators and incomplete setups. Check eligibility
        // in the update itself so a concurrent role change cannot go unnoticed.
        .where(and(eq(user.id, userId), eq(user.role, "user"), eq(user.twoFactorEnabled, true)))
        .returning({ id: user.id });
      if (!updated) return null;
      await tx.delete(session).where(eq(session.userId, userId));
      await tx.delete(twoFactor).where(eq(twoFactor.userId, userId));
      await tx
        .delete(verification)
        .where(
          and(
            eq(verification.value, userId),
            or(like(verification.identifier, TRUSTED_DEVICE_IDENTIFIER_PATTERN), like(verification.identifier, "2fa-%"))
          )
        );
      return updated;
    });
    if (!target) {
      return reply.status(404).send({ error: "No active two-factor enrollment found" });
    }
    request.log.info({ userId, adminId: request.user.id }, "Admin reset two-factor authentication");
    return reply.send({ success: true });
  } catch (error) {
    request.log.error({ err: error, userId }, "Failed to reset two-factor authentication");
    return reply.status(500).send({ error: "Failed to reset two-factor authentication" });
  }
}
