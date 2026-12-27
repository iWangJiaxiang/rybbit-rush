import { createClient } from "@clickhouse/client";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { parseFunnelConfiguration } from "./funnelConfiguration.js";
import { buildFunnelSummaryQuery, readFunnelSummaries, SummaryFunnel } from "./funnelProgress.js";
import { buildFunnelStepSessionsQuery } from "./getFunnelStepSessions.js";

vi.mock("../../../db/clickhouse/clickhouse.js", () => ({ clickhouse: {} }));
vi.mock("../../../db/postgres/postgres.js", () => ({ db: {} }));

const period = { filters: "", start_date: "2026-09-01", end_date: "2026-09-02", time_zone: "UTC" };
const campaign = JSON.stringify([{ parameter: "utm_campaign", type: "equals", value: ["launch"] }]);
const funnel: SummaryFunnel = {
  id: 1,
  configuration: { scope: "identified_user", conversionWindowMinutes: 60 },
  steps: [
    { type: "page", value: "/start" },
    { type: "page", value: "/cart" },
    { type: "page", value: "/paid" },
  ],
};

it("accepts legacy session definitions and rejects invalid windows", () => {
  expect(parseFunnelConfiguration({})).toEqual({ scope: "session" });
  expect(parseFunnelConfiguration(undefined)).toEqual({ scope: "session" });
  expect(parseFunnelConfiguration({ scope: "device" })).toBeNull();
  for (const conversionWindowMinutes of [0, 1.5, "60", undefined, 525601]) {
    expect(parseFunnelConfiguration({ scope: "identified_user", conversionWindowMinutes })).toBeNull();
  }
});

// Read-only fixtures. Ann returns exactly at the deadline. Bob re-enters
// before converting 1 ms late. Cy has a tie, a different site and a late event.
const fixture = `WITH events AS (
  SELECT *, toDateTime(timestamp_ms) AS timestamp, 'pageview' AS type, '' AS event_name,
    map('utm_campaign', campaign) AS url_parameters, session_id AS user_id,
    '' AS country, '' AS region, '' AS city, '' AS language, '' AS device_type, '' AS browser,
    '' AS browser_version, '' AS operating_system, '' AS operating_system_version,
    0 AS screen_width, 0 AS screen_height, '' AS referrer, 'Direct' AS channel,
    '' AS hostname, '' AS page_title, '' AS querystring, '' AS ip, 0 AS lat, 0 AS lon, '' AS tag
  FROM values(
    'site_id Int32, identified_user_id String, session_id String, timestamp_ms DateTime64(3), pathname String, campaign String',
    (1, 'ann', 'a1', '2026-09-01 23:30:00', '/start', 'launch'),
    (1, 'ann', 'a2', '2026-09-02 00:15:00', '/cart', ''),
    (1, 'ann', 'a3', '2026-09-02 00:30:00', '/paid', ''),
    (1, 'bob', 'b1', '2026-09-01 00:00:00', '/start', 'launch'),
    (1, 'bob', 'b2', '2026-09-01 00:30:00', '/start', ''),
    (1, 'bob', 'b2', '2026-09-01 00:45:00', '/cart', ''),
    (1, 'bob', 'b2', '2026-09-01 01:00:00.001', '/paid', ''),
    (1, 'cy', 'c1', '2026-09-02 23:59:59', '/start', ''),
    (1, 'cy', 'c1', '2026-09-02 23:59:59', '/cart', ''),
    (2, 'cy', 'c2', '2026-09-02 23:59:59.001', '/cart', ''),
    (1, 'cy', 'c3', '2026-09-03 00:00:00', '/cart', ''),
    (1, '', 'anon', '2026-09-02 10:00:00', '/start', ''),
    (1, '', 'anon', '2026-09-02 10:00:01', '/cart', '')
  )
),`;

describe.skipIf(!process.env.CLICKHOUSE_TEST_URL)("identified funnels in ClickHouse", () => {
  let client: ReturnType<typeof createClient>;

  beforeAll(() => {
    client = createClient({
      url: process.env.CLICKHOUSE_TEST_URL,
      username: process.env.CLICKHOUSE_TEST_USER || "default",
      password: process.env.CLICKHOUSE_TEST_PASSWORD || "",
      clickhouse_settings: { readonly: "2", output_format_json_quote_64bit_integers: 0 },
    });
  });

  afterAll(() => client.close());

  async function run(query: string) {
    const result = await client.query({
      query: query
        .replace(/^\s*WITH\b/, fixture)
        .replace(
          /FROM session_replay_metadata_v2\s+FINAL/,
          "FROM (SELECT 1 AS site_id, 'a3' AS session_id, 3 AS event_count)"
        ),
      query_params: { siteId: 1, limit: 10, offset: 0 },
      format: "JSONEachRow",
    });
    return result.json<Record<string, unknown>>();
  }

  it("counts each user once with independent inclusive windows and keeps session counts unchanged", async () => {
    const longer: SummaryFunnel = {
      ...funnel,
      id: 2,
      configuration: { scope: "identified_user", conversionWindowMinutes: 61 },
    };
    const [row] = await run(buildFunnelSummaryQuery(period, 1, [funnel, longer]));
    const [hour, extended] = readFunnelSummaries(row, [funnel, longer]);
    expect(row.users_entered_any).toBe(3);
    expect(hour.steps.map(step => step.users)).toEqual([3, 2, 1]);
    expect(hour.median_seconds_to_convert).toBe(3600);
    expect(extended.steps.map(step => step.users)).toEqual([3, 2, 2]);

    const [sessions] = await run(buildFunnelSummaryQuery(period, 1, [{ id: 3, steps: funnel.steps }]));
    expect(sessions).toMatchObject({ f0_sessions0: 5, f0_sessions1: 2, f0_sessions2: 1 });
  });

  it("filters the entry session and drills into the matching visit for each user", async () => {
    const filtered = { ...period, filters: campaign };
    const [row] = await run(buildFunnelSummaryQuery(filtered, 1, [funnel]));
    expect(row).toMatchObject({ f0_users0: 2, f0_users1: 2, f0_users2: 1 });

    async function visits(step: number, mode: "reached" | "dropped", replays_only = "false") {
      const query = { ...filtered, mode, page: 1, replays_only };
      const rows = await run(buildFunnelStepSessionsQuery(query, 1, funnel.steps, step, funnel.configuration));
      return rows.map(row => row.session_id).sort();
    }
    expect(await visits(1, "reached")).toEqual(["a1", "b1"]);
    expect(await visits(2, "dropped")).toEqual(["b2"]);
    expect(await visits(3, "reached", "true")).toEqual(["a3"]);
    expect(await visits(2, "reached", "true")).toEqual([]);
  });
});
