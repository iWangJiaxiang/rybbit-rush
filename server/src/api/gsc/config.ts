// Prefer a separate Search Console OAuth app on self-hosted instances. Never mix
// credentials from different clients if only half of a pair was configured.
export function getGscClient() {
  if (process.env.CLOUD !== "true" && (process.env.GSC_CLIENT_ID || process.env.GSC_CLIENT_SECRET)) {
    return { clientId: process.env.GSC_CLIENT_ID, clientSecret: process.env.GSC_CLIENT_SECRET };
  }
  return { clientId: process.env.GOOGLE_CLIENT_ID, clientSecret: process.env.GOOGLE_CLIENT_SECRET };
}

export function getGscRedirectUri() {
  const serverUrl = process.env.SERVER_URL || process.env.BASE_URL || "";
  return process.env.GOOGLE_REDIRECT_URI || `${serverUrl.replace(/\/+$/, "")}/api/gsc/callback`;
}

function isSecureUrl(value: string | undefined) {
  if (!value || !URL.canParse(value)) return false;
  const url = new URL(value);
  if (url.username || url.password || url.hash) return false;
  const loopback = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
  return url.protocol === "https:" || (loopback && url.protocol === "http:");
}

// Google sign-in credentials alone must not opt a self-hosted instance into Search Console.
export function isSelfHostedGscEnabled() {
  const { clientId, clientSecret } = getGscClient();
  return (
    process.env.CLOUD !== "true" &&
    process.env.ENABLE_GSC === "true" &&
    Boolean(clientId?.trim() && clientSecret?.trim()) &&
    Boolean(process.env.BETTER_AUTH_SECRET?.trim()) &&
    isSecureUrl(process.env.BASE_URL) &&
    isSecureUrl(getGscRedirectUri())
  );
}
