import { once } from "node:events";
import { createServer, type Server } from "node:http";
import { gzipSync } from "node:zlib";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const clickhouse = vi.hoisted(() => ({ query: vi.fn(), command: vi.fn(), insert: vi.fn() }));
const warn = vi.hoisted(() => vi.fn());
vi.mock("../../db/clickhouse/clickhouse.js", () => ({ clickhouse }));
vi.mock("../../db/postgres/postgres.js", () => ({ db: {} }));
vi.mock("../replay/replaySessionBudget.js", () => ({ chargeReplaySessionBudget: async () => ({ accepted: true }) }));
vi.mock("../replay/trackingUtils.js", () => ({ parseTrackingData: vi.fn() }));
vi.mock("../sessions/sessionsService.js", () => ({
  sessionsService: { resolveReplaySession: async () => ({ sessionId: "session" }) },
}));
vi.mock("../userId/userIdService.js", () => ({ userIdService: { generateUserId: async () => "fixture-visitor" } }));
vi.mock("../../lib/const.js", () => ({ IS_CLOUD: false }));
vi.mock("../../lib/logger/logger.js", () => ({ createServiceLogger: () => ({ warn }) }));

// Exercise the real SDK, its XML decoders, HTTP transport and zstd codec
// against an isolated in-memory bucket. No default AWS configuration or S3
// service is needed, even when the developer has configured cloud credentials.
const bucket = "replay-test-only";
const objects = new Map<string, Buffer>();
const requests: string[] = [];
let server: Server;
let expirationDays: number;
let versioned: boolean;
let denyMethod: string;

beforeEach(async () => {
  vi.clearAllMocks();
  vi.resetModules();
  objects.clear();
  requests.length = 0;
  expirationDays = 30;
  versioned = false;
  denyMethod = "";
  server = createServer(async (request, response) => {
    const url = new URL(request.url!, "http://127.0.0.1");
    requests.push(request.method!);
    if (
      !request.headers.authorization?.includes("Credential=fixture-key/") ||
      request.method === denyMethod ||
      !url.pathname.startsWith(`/${bucket}/`)
    ) {
      response.writeHead(403).end("<Error><Code>AccessDenied</Code><Message>private detail</Message></Error>");
      return;
    }
    if (url.searchParams.has("versioning")) {
      const status = versioned ? "<Status>Enabled</Status>" : "";
      response.end(`<VersioningConfiguration>${status}</VersioningConfiguration>`);
      return;
    }
    if (url.searchParams.has("lifecycle")) {
      response.end(`<LifecycleConfiguration><Rule><Status>Enabled</Status><Filter><Prefix>replays/</Prefix></Filter>
        <Expiration><Days>${expirationDays}</Days></Expiration></Rule></LifecycleConfiguration>`);
      return;
    }
    const key = url.pathname.slice(bucket.length + 2);
    if (request.method === "PUT") {
      const chunks: Buffer[] = [];
      for await (const chunk of request) chunks.push(chunk);
      objects.set(key, Buffer.concat(chunks));
      response.writeHead(200, { ETag: '"fixture"' }).end();
    } else if (request.method === "GET" && objects.has(key)) {
      response.end(objects.get(key));
    } else if (request.method === "DELETE") {
      objects.delete(key);
      response.writeHead(204).end();
    } else {
      response.writeHead(404).end("<Error><Code>NoSuchKey</Code></Error>");
    }
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("Fixture failed to bind");
  vi.stubEnv("ENABLE_S3_REPLAY_STORAGE", "true");
  vi.stubEnv("S3_ENDPOINT", `http://127.0.0.1:${address.port}`);
  vi.stubEnv("S3_BUCKET_NAME", bucket);
  vi.stubEnv("S3_ACCESS_KEY_ID", "fixture-key");
  vi.stubEnv("S3_SECRET_ACCESS_KEY", "fixture-secret");
  vi.stubEnv("S3_FORCE_PATH_STYLE", "true");
  vi.stubEnv("S3_REGION", "us-east-1");
});

afterEach(async () => {
  vi.unstubAllEnvs();
  server.close();
  server.closeAllConnections();
  await once(server, "close");
});

describe("self-hosted replay storage", () => {
  it("requires an explicit switch and never mixes missing S3 credentials with R2 credentials", async () => {
    vi.stubEnv("ENABLE_S3_REPLAY_STORAGE", "false");
    const disabled = await import("./replayStorage.js");
    expect(await disabled.replayStorage.storeBatch(7, "session", ["{}"])).toBeNull();
    vi.resetModules();
    vi.stubEnv("ENABLE_S3_REPLAY_STORAGE", "true");
    vi.stubEnv("R2_SECRET_ACCESS_KEY", "different-provider");
    vi.stubEnv("S3_SECRET_ACCESS_KEY", "");
    const missing = await import("./replayStorage.js");
    expect(missing.replayStorage.isWriteEnabled()).toBe(false);
    expect(requests).toEqual([]);
  });

  it.each(["short TTL", "versioning", "missing permissions"])("fails closed on %s", async condition => {
    if (condition === "short TTL") expirationDays = 1;
    if (condition === "versioning") versioned = true;
    if (condition === "missing permissions") denyMethod = "GET";
    const { replayStorage } = await import("./replayStorage.js");
    expect(await replayStorage.storeBatch(7, "session", ["{}"])).toBeNull();
    expect(requests).not.toContain("PUT");
    expect(warn).toHaveBeenCalledOnce();
    expect(JSON.stringify(warn.mock.calls)).not.toMatch(/private detail|fixture|127\.0\.0\.1|replay-test-only/);
  });

  it("round-trips distinct batches, legacy formats and credential rotation without cross-scope I/O", async () => {
    const { replayStorage } = await import("./replayStorage.js");
    const [firstKey, secondKey] = await Promise.all([
      replayStorage.storeBatch(7, "session", ['{"source":1}', "false", "0", "null"]),
      replayStorage.storeBatch(7, "session", ["{}"]),
    ]);
    if (!firstKey || !secondKey) throw new Error("Missing object key");
    expect(objects.size).toBe(2);
    expect(requests).toEqual(["GET", "GET", "PUT", "PUT"]);
    expect(await replayStorage.getBatch(7, "session", firstKey)).toEqual([{ source: 1 }, false, 0, null]);
    objects.set(secondKey, gzipSync('["gzip"]'));
    expect(await replayStorage.getBatch(7, "session", secondKey)).toEqual(["gzip"]);
    objects.set(secondKey, Buffer.from('["json"]'));
    expect(await replayStorage.getBatch(7, "session", secondKey)).toEqual(["json"]);

    const requestCount = requests.length;
    await expect(replayStorage.getBatch(8, "session", firstKey)).rejects.toThrow();
    await expect(replayStorage.deleteBatch(7, "different-session", firstKey)).rejects.toThrow();
    vi.resetModules();
    vi.stubEnv("S3_BUCKET_NAME", "different-bucket");
    const moved = await import("./replayStorage.js");
    await expect(moved.replayStorage.deleteBatch(7, "session", firstKey)).rejects.toThrow();
    expect(requests).toHaveLength(requestCount);
    vi.resetModules();
    vi.stubEnv("S3_BUCKET_NAME", bucket);
    vi.stubEnv("S3_SECRET_ACCESS_KEY", "rotated-secret");
    const rotated = await import("./replayStorage.js");
    expect(await rotated.replayStorage.getBatch(7, "session", secondKey)).toEqual(["json"]);
  });

  it("falls back to an inline v2 recording on a denied PUT without logging the SDK error", async () => {
    denyMethod = "PUT";
    const { SessionReplayIngestService } = await import("../replay/sessionReplayIngestService.js");
    await new SessionReplayIngestService().recordEvents(7, {
      userId: "",
      events: [{ type: 2, data: { source: 3 }, timestamp: Date.now() }],
      metadata: { pageUrl: "https://example.test/" },
    });
    const { replayStorage } = await import("./replayStorage.js");
    expect(await replayStorage.storeBatch(7, "session", ["{}"])).toBeNull();
    expect(requests.filter(method => method === "PUT")).toHaveLength(1);
    expect(objects.size).toBe(0);
    expect(clickhouse.insert.mock.calls[0][0].values[0]).toMatchObject({
      event_data: '{"source":3}',
      event_data_key: null,
      batch_index: null,
    });
    expect(clickhouse.insert.mock.calls[1][0].table).toBe("session_replay_metadata_v2");
    expect(warn).toHaveBeenCalledOnce();
    expect(JSON.stringify(warn.mock.calls)).not.toMatch(/private detail|fixture|127[.]0[.]0[.]1|replay-test-only/);
  });

  it("reads mixed batches after stopping writes, fails on incomplete objects and retries failed erasure", async () => {
    const { replayStorage } = await import("./replayStorage.js");
    const key = await replayStorage.storeBatch(7, "session", ["false", "null"]);
    if (!key) throw new Error("Missing object key");
    vi.resetModules();
    vi.stubEnv("ENABLE_S3_REPLAY_STORAGE", "false");
    const { SessionReplayQueryService } = await import("../replay/sessionReplayQueryService.js");
    const service = new SessionReplayQueryService();
    const indexed = { timestamp: 1, type: 2, data: "", event_data_key: key, batch_index: 0 };
    const inline = { ...indexed, data: '{"local":true}', event_data_key: null, batch_index: null };
    const events = [indexed, inline, { ...indexed, batch_index: 1 }];
    clickhouse.query.mockImplementation(async ({ query }) => ({
      json: async () => (query.includes("session_replay_metadata_v2") ? [{ site_id: 7 }] : events),
      stream: async function* () {
        yield [{ json: () => ({ session_id: "session", event_data_key: key }) }];
      },
    }));
    const replay = await service.getSessionReplayEvents(7, "session");
    expect(replay.events.map(event => event.data)).toEqual([false, { local: true }, null]);
    expect(JSON.stringify(replay)).not.toContain(key);

    indexed.batch_index = 5;
    await expect(service.getSessionReplayEvents(7, "session")).rejects.toThrow("Invalid replay object index");
    indexed.batch_index = 0;

    denyMethod = "GET";
    await expect(service.getSessionReplayEvents(7, "session")).rejects.toThrow("Could not retrieve all replay objects");
    events.splice(0, events.length, inline);
    expect((await service.getSessionReplayEvents(7, "session")).events[0].data).toEqual({ local: true });

    denyMethod = "DELETE";
    await expect(service.deleteSessionReplay(7, "session")).rejects.toThrow("Could not erase all replay objects");
    expect(clickhouse.command).not.toHaveBeenCalled();
    expect(objects.size).toBe(1);

    vi.resetModules();
    vi.stubEnv("S3_ENDPOINT", "");
    const offline = await import("../replay/sessionReplayQueryService.js");
    const offlineService = new offline.SessionReplayQueryService();
    expect((await offlineService.getSessionReplayEvents(7, "session")).events[0].data).toEqual({ local: true });
    await expect(offlineService.deleteSessionReplay(7, "session")).rejects.toThrow(
      "Could not erase all replay objects"
    );
    expect(clickhouse.command).not.toHaveBeenCalled();
    denyMethod = "";
    await service.deleteSessionReplay(7, "session");
    expect(objects.size).toBe(0);
    expect(clickhouse.command).toHaveBeenCalledTimes(2);
  });
});
