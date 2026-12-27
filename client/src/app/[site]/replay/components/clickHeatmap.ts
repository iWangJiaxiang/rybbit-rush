import { isAxiosError } from "axios";
import type {
  GetSessionReplayEventsResponse,
  SessionReplayEvent,
  SessionReplayListItem,
} from "@/api/analytics/endpoints";
import { ApiError, authedFetch } from "@/api/utils";

export const SAMPLE_LIMIT = 12;
export const MAX_REPLAY_MIB = 8;
export const GRID_SIZE = 100;

export interface Heatmap {
  cells: Map<number, number>;
  sessions: Set<number>;
  clicks: number;
  aspectRatio: number;
}

export interface PageHeatmaps {
  page: string;
  all: Heatmap;
  mobile?: Heatmap;
  tablet?: Heatmap;
  desktop?: Heatmap;
}

function emptyHeatmap(): Heatmap {
  return { cells: new Map(), sessions: new Set(), clicks: 0, aspectRatio: 0 };
}

function viewportForWidth(width: number) {
  if (width <= 768) return "mobile";
  if (width <= 1024) return "tablet";
  return "desktop";
}

function pageFromMeta(href: unknown) {
  if (typeof href !== "string") return null;
  try {
    const url = new URL(href);
    if (url.protocol === "https:" || url.protocol === "http:") return url.host + url.pathname;
  } catch {
    // A malformed navigation invalidates the previous page.
  }
  return null;
}

// A replay can span several pages and viewport sizes. The session's page_url
// and physical screen size cannot tell us either one at the time of a click.
function addReplay(pages: Map<string, PageHeatmaps>, events: SessionReplayEvent[], sessionIndex: number) {
  let page: string | null = null;
  let width = 0;
  let height = 0;

  for (const event of events) {
    if (!event) continue;
    const { type, data } = event;
    const eventType = Number(type);
    if (eventType === 4) {
      page = pageFromMeta(data?.href);
      width = data?.width;
      height = data?.height;
      continue;
    }
    if (eventType !== 3 || !data) continue;
    if (data.source === 4) {
      width = data.width;
      height = data.height;
      continue;
    }

    // rrweb emits two Click events and a DblClick for a double click.
    if (data.source !== 2 || data.type !== 2 || !page) continue;
    if (!Number.isSafeInteger(width) || !Number.isSafeInteger(height) || width <= 0 || height <= 0) continue;
    const { x, y } = data;
    if (!Number.isFinite(x) || !Number.isFinite(y) || x < 0 || y < 0 || x > width || y > height) continue;

    const column = Math.min(GRID_SIZE - 1, Math.floor((x / width) * GRID_SIZE));
    const row = Math.min(GRID_SIZE - 1, Math.floor((y / height) * GRID_SIZE));
    const cell = row * GRID_SIZE + column;
    const viewport = viewportForWidth(width);
    let views = pages.get(page);
    if (!views) {
      views = { page, all: emptyHeatmap() };
      pages.set(page, views);
    }
    views[viewport] ??= emptyHeatmap();
    for (const heatmap of [views.all, views[viewport]]) {
      heatmap.cells.set(cell, (heatmap.cells.get(cell) ?? 0) + 1);
      heatmap.sessions.add(sessionIndex);
      heatmap.clicks++;
      heatmap.aspectRatio += (width / height - heatmap.aspectRatio) / heatmap.clicks;
    }
  }
}

export async function loadHeatmaps(
  siteId: number,
  replays: Pick<SessionReplayListItem, "session_id">[],
  signal: AbortSignal
) {
  const sample = [...new Set(replays.map(replay => replay.session_id))].slice(0, SAMPLE_LIMIT);
  const pages = new Map<string, PageHeatmaps>();
  let nextIndex = 0;
  let analyzed = 0;
  let accessDenied = false;

  // Two workers consume the filtered list in order. Keep only aggregates in
  // memory, never placing a batch of full recordings in the query cache.
  async function readReplays() {
    while (!accessDenied && !signal.aborted && nextIndex < sample.length) {
      const index = nextIndex++;
      const sessionId = sample[index];
      if (!/^[A-Za-z0-9_-]+$/.test(sessionId)) continue;
      let replay: GetSessionReplayEventsResponse;
      try {
        replay = await authedFetch<GetSessionReplayEventsResponse>(
          `/sites/${siteId}/session-replay/${sessionId}`,
          undefined,
          {
            signal,
            adapter: "fetch", // Enforces the byte limit as the response streams in.
            maxContentLength: MAX_REPLAY_MIB * 1024 * 1024,
            timeout: 15000,
            fetchOptions: { cache: "no-store" },
          }
        );
      } catch (error) {
        if (signal.aborted) return;
        const status = isAxiosError(error) ? error.response?.status : error instanceof ApiError && error.status;
        if (status === 401 || status === 403) {
          accessDenied = true;
          throw error;
        }
        continue;
      }

      if (accessDenied || signal.aborted) return;
      if (!replay) continue;
      const { events, metadata } = replay;
      // Missing storage batches can leave clicks after an unseen navigation.
      if (
        metadata?.session_id !== sessionId ||
        !Array.isArray(events) ||
        events.length !== Number(metadata.event_count)
      ) {
        continue;
      }
      addReplay(pages, events, index);
      analyzed++;
    }
  }

  await Promise.all([readReplays(), readReplays()]);
  const rankedPages = [...pages.values()].sort(
    (left, right) => right.all.clicks - left.all.clicks || left.page.localeCompare(right.page)
  );
  return { pages: rankedPages, analyzed, total: sample.length };
}
