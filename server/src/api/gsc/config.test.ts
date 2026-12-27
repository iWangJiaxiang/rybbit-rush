import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getGscClient, getGscRedirectUri, isSelfHostedGscEnabled } from "./config.js";

describe("self-hosted Search Console", () => {
  beforeEach(() => {
    vi.stubEnv("CLOUD", "false");
    vi.stubEnv("BASE_URL", "https://analytics.example/");
    vi.stubEnv("BETTER_AUTH_SECRET", "test-only");
    vi.stubEnv("SERVER_URL", "");
    vi.stubEnv("GOOGLE_REDIRECT_URI", "");
    vi.stubEnv("GOOGLE_CLIENT_ID", "sign-in");
    vi.stubEnv("GOOGLE_CLIENT_SECRET", "test-only");
    vi.stubEnv("GSC_CLIENT_ID", "");
    vi.stubEnv("GSC_CLIENT_SECRET", "");
    vi.stubEnv("ENABLE_GSC", "true");
  });

  afterEach(() => vi.unstubAllEnvs());

  it("requires explicit opt-in even if Google login is configured", () => {
    vi.stubEnv("ENABLE_GSC", "");
    expect(isSelfHostedGscEnabled()).toBe(false);
  });

  it("does not mix sign-in credentials with a separate Search Console client", () => {
    expect(isSelfHostedGscEnabled()).toBe(true);
    vi.stubEnv("GSC_CLIENT_ID", "search-console");
    expect(isSelfHostedGscEnabled()).toBe(false);
    vi.stubEnv("GSC_CLIENT_SECRET", "separate");
    expect(isSelfHostedGscEnabled()).toBe(true);
    expect(getGscClient()).toEqual({ clientId: "search-console", clientSecret: "separate" });
  });

  it("uses one callback for consent and token exchange, preferring explicit settings", () => {
    expect(getGscRedirectUri()).toBe("https://analytics.example/api/gsc/callback");
    vi.stubEnv("SERVER_URL", "https://api.example/");
    expect(getGscRedirectUri()).toBe("https://api.example/api/gsc/callback");
    vi.stubEnv("GOOGLE_REDIRECT_URI", "http://localhost:17421/api/gsc/callback");
    expect(getGscRedirectUri()).toBe("http://localhost:17421/api/gsc/callback");
    expect(isSelfHostedGscEnabled()).toBe(true);
    vi.stubEnv("GOOGLE_REDIRECT_URI", "http://api.example/api/gsc/callback");
    expect(isSelfHostedGscEnabled()).toBe(false);
  });
});
