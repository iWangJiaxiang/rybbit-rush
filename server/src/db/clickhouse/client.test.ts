import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ createClient: vi.fn((_options: unknown) => ({})) }));

vi.mock("@clickhouse/client", () => ({ createClient: mocks.createClient }));

// Writers serialise instants as ISO-8601 with an explicit `Z` (dateTime.ts).
// ClickHouse's default `basic` parser rejects the offset, so the write client
// has to ask for best_effort or every insert fails with CANNOT_PARSE_INPUT.
describe("clickhouse write client", () => {
  it("parses inserted timestamps with best_effort", async () => {
    await import("./client.js");

    const writeClientOptions = mocks.createClient.mock.calls[0][0] as {
      clickhouse_settings?: Record<string, unknown>;
    };
    expect(writeClientOptions.clickhouse_settings).toMatchObject({ date_time_input_format: "best_effort" });
  });

  // Results are gzipped on the wire; inserts stay uncompressed so batches don't
  // cost gzip CPU on the ingestion path. The query user may be readonly=1 when
  // created by hand, which rejects enable_http_compression, so it stays off.
  it("compresses query responses but not inserts or user-authored SQL", async () => {
    await import("./client.js");

    const [writeClientOptions, queryClientOptions] = mocks.createClient.mock.calls.map(
      call => call[0] as { compression?: { request?: boolean; response?: boolean } }
    );
    expect(writeClientOptions.compression).toEqual({ response: true, request: false });
    expect(queryClientOptions.compression).toBeUndefined();
  });
});

describe("ClickHouse account selection", () => {
  beforeEach(() => {
    vi.resetModules();
    mocks.createClient.mockClear();
    vi.stubEnv("CLICKHOUSE_HOST", "http://clickhouse:8123");
    vi.stubEnv("CLICKHOUSE_QUERY_USER", undefined);
  });

  afterEach(() => vi.unstubAllEnvs());

  it.each([
    [undefined, "default"],
    ["  ", "default"],
    [" analytics_writer ", "analytics_writer"],
  ])("keeps the SQL account separate with CLICKHOUSE_USER=%s", async (configured, expected) => {
    vi.stubEnv("CLICKHOUSE_USER", configured);
    await import("./client.js");

    const [writer, reader] = mocks.createClient.mock.calls;
    expect(writer[0]).toMatchObject({ username: expected });
    expect(reader[0]).toMatchObject({ username: "rybbit_query" });
  });

  it("rejects the writer as a query account before provisioning", async () => {
    vi.stubEnv("CLICKHOUSE_USER", "analytics_writer");
    vi.stubEnv("CLICKHOUSE_QUERY_USER", "analytics_writer");
    await expect(import("./client.js")).rejects.toThrow("must be different");
    expect(mocks.createClient).not.toHaveBeenCalled();
  });

  it("rejects conflicting URL credentials when a writer is configured", async () => {
    vi.stubEnv("CLICKHOUSE_USER", "analytics_writer");
    vi.stubEnv("CLICKHOUSE_HOST", "http://someone@clickhouse:8123");
    await expect(import("./client.js")).rejects.toThrow("credential-free CLICKHOUSE_HOST");
    expect(mocks.createClient).not.toHaveBeenCalled();
  });
});
