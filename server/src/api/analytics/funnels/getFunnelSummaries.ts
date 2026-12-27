import { FilterParams } from "@rybbit/shared";
import { eq } from "drizzle-orm";
import { FastifyReply, FastifyRequest } from "fastify";
import { db } from "../../../db/postgres/postgres.js";
import { funnels as funnelsTable } from "../../../db/postgres/schema.js";
import { analyticsRoute, runAnalyticsQuery } from "../utils/analyticsQuery.js";
import { parseFunnelConfiguration } from "./funnelConfiguration.js";
import { parseFunnelSteps } from "./funnelSteps.js";
import {
  buildFunnelSummaryQuery,
  FunnelSummary,
  readFunnelSummaries,
  SummaryFunnel,
  toCount,
} from "./funnelProgress.js";

export {
  buildFunnelSummaryQuery,
  readFunnelSummaries,
  type FunnelSummary,
  type SummaryFunnel,
} from "./funnelProgress.js";

/** Cap the number of aggregates across both counting scopes, oldest first. */
export const MAX_SUMMARY_FUNNELS = 50;

export interface FunnelSummariesResponse {
  /** Distinct sessions that reached the first step of at least one summarised funnel. */
  sessions_entered_any: number;
  users_entered_any?: number;
  funnels: FunnelSummary[];
  /** True when the site has more saved funnels than one summary covers. */
  truncated: boolean;
}

/** The saved funnels a summary can be computed for: at least two well-formed steps. */
export function parseSavedFunnels(records: { reportId: number; data: unknown }[]): SummaryFunnel[] {
  const funnels: SummaryFunnel[] = [];
  for (const record of records) {
    const data = record.data as { steps?: unknown; configuration?: unknown } | null;
    const steps = parseFunnelSteps(data?.steps);
    // Historical configuration fields predate the scope selector.
    const saved = data?.configuration;
    const configuration = parseFunnelConfiguration(
      saved && typeof saved === "object" && "scope" in saved ? saved : undefined
    );
    if (!steps || !configuration) continue;
    funnels.push({
      id: record.reportId,
      steps,
      ...(configuration.scope === "identified_user" && { configuration }),
    });
  }
  return funnels;
}

export interface GetFunnelSummariesRequest {
  Params: {
    siteId: string;
  };
  Querystring: FilterParams<{}>;
}

/**
 * Step counts and step-to-step medians for the saved funnels of a site over the
 * requested window. The funnels page calls it once for the selected period and
 * once for the comparison period.
 */
export const getFunnelSummaries = analyticsRoute<GetFunnelSummariesRequest>(
  "funnel summaries",
  async (req: FastifyRequest<GetFunnelSummariesRequest>, res: FastifyReply) => {
    const siteId = Number(req.params.siteId);

    const records = await db
      .select({ reportId: funnelsTable.reportId, data: funnelsTable.data })
      .from(funnelsTable)
      .where(eq(funnelsTable.siteId, siteId))
      .orderBy(funnelsTable.createdAt)
      .limit(MAX_SUMMARY_FUNNELS + 1);

    const truncated = records.length > MAX_SUMMARY_FUNNELS;
    const funnels = parseSavedFunnels(records.slice(0, MAX_SUMMARY_FUNNELS));

    const sessionFunnels = funnels.filter(funnel => funnel.configuration?.scope !== "identified_user");
    const userFunnels = funnels.filter(funnel => funnel.configuration?.scope === "identified_user");

    async function summarize(group: SummaryFunnel[]) {
      if (group.length === 0) return { entered: 0, summaries: [] };
      const [row] = await runAnalyticsQuery<Record<string, unknown>>({
        query: buildFunnelSummaryQuery(req.query, siteId, group),
        params: { siteId },
      });
      return {
        entered: toCount(row?.sessions_entered_any ?? row?.users_entered_any),
        summaries: readFunnelSummaries(row, group),
      };
    }

    const [sessions, users] = await Promise.all([summarize(sessionFunnels), summarize(userFunnels)]);
    const summaries = new Map([...sessions.summaries, ...users.summaries].map(summary => [summary.funnel_id, summary]));
    const data: FunnelSummariesResponse = {
      sessions_entered_any: sessions.entered,
      ...(userFunnels.length > 0 && { users_entered_any: users.entered }),
      funnels: funnels.map(funnel => summaries.get(funnel.id)!),
      truncated,
    };
    return res.send({ data });
  }
);
