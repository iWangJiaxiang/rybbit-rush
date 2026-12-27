import { FilterParams, FunnelConfiguration, FunnelStepCount } from "@rybbit/shared";
import { buildFilteredSessionsCTE } from "../utils/sessionFilters.js";
import { getTimeStatement } from "../utils/timeWindow.js";
import { buildFunnelStepCondition, FunnelStep } from "./funnelSteps.js";

export interface SummaryFunnel {
  id: number;
  steps: FunnelStep[];
  configuration?: FunnelConfiguration;
}

export interface FunnelSummary {
  funnel_id: number;
  configuration?: FunnelConfiguration;
  steps: (FunnelStepCount & { median_seconds_to_next: number | null })[];
  median_seconds_to_convert: number | null;
}

const EVENT_MS = "toUnixTimestamp64Milli(timestamp_ms)";

// One scan per scope. Collect shared conditions once, then walk each funnel
// independently so different windows can reuse the same event timestamps.
export function buildFunnelProgress(query: FilterParams<{}>, siteId: number, funnels: SummaryFunnel[]) {
  const byUser = funnels[0].configuration?.scope === "identified_user";
  if (funnels.some(funnel => (funnel.configuration?.scope === "identified_user") !== byUser)) {
    throw new Error("Funnel progress requires a single counting scope");
  }
  const identity = byUser ? "identified_user_id" : "session_id";
  const timeStatement = getTimeStatement(query);
  const filteredSessionsCTE = buildFilteredSessionsCTE(query.filters, siteId, timeStatement);

  const conditions: string[] = [];
  const conditionIndex = (step: FunnelStep) => {
    const condition = buildFunnelStepCondition(step);
    const existing = conditions.indexOf(condition);
    return existing === -1 ? conditions.push(condition) - 1 : existing;
  };

  // The earliest match is all a first step needs; later steps need every match.
  const firstStepConditions = new Set<number>();
  const laterStepConditions = new Set<number>();
  const funnelConditions = funnels.map(funnel =>
    funnel.steps.map((step, stepIndex) => {
      const index = conditionIndex(step);
      (stepIndex === 0 ? firstStepConditions : laterStepConditions).add(index);
      return index;
    })
  );

  // A campaign qualifies the entry session. A subsequent direct visit can
  // still complete the funnel, subject to its own step conditions.
  const entryFilter =
    byUser && filteredSessionsCTE ? " AND events.session_id IN (SELECT session_id FROM FilteredSessions)" : "";
  const aggregates = conditions.flatMap((condition, index) => [
    ...(firstStepConditions.has(index) ? [`minIf(${EVENT_MS}, ${condition}${entryFilter}) AS first_${index}`] : []),
    ...(laterStepConditions.has(index) ? [`groupArrayIf(${EVENT_MS}, ${condition}) AS all_${index}`] : []),
  ]);

  // Zero indicates a step that was never reached. The inclusive deadline
  // always starts at the first qualifying entry, even after another visit.
  const stepTimes = funnelConditions.flatMap((stepConditions, funnel) => {
    const configuration = funnels[funnel].configuration;
    const deadline =
      configuration?.scope === "identified_user"
        ? ` AND x <= f${funnel}_t0 + ${configuration.conversionWindowMinutes * 60_000}`
        : "";
    return stepConditions.map((condition, step) => {
      const time = `f${funnel}_t${step}`;
      if (step === 0) return `first_${condition} AS ${time}`;
      const previous = `f${funnel}_t${step - 1}`;
      return `if(${previous} = 0, 0, arrayMin(arrayFilter(x -> x > ${previous}${deadline}, all_${condition}))) AS ${time}`;
    });
  });

  const ctes = `
    ${filteredSessionsCTE ? `${filteredSessionsCTE},` : ""}
    SessionSteps AS (
      SELECT
        ${identity},
        ${aggregates.join(",\n        ")}
      FROM events
      ${filteredSessionsCTE && !byUser ? "INNER JOIN FilteredSessions USING (session_id)" : ""}
      WHERE
        site_id = {siteId:Int32}
        ${timeStatement}
        ${byUser ? "AND notEmpty(trimBoth(identified_user_id))" : ""}
        AND (${conditions.map(condition => `(${condition})`).join("\n          OR ")})
      GROUP BY ${identity}
    ),
    SessionFunnels AS (
      SELECT
        ${identity},
        ${stepTimes.join(",\n        ")}
      FROM SessionSteps
    )`;
  return { ctes, entryFilter, countName: byUser ? "users" : "sessions" };
}

export function buildFunnelSummaryQuery(query: FilterParams<{}>, siteId: number, funnels: SummaryFunnel[]) {
  const { ctes, countName } = buildFunnelProgress(query, siteId, funnels);
  const totals = funnels.flatMap(({ steps }, funnel) => {
    const lastStep = steps.length - 1;
    return [
      ...steps.map((_, step) => `countIf(f${funnel}_t${step} > 0) AS f${funnel}_${countName}${step}`),
      ...steps
        .slice(1)
        .map(
          (_, step) =>
            `quantileIf(0.5)(f${funnel}_t${step + 1} - f${funnel}_t${step}, f${funnel}_t${step + 1} > 0) AS f${funnel}_median${step}`
        ),
      `quantileIf(0.5)(f${funnel}_t${lastStep} - f${funnel}_t0, f${funnel}_t${lastStep} > 0) AS f${funnel}_median_total`,
    ];
  });

  return `
    WITH ${ctes}
    SELECT
      ${totals.join(",\n      ")},
      countIf(${funnels.map((_, funnel) => `f${funnel}_t0 > 0`).join(" OR ")}) AS ${countName}_entered_any
    FROM SessionFunnels
    `;
}

export const toCount = (value: unknown) => (typeof value === "number" && Number.isFinite(value) ? value : 0);

// An empty median is NaN in ClickHouse, which JSON carries as null.
const toSeconds = (value: unknown) =>
  typeof value === "number" && Number.isFinite(value) ? Math.round(value) / 1000 : null;

/** Reads the query's single wide row back into one summary per funnel. */
export function readFunnelSummaries(
  row: Record<string, unknown> | undefined,
  funnels: SummaryFunnel[]
): FunnelSummary[] {
  return funnels.map((funnel, index) => ({
    funnel_id: funnel.id,
    ...(funnel.configuration && { configuration: funnel.configuration }),
    steps: funnel.steps.map((_, step) => ({
      ...(funnel.configuration?.scope === "identified_user"
        ? { users: toCount(row?.[`f${index}_users${step}`]) }
        : { sessions: toCount(row?.[`f${index}_sessions${step}`]) }),
      median_seconds_to_next: step < funnel.steps.length - 1 ? toSeconds(row?.[`f${index}_median${step}`]) : null,
    })),
    median_seconds_to_convert: toSeconds(row?.[`f${index}_median_total`]),
  }));
}
