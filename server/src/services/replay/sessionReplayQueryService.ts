import { clickhouse } from "../../db/clickhouse/clickhouse.js";
import {
  SessionReplayMetadata,
  SessionReplayListItem,
  GetSessionReplayEventsResponse,
} from "../../types/sessionReplay.js";
import { processResults } from "../../api/analytics/utils/utils.js";
import { getTimeStatement } from "../../api/analytics/utils/timeWindow.js";
import { FilterParams } from "@rybbit/shared";
import { replayStorage } from "../storage/replayStorage.js";
import { deleteReplayObjects } from "./deleteReplayObjects.js";
import { getFilterStatement } from "../../api/analytics/utils/getFilterStatement.js";
import { matchesUser } from "../../api/analytics/utils/effectiveUserId.js";

/**
 * Service responsible for querying/retrieving session replay data
 * Handles listing sessions and getting replay events
 */
const DURATION_MS = `dateDiff('millisecond', start_time, end_time)`;

// SELECT * is not usable against an aggregating table: it would return the raw
// per-batch columns and omit the derived duration. List what readers consume.
const METADATA_COLUMNS = `
  site_id,
  session_id,
  user_id,
  identified_user_id,
  start_time,
  end_time,
  ${DURATION_MS} AS duration_ms,
  event_count,
  compressed_size_bytes,
  page_url,
  country,
  region,
  city,
  lat,
  lon,
  browser,
  browser_version,
  operating_system,
  operating_system_version,
  language,
  screen_width,
  screen_height,
  device_type,
  channel,
  hostname,
  referrer,
  has_replay_data
`;

export class SessionReplayQueryService {
  async getSessionReplayList(
    siteId: number,
    options: FilterParams<{
      limit?: number;
      offset?: number;
      userId?: string;
      minDuration?: number;
    }>
  ): Promise<SessionReplayListItem[]> {
    const { limit = 50, offset = 0, userId, minDuration } = options;

    const timeStatement = getTimeStatement(options, "start_time");

    const filterStatement = getFilterStatement(options.filters || "");

    let whereConditions = [`site_id = {siteId:UInt16}`];
    const queryParams: any = { siteId, limit, offset };

    if (userId) {
      whereConditions.push(matchesUser("{userId:String}"));
      queryParams.userId = userId;
    }

    if (minDuration !== undefined) {
      // Derived from the merged bounds rather than stored: each batch only
      // knows its own slice of the session, so duration is only meaningful
      // after FINAL has combined them.
      whereConditions.push(`${DURATION_MS} >= {minDuration:UInt32}`);
      queryParams.minDuration = minDuration * 1000; // Convert seconds to milliseconds
    }

    // Build the base query for session IDs that have replay events
    let sessionIdsSubquery = `
      SELECT DISTINCT session_id
      FROM session_replay_events
      WHERE site_id = {siteId:UInt16} AND event_type = '2'
    `;

    // If filters are present, we need to further filter by sessions that match the filter criteria
    if (filterStatement) {
      sessionIdsSubquery = `
        SELECT DISTINCT srm.session_id
        FROM session_replay_metadata_v2 srm
        FINAL
        WHERE srm.site_id = {siteId:UInt16}
          AND srm.session_id IN (
            SELECT DISTINCT session_id
            FROM session_replay_events
            WHERE site_id = {siteId:UInt16} AND event_type = '2'
          )
          AND srm.session_id IN (
            SELECT DISTINCT session_id
            FROM events
            WHERE site_id = {siteId:UInt16}
              ${filterStatement}
          )
      `;
    }

    const query = `
      SELECT
        session_id,
        user_id,
        identified_user_id,
        start_time,
        end_time,
        ${DURATION_MS} AS duration_ms,
        page_url,
        event_count,
        country,
        region,
        city,
        browser,
        browser_version,
        operating_system,
        operating_system_version,
        device_type,
        screen_width,
        screen_height
      FROM session_replay_metadata_v2
      FINAL
      WHERE ${whereConditions.join(" AND ")}
        AND event_count >= 2
        AND session_id IN (${sessionIdsSubquery})
      ${timeStatement}
      ORDER BY start_time DESC
      LIMIT {limit:UInt32}
      OFFSET {offset:UInt32}
    `;

    const result = await clickhouse.query({
      query,
      query_params: queryParams,
      format: "JSONEachRow",
    });

    const rawResults = await processResults<any>(result);

    const finalResults = rawResults;

    return finalResults;
  }

  async getSessionReplayEvents(siteId: number, sessionId: string): Promise<GetSessionReplayEventsResponse> {
    const metadata = await this.getSessionReplayMetadata(siteId, sessionId);
    if (!metadata) throw new Error("Session replay not found");

    // Get events
    const eventsResult = await clickhouse.query({
      query: `
        SELECT 
          toUnixTimestamp64Milli(timestamp) as timestamp,
          event_type as type,
          event_data as data,
          event_data_key,
          batch_index
        FROM session_replay_events
        WHERE site_id = {siteId:UInt16} 
          AND session_id = {sessionId:String}
        ORDER BY timestamp ASC, sequence_number ASC
      `,
      query_params: { siteId, sessionId },
      format: "JSONEachRow",
    });

    type EventRow = {
      timestamp: number;
      type: string;
      data: string;
      event_data_key: string | null;
      batch_index: number | null;
    };

    const eventsResults = await processResults<EventRow>(eventsResult);

    const keys = new Set<string>();
    for (const event of eventsResults) {
      if (event.event_data_key) keys.add(event.event_data_key);
    }

    const objectKeys = Array.from(keys);
    const batches = new Map<string, unknown[]>();
    const concurrency = 12;
    for (let offset = 0; offset < objectKeys.length; offset += concurrency) {
      const keysToFetch = objectKeys.slice(offset, offset + concurrency);
      try {
        await Promise.all(
          keysToFetch.map(async key => {
            const data = await replayStorage.getBatch(siteId, sessionId, key);
            batches.set(key, data);
          })
        );
      } catch {
        // Never return a partial replay or expose the provider's response.
        throw new Error("Could not retrieve all replay objects");
      }
    }

    // Keep the original SQL order, including same-time events split between
    // ClickHouse and object storage. A valid payload may be false, 0 or null.
    const events = eventsResults.map(event => {
      const { timestamp, type, event_data_key, batch_index } = event;
      if (!event_data_key) return { timestamp, type, data: JSON.parse(event.data) };

      const batch = batches.get(event_data_key);
      if (
        !batch ||
        batch_index === null ||
        !Number.isInteger(batch_index) ||
        batch_index < 0 ||
        batch_index >= batch.length
      ) {
        throw new Error("Invalid replay object index");
      }
      return { timestamp, type, data: batch[batch_index] };
    });

    return {
      events,
      metadata,
    };
  }

  async getSessionReplayMetadata(siteId: number, sessionId: string): Promise<SessionReplayMetadata | null> {
    const result = await clickhouse.query({
      query: `
        SELECT ${METADATA_COLUMNS}
        FROM session_replay_metadata_v2
        FINAL
        WHERE site_id = {siteId:UInt16}
          AND session_id = {sessionId:String}
        LIMIT 1
      `,
      query_params: { siteId, sessionId },
      format: "JSONEachRow",
    });

    const results = await processResults<SessionReplayMetadata>(result);
    return results[0] || null;
  }

  async deleteSessionReplay(siteId: number, sessionId: string): Promise<void> {
    const where = "site_id = {siteId:UInt16} AND session_id = {sessionId:String}";
    const params = { siteId, sessionId };
    await deleteReplayObjects(where, params);

    for (const table of ["session_replay_events", "session_replay_metadata_v2"]) {
      await clickhouse.command({
        query: `DELETE FROM ${table} WHERE ${where}`,
        query_params: params,
      });
    }
  }
}
