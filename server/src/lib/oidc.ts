import { OIDC_PROVIDER_ID } from "@rybbit/shared";
import type { BetterAuthPlugin } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import {
  authorizationCodeRequest,
  createAuthorizationURL,
  validateToken,
  type OAuthProvider,
} from "better-auth/oauth2";
import "dotenv/config";

export { OIDC_PROVIDER_ID };

const DEFAULT_SCOPES = ["openid", "email", "profile"];
const DISCOVERY_PATH = "/.well-known/openid-configuration";
const REQUEST_TIMEOUT_MS = 10_000;

export class OidcConfigError extends Error {
  override name = "OidcConfigError";
}

export interface OidcConfig {
  providerName: string;
  clientId: string;
  clientSecret: string;
  issuer: string;
  discoveryUrl: string;
  scopes: string[];
  tokenAuthMethod: "client_secret_basic" | "client_secret_post";
}

// Only a local test IdP can use HTTP. Plaintext endpoints advertised by
// an HTTPS IdP are rejected too, even when they point to the loopback address.
function parseEndpoint(value: unknown, field: string, allowLoopback: boolean): URL {
  if (typeof value !== "string" || !URL.canParse(value)) {
    throw new OidcConfigError(`${field} must be an absolute URL`);
  }
  const url = new URL(value);
  const loopback = ["127.0.0.1", "[::1]", "localhost"].includes(url.hostname);
  if (url.protocol !== "https:" && !(allowLoopback && loopback && url.protocol === "http:")) {
    throw new OidcConfigError(`${field} must use HTTPS`);
  }
  if (url.username || url.password || url.hash) {
    throw new OidcConfigError(`${field} cannot include credentials or a fragment`);
  }
  return url;
}

export function getOidcConfig(env: NodeJS.ProcessEnv = process.env): OidcConfig | null {
  if (env.CLOUD === "true" || env.ENABLE_OIDC !== "true") return null;

  const clientId = env.OIDC_CLIENT_ID?.trim() || "";
  const clientSecret = env.OIDC_CLIENT_SECRET?.trim() || "";
  const discoveryUrl = env.OIDC_DISCOVERY_URL?.trim() || "";
  const missing = [
    ["OIDC_CLIENT_ID", clientId],
    ["OIDC_CLIENT_SECRET", clientSecret],
    ["OIDC_DISCOVERY_URL", discoveryUrl],
  ]
    .filter(([, value]) => !value)
    .map(([name]) => name);
  if (missing.length > 0) {
    throw new OidcConfigError(`OpenID Connect login requires ${missing.join(", ")}`);
  }

  const parsed = parseEndpoint(discoveryUrl, "OIDC_DISCOVERY_URL", true);
  if (parsed.search) throw new OidcConfigError("OIDC_DISCOVERY_URL cannot include a query string");
  // Accept both the issuer itself and its standard discovery URL.
  const url = parsed.href.replace(/\/+$/, "");
  const issuer = url.endsWith(DISCOVERY_PATH) ? url.slice(0, -DISCOVERY_PATH.length) : url;
  const tokenAuthMethod = env.OIDC_TOKEN_AUTH_METHOD?.trim() || "client_secret_basic";
  if (tokenAuthMethod !== "client_secret_basic" && tokenAuthMethod !== "client_secret_post") {
    throw new OidcConfigError("OIDC_TOKEN_AUTH_METHOD must be client_secret_basic or client_secret_post");
  }
  const extraScopes = env.OIDC_SCOPES?.split(/[\s,]+/).filter(Boolean) ?? [];
  return {
    providerName: env.OIDC_PROVIDER_NAME?.trim() || "SSO",
    clientId,
    clientSecret,
    issuer,
    discoveryUrl: issuer + DISCOVERY_PATH,
    scopes: [...new Set([...DEFAULT_SCOPES, ...extraScopes])],
    tokenAuthMethod,
  };
}

export const OIDC_CONFIG = getOidcConfig();

async function fetchJson(url: string, timeoutMs: number, options?: RequestInit): Promise<Record<string, unknown>> {
  const response = await fetch(url, { ...options, redirect: "error", signal: AbortSignal.timeout(timeoutMs) });
  if (!response.ok) throw new Error("Identity provider request failed");
  return (await response.json()) as Record<string, unknown>;
}

async function discover(config: OidcConfig, timeoutMs: number) {
  const document = await fetchJson(config.discoveryUrl, timeoutMs);
  const issuer = document.issuer;
  if (issuer !== config.issuer && issuer !== config.issuer + "/") {
    throw new OidcConfigError("Discovery returned an unexpected issuer");
  }
  const loopback = config.discoveryUrl.startsWith("http:");
  const endpoint = (key: string) => parseEndpoint(document[key], key, loopback).href;
  return {
    issuer,
    authorizationEndpoint: endpoint("authorization_endpoint"),
    tokenEndpoint: endpoint("token_endpoint"),
    jwksUri: endpoint("jwks_uri"),
    userinfoEndpoint: document.userinfo_endpoint ? endpoint("userinfo_endpoint") : undefined,
  };
}

/**
 * Better Auth owns OAuth state, PKCE, nonce generation, token verification,
 * account binding and session creation. Load discovery only for OIDC requests,
 * so a slow or unreachable provider cannot delay password login.
 */
function createProvider(
  config: OidcConfig,
  disableSignUp: boolean,
  timeoutMs: number
): OAuthProvider<{ issuer: string; sub: string }> {
  let discovery: ReturnType<typeof discover> | undefined;
  let discoveredIssuer: string | undefined;
  const getDiscovery = () => {
    discovery ??= discover(config, timeoutMs)
      .then(document => {
        discoveredIssuer = document.issuer;
        return document;
      })
      .catch(() => {
        discovery = undefined;
        throw new APIError("SERVICE_UNAVAILABLE", { message: "OpenID Connect discovery failed" });
      });
    return discovery;
  };
  const credentials = { clientId: config.clientId, clientSecret: config.clientSecret };
  return {
    id: OIDC_PROVIDER_ID,
    name: config.providerName,
    get issuer() {
      return discoveredIssuer;
    },
    requiresIdTokenNonce: true,
    options: { disableSignUp, disableIdTokenSignIn: true },
    async createAuthorizationURL({ state, codeVerifier, redirectURI, idTokenNonce }) {
      const { authorizationEndpoint } = await getDiscovery();
      return createAuthorizationURL({
        id: OIDC_PROVIDER_ID,
        options: credentials,
        authorizationEndpoint,
        state,
        codeVerifier,
        redirectURI,
        scopes: config.scopes,
        nonce: idTokenNonce,
      });
    },
    async validateAuthorizationCode({ code, codeVerifier, redirectURI }) {
      try {
        const { tokenEndpoint } = await getDiscovery();
        const request = await authorizationCodeRequest({
          options: credentials,
          tokenEndpointAuth: { method: config.tokenAuthMethod },
          tokenEndpoint,
          code,
          codeVerifier,
          redirectURI,
        });
        const raw = await fetchJson(tokenEndpoint, timeoutMs, { method: "POST", ...request });
        // This provider is used for sign-in only. Keep the response in memory
        // for profile verification and leave Better Auth's persisted tokens unset.
        return { raw };
      } catch {
        return null;
      }
    },
    async getUserInfo({ raw, expectedIdTokenNonce }) {
      if (!expectedIdTokenNonce || typeof raw?.id_token !== "string") return null;
      try {
        const { issuer, jwksUri, userinfoEndpoint } = await getDiscovery();
        const { payload } = await validateToken(raw.id_token, jwksUri, {
          issuer,
          audience: config.clientId,
          algorithms: ["RS256", "RS384", "RS512", "PS256", "PS384", "PS512", "ES256", "ES384", "ES512", "EdDSA"],
          requiredClaims: ["iss", "sub", "aud", "exp", "iat", "nonce"],
          clockTolerance: 30,
        });
        if (payload.nonce !== expectedIdTokenNonce || typeof payload.sub !== "string" || !payload.sub.trim()) {
          return null;
        }
        const multipleAudiences = Array.isArray(payload.aud) && payload.aud.length > 1;
        if ((multipleAudiences || payload.azp !== undefined) && payload.azp !== config.clientId) return null;

        let profile = payload;
        if (!profile.email && userinfoEndpoint && typeof raw.access_token === "string") {
          profile = await fetchJson(userinfoEndpoint, timeoutMs, {
            headers: { Authorization: `Bearer ${raw.access_token}` },
          });
          if (profile.sub !== payload.sub) return null;
        }
        if (typeof profile.email !== "string" || !profile.email.trim()) return null;
        const name = [profile.name, profile.preferred_username, profile.email.split("@")[0]].find(
          (value): value is string => typeof value === "string" && value.trim() !== ""
        );
        return {
          user: {
            email: profile.email,
            emailVerified: profile.email_verified === true || profile.email_verified === "true",
            image: typeof profile.picture === "string" ? profile.picture : undefined,
            name,
          },
          data: { issuer, sub: payload.sub },
        };
      } catch {
        return null;
      }
    },
    accountSubject: ({ profile }) => `${profile.issuer}#${profile.sub}`,
  };
}

export function createOidcPlugins(
  config: OidcConfig | null,
  { disableSignUp, discoveryTimeoutMs = REQUEST_TIMEOUT_MS }: { disableSignUp: boolean; discoveryTimeoutMs?: number }
): BetterAuthPlugin[] {
  if (!config) return [];
  return [
    {
      id: "rybbit-oidc",
      init: context => ({
        context: {
          socialProviders: [createProvider(config, disableSignUp, discoveryTimeoutMs), ...context.socialProviders],
        },
        options: {
          databaseHooks: {
            user: {
              create: {
                async before(user, ctx) {
                  if (ctx?.path !== "/callback/:id" || ctx.params?.id !== OIDC_PROVIDER_ID) return;
                  if (!user.emailVerified) {
                    throw new APIError("FORBIDDEN", { code: "email_not_verified", message: "Email is not verified" });
                  }
                  // Rybbit promotes its first user to system admin. Bootstrap it locally.
                  const users = await ctx.context.internalAdapter.listUsers(1);
                  if (!users.length) {
                    throw new APIError("FORBIDDEN", {
                      code: "local_admin_required",
                      message: "Create a local administrator before using OpenID Connect",
                    });
                  }
                },
              },
            },
          },
        },
      }),
      hooks: {
        before: [
          {
            matcher: ctx => ctx.path === "/callback/:id" && ctx.params?.id === OIDC_PROVIDER_ID,
            handler: createAuthMiddleware(async ctx => {
              // Scope these options to the callback. Global user validation would
              // force an HTTP context even when an org admin provisions a user.
              const options = ctx.context.options;
              ctx.context.options = {
                ...options,
                account: {
                  ...options.account,
                  accountLinking: { ...options.account?.accountLinking, disableImplicitLinking: true },
                },
                user: {
                  ...options.user,
                  validateUserInfo: ({ user }) => {
                    if (!user.emailVerified) return { error: "email_not_verified" };
                  },
                },
              };
            }),
          },
        ],
      },
    },
  ];
}
