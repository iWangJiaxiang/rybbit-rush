import { beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError, authedFetch } from "@/api/utils";
import { loadHeatmaps, SAMPLE_LIMIT } from "./clickHeatmap";

vi.mock("@/api/utils", async importOriginal => ({
  ...(await importOriginal<typeof import("@/api/utils")>()),
  authedFetch: vi.fn(),
}));

const fetchReplay = vi.mocked(authedFetch);
const sessions = [{ session_id: "first" }, { session_id: "second" }];
const meta = (href: string, width = 1280) => ({ type: "4", data: { href, width, height: 800 } });
const click = (x: number, y: number, type = 2) => ({ type: 3, data: { source: 2, type, x, y } });

function recording(sessionId: string, events: unknown[]) {
  return { metadata: { session_id: sessionId, event_count: events.length }, events };
}

describe("replay heatmaps", () => {
  beforeEach(() => {
    fetchReplay.mockReset();
  });

  it("follows exact pages and resizes while counting each replay once per view", async () => {
    fetchReplay.mockResolvedValueOnce(
      recording("first", [
        meta("https://user:private@blog.test/post?token=private#comments"),
        click(640, 400),
        click(640, 400),
        click(640, 400, 4), // DblClick is supplementary.
        { type: "3", data: { source: 4, width: 768, height: 1000 } },
        click(384, 500),
        meta("https://blog.test/posts", 1024),
        click(1024, 800),
      ])
    );
    fetchReplay.mockResolvedValueOnce(recording("second", [meta("https://blog.test/post"), click(0, 0)]));

    const { pages } = await loadHeatmaps(17, [...sessions, sessions[0]], new AbortController().signal);
    expect(fetchReplay).toHaveBeenCalledTimes(2);

    expect(pages.map(entry => entry.page)).toEqual(["blog.test/post", "blog.test/posts"]);
    expect(pages[0].all.clicks).toBe(4);
    expect(pages[0].all.sessions.size).toBe(2);
    expect(pages[0].all.cells.get(5050)).toBe(3);
    expect(pages[0].desktop?.clicks).toBe(3);
    expect(pages[0].mobile?.clicks).toBe(1);
    expect(pages[1].tablet?.cells.get(9999)).toBe(1);
  });

  it("excludes unpositioned clicks, invalid navigations, and incomplete recordings", async () => {
    fetchReplay.mockResolvedValueOnce(
      recording("first", [
        click(30, 80),
        meta("https://example.test", 0),
        click(0, 20),
        meta("https://example.test"),
        click(-1, 50),
        click(30, 801),
        click(Number.NaN, 50),
        meta("about:blank"),
        click(40, 50),
      ])
    );
    fetchReplay.mockResolvedValueOnce({
      events: [meta("https://other.test"), click(10, 10)],
      metadata: { session_id: "second", event_count: 3 },
    });
    const sample = await loadHeatmaps(17, sessions, new AbortController().signal);
    expect(sample).toEqual({ pages: [], analyzed: 1, total: 2 });
  });

  it("limits the sample, runs at most two reads at once and tolerates unreadable replays", async () => {
    let pending = 0;
    let peak = 0;
    fetchReplay.mockImplementation(async () => {
      pending++;
      peak = Math.max(peak, pending);
      await Promise.resolve();
      pending--;
      throw new Error("Unavailable");
    });
    const many = Array.from({ length: SAMPLE_LIMIT + 2 }, (_, index) => ({ session_id: `test-${index}` }));
    const sample = await loadHeatmaps(28, many, new AbortController().signal);
    expect(peak).toBe(2);
    expect(fetchReplay).toHaveBeenCalledTimes(SAMPLE_LIMIT);
    expect(fetchReplay).toHaveBeenCalledWith(
      "/sites/28/session-replay/test-0",
      undefined,
      expect.objectContaining({ adapter: "fetch", maxContentLength: 8 * 1024 * 1024 })
    );
    expect(sample.analyzed).toBe(0);
  });

  it("discards the sample on a replay permission error and stops on close", async () => {
    const controller = new AbortController();
    fetchReplay.mockRejectedValueOnce(new ApiError("Forbidden", 403, { error: "Forbidden" }));
    fetchReplay.mockResolvedValueOnce(recording("second", [meta("https://example.test"), click(10, 10)]));
    await expect(loadHeatmaps(17, sessions, controller.signal)).rejects.toMatchObject({ status: 403 });

    controller.abort();
    await loadHeatmaps(17, sessions, controller.signal);
    expect(fetchReplay).toHaveBeenCalledTimes(2);
  });
});
