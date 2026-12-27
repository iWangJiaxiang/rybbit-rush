import { FastifyReply, FastifyRequest } from "fastify";
import { z } from "zod";
import { analyticsRoute, runAnalyticsQuery } from "./utils/analyticsQuery.js";
import { effectiveUserId } from "./utils/effectiveUserId.js";

interface GetLiveUsercountRequest {
  Params: { siteId: string };
  Querystring: { minutes?: string };
}

// Both arguments are bound as Int32 parameters in ClickHouse.
const positiveInt32 = z.coerce.number().int().positive().max(2_147_483_647);

// Counts people, not sessions: the label is "users online", and a visitor whose
// session lapses and restarts inside the window is one person, not two.
export const buildLiveUsercountQuery = () =>
  `SELECT COUNT(DISTINCT ${effectiveUserId()}) AS count FROM events WHERE timestamp > now() - interval {minutes:Int32} minute AND site_id = {siteId:Int32}`;

export const getLiveUsercount = analyticsRoute<GetLiveUsercountRequest>(
  "live user count",
  async (req: FastifyRequest<GetLiveUsercountRequest>, res: FastifyReply) => {
    const siteId = positiveInt32.safeParse(req.params.siteId);
    const minutes = positiveInt32.safeParse(req.query.minutes ?? 5);
    if (!siteId.success || !minutes.success) {
      return res.status(400).send({ error: "Site ID and minutes must be positive integers" });
    }

    const result = await runAnalyticsQuery<{ count: number }>({
      query: buildLiveUsercountQuery(),
      params: {
        siteId: siteId.data,
        minutes: minutes.data,
      },
    });

    return res.send({ count: result[0]?.count ?? 0 });
  }
);
