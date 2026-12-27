import {
  DeleteObjectCommand,
  GetBucketLifecycleConfigurationCommand,
  GetBucketVersioningCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { compress as zstdCompress, decompress as zstdDecompress } from "@mongodb-js/zstd";
import { NodeHttpHandler } from "@smithy/node-http-handler";
import { createHash, randomUUID } from "node:crypto";
import type { Readable } from "node:stream";
import { promisify } from "node:util";
import { gunzip } from "node:zlib";
import { IS_CLOUD } from "../../lib/const.js";
import { createServiceLogger } from "../../lib/logger/logger.js";

const logger = createServiceLogger("replay-storage");
const gunzipAsync = promisify(gunzip);
const REPLAY_PREFIX = "replays/";

type Store = {
  client: S3Client;
  bucket: string;
  prefix: string;
  writeEnabled: boolean;
};

function cloudR2(): Store | undefined {
  const { R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET_NAME } = process.env;
  if (!R2_ACCOUNT_ID || !R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY) return;

  // R2's response checksum workaround must not disable verification on other providers.
  const httpHandler = new NodeHttpHandler();
  const originalHandle = httpHandler.handle.bind(httpHandler);
  httpHandler.handle = async (request, options) => {
    const result = await originalHandle(request, options);
    const headers = result.response.headers;
    for (const name of Object.keys(headers)) {
      if (name.toLowerCase().includes("checksum")) delete headers[name];
    }
    return result;
  };

  return {
    client: new S3Client({
      region: "auto",
      endpoint: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
      credentials: { accessKeyId: R2_ACCESS_KEY_ID, secretAccessKey: R2_SECRET_ACCESS_KEY },
      forcePathStyle: true,
      requestHandler: httpHandler,
    }),
    bucket: R2_BUCKET_NAME || "rybbit",
    prefix: "",
    writeEnabled: true,
  };
}

function selfHostedS3(): Store | undefined {
  const writeEnabled = process.env.ENABLE_S3_REPLAY_STORAGE === "true";
  const { S3_ENDPOINT, S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY, S3_BUCKET_NAME } = process.env;
  const endpoint = S3_ENDPOINT && URL.parse(S3_ENDPOINT);
  const region = process.env.S3_REGION || "us-east-1";
  const pathStyle = process.env.S3_FORCE_PATH_STYLE || "true";

  // Never infer an AWS endpoint or credentials. Only loopback test servers may use HTTP.
  if (
    !endpoint ||
    (endpoint.protocol !== "https:" &&
      !(endpoint.protocol === "http:" && ["127.0.0.1", "[::1]", "localhost"].includes(endpoint.hostname))) ||
    endpoint.username ||
    endpoint.password ||
    endpoint.search ||
    endpoint.hash ||
    endpoint.pathname !== "/" ||
    !S3_BUCKET_NAME ||
    !/^[a-z0-9][a-z0-9.-]{1,61}[a-z0-9]$/.test(S3_BUCKET_NAME) ||
    !S3_ACCESS_KEY_ID ||
    !S3_SECRET_ACCESS_KEY ||
    !/^[a-z0-9-]+$/.test(region) ||
    !["true", "false"].includes(pathStyle)
  ) {
    if (writeEnabled) logger.warn("Invalid replay S3 configuration, using ClickHouse");
    return;
  }

  // Bind stored references to the configured destination, never to credentials.
  // Rotating credentials is safe. A changed endpoint or bucket cannot silently
  // absorb reads or receive successful, but ineffective, DELETEs for old data.
  const storeId = createHash("sha256").update(`${endpoint.origin}/${S3_BUCKET_NAME}`).digest("hex").slice(0, 24);
  return {
    client: new S3Client({
      region,
      endpoint: endpoint.origin,
      credentials: { accessKeyId: S3_ACCESS_KEY_ID, secretAccessKey: S3_SECRET_ACCESS_KEY },
      forcePathStyle: pathStyle === "true",
      maxAttempts: 1,
      requestHandler: new NodeHttpHandler({
        connectionTimeout: 2000,
        requestTimeout: 5000,
        throwOnRequestTimeout: true,
        socketTimeout: 5000,
      }),
    }),
    bucket: S3_BUCKET_NAME,
    prefix: `${REPLAY_PREFIX}${storeId}/`,
    writeEnabled,
  };
}

// ClickHouse expires replay rows after 30 days. A bucket policy must also expire
// unreferenced uploads (e.g. the server crashes between PUT and the index insert).
// A versioned bucket would retain payloads behind delete markers after erasure.
async function checkRetention(store: Store): Promise<boolean> {
  const params = { Bucket: store.bucket };
  try {
    const [versioning, lifecycle] = await Promise.all([
      store.client.send(new GetBucketVersioningCommand(params)),
      store.client.send(new GetBucketLifecycleConfigurationCommand(params)),
    ]);
    let expiresReplays = false;
    for (const rule of lifecycle.Rules ?? []) {
      if (rule.Status !== "Enabled") continue;
      const prefix = rule.Filter?.Prefix ?? rule.Filter?.And?.Prefix ?? rule.Prefix ?? "";
      if (!store.prefix.startsWith(prefix) && !prefix.startsWith(store.prefix)) continue;
      // A narrower expiration rule can override the 30-day rule. Archiving
      // objects can also make them unreadable while the index still exists.
      if (rule.Transitions?.length || (rule.Expiration && rule.Expiration.Days !== 30)) {
        expiresReplays = false;
        break;
      }
      const unconditional = Object.keys(rule.Filter ?? {}).every(key => key === "Prefix");
      if (unconditional && store.prefix.startsWith(prefix) && rule.Expiration?.Days === 30) {
        expiresReplays = true;
      }
    }
    if (!versioning.Status && expiresReplays) return true;
  } catch {
    // The SDK error can contain request URLs or response bodies.
  }
  logger.warn("Cannot verify an unversioned replay bucket with 30-day expiration, using ClickHouse");
  return false;
}

async function decodeBatch(buffer: Buffer): Promise<unknown[]> {
  // Some older R2 objects were transparently decompressed by the provider.
  const prefix = buffer.toString("utf8", 0, 100).trimStart();
  if (prefix.startsWith("[")) {
    try {
      return JSON.parse(buffer.toString());
    } catch {
      // Fall through to the compressed format.
    }
  }

  const isGzip = buffer[0] === 0x1f && buffer[1] === 0x8b;
  const bytes = isGzip ? await gunzipAsync(buffer) : await zstdDecompress(buffer);
  const batch = JSON.parse(bytes.toString());
  if (!Array.isArray(batch)) throw new Error("Invalid replay batch");
  return batch;
}

class ReplayStorage {
  private readonly store = IS_CLOUD ? cloudR2() : selfHostedS3();
  private retentionCheck?: Promise<boolean>;
  private nextCheckAt = 0;

  isWriteEnabled(): boolean {
    return this.store?.writeEnabled ?? false;
  }

  async storeBatch(siteId: number, sessionId: string, serializedEvents: string[]): Promise<string | null> {
    const store = this.store;
    if (!store?.writeEnabled) return null;
    if (!IS_CLOUD) {
      // Share one check across concurrent batches, including during an outage.
      if (!this.retentionCheck || Date.now() >= this.nextCheckAt) {
        this.nextCheckAt = Date.now() + 60_000;
        this.retentionCheck = checkRetention(store);
      }
      if (!(await this.retentionCheck)) return null;
    }

    const batchId = IS_CLOUD ? Date.now() : randomUUID();
    const key = `${store.prefix}${siteId}/${sessionId}/${batchId}.json.zst`;
    // Ingestion already serialized these strings to charge the session budget.
    const compressed = await zstdCompress(Buffer.from(`[${serializedEvents.join(",")}]`), 3);
    const command = new PutObjectCommand({
      Bucket: store.bucket,
      Key: key,
      Body: compressed,
      ContentType: "application/octet-stream",
      Metadata: {
        siteId: siteId.toString(),
        sessionId,
        eventCount: serializedEvents.length.toString(),
        compression: "zstd",
      },
    });
    try {
      const result = await store.client.send(command);
      if (!IS_CLOUD && !result.ETag) throw new Error("Replay object upload was not acknowledged");
      return key;
    } catch (error) {
      // A store can pass its configuration check and still reject PUTs.
      // Keep subsequent captures local until the next scheduled check.
      if (!IS_CLOUD) this.retentionCheck = Promise.resolve(false);
      throw error;
    }
  }

  // Independent of the write switch: previously stored replays remain readable
  // and erasable with the original destination and fresh credentials.
  private storeForKey(siteId: number, sessionId: string, key: string): Store {
    const store = this.store;
    if (!store) throw new Error("Replay storage is not configured");

    const prefix = `${store.prefix}${siteId}/${sessionId}/`;
    if (
      !/^[a-zA-Z0-9_-]+$/.test(sessionId) ||
      !key.startsWith(prefix) ||
      !/^[a-zA-Z0-9_-][a-zA-Z0-9_.-]*$/.test(key.slice(prefix.length))
    ) {
      throw new Error("Replay object does not match this storage location, site and session");
    }
    return store;
  }

  async getBatch(siteId: number, sessionId: string, key: string): Promise<unknown[]> {
    const store = this.storeForKey(siteId, sessionId, key);
    const response = await store.client.send(new GetObjectCommand({ Bucket: store.bucket, Key: key }));
    if (!response.Body) throw new Error("Empty response body");

    const chunks: Uint8Array[] = [];
    for await (const chunk of response.Body as Readable) {
      chunks.push(chunk);
    }
    return decodeBatch(Buffer.concat(chunks));
  }

  async deleteBatch(siteId: number, sessionId: string, key: string): Promise<void> {
    const store = this.storeForKey(siteId, sessionId, key);
    const result = await store.client.send(new DeleteObjectCommand({ Bucket: store.bucket, Key: key }));
    if (result.DeleteMarker) throw new Error("Replay object was not permanently erased");
  }
}

export const replayStorage = new ReplayStorage();
