import { describe, expect, it, vi } from "vitest";
import requestConfig from "./request";

const preferences = vi.hoisted(() => ({ language: "", cookie: "" }));

vi.mock("next-intl/server", () => ({ getRequestConfig: (config: unknown) => config }));
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => (name === "NEXT_LOCALE" ? { value: preferences.cookie } : undefined),
  }),
  headers: async () => ({ get: (name: string) => (name === "Accept-Language" ? preferences.language : null) }),
}));

describe("dashboard locale", () => {
  it.each([
    ["zh-TW", "", "zh-TW"],
    ["zh-HK", "", "zh-TW"],
    ["zh-MO", "", "zh-TW"],
    ["zh-Hant-HK", "", "zh-TW"],
    ["zh-Hans-CN", "", "zh"],
    ["zh", "", "zh"],
    ["en-US;q=0.6, ZH-tw; q=0.9", "", "zh-TW"],
    ["zh-TW;q=0", "", "en"],
    ["zh-CN", "zh-TW", "zh-TW"],
    ["zh-HK", "zh", "zh"],
    ["ja-JP", "unknown", "ja"],
  ])("resolves %s with cookie '%s' to %s", async (language, cookie, expected) => {
    preferences.language = language;
    preferences.cookie = cookie;
    const config = await requestConfig({ requestLocale: Promise.resolve(undefined) });
    expect(config.locale).toBe(expected);
    expect(config.messages).toBeDefined();
  });
});
