import { clickhouse } from "../../db/clickhouse/clickhouse.js";
import { replayStorage } from "../storage/replayStorage.js";

type ReplayObjectRow = {
  session_id: string;
  event_data_key: string;
};

// Erasure must use exactly the same predicate as the subsequent ClickHouse
// DELETE. Inspect references even with writes disabled or credentials removed.
// A failed deletion leaves the index in place for a safe idempotent retry.
export async function deleteReplayObjects(
  where: string,
  params: { siteId: number; sessionId?: string; userId?: string; deviceIds?: string[] }
): Promise<void> {
  const result = await clickhouse.query({
    query: `
      SELECT DISTINCT session_id, event_data_key
      FROM session_replay_events
      WHERE ${where}
        AND event_data_key IS NOT NULL
        AND event_data_key != ''
    `,
    query_params: params,
    format: "JSONEachRow",
  });

  // An entire site may own many objects. Stream the index and bound the
  // number of in-flight SDK calls, without granting bucket-list permission.
  const concurrency = 12;
  for await (const rows of result.stream<ReplayObjectRow>()) {
    for (let offset = 0; offset < rows.length; offset += concurrency) {
      const objects = rows.slice(offset, offset + concurrency).map(row => row.json());
      try {
        await Promise.all(
          objects.map(object => replayStorage.deleteBatch(params.siteId, object.session_id, object.event_data_key))
        );
      } catch {
        // Do not log SDK responses, keys or credentials via the API error handler.
        throw new Error("Could not erase all replay objects. Restore storage access and retry.");
      }
    }
  }
}
