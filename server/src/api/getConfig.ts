import { FastifyRequest, FastifyReply } from "fastify";
import { createRequire } from "module";
import { DISABLE_SIGNUP, ENABLE_TOTP, IS_CLOUD, LITE_DASHBOARD, MAPBOX_TOKEN } from "../lib/const.js";
import { OIDC_CONFIG } from "../lib/oidc.js";
import { isSelfHostedGscEnabled } from "./gsc/config.js";

const require = createRequire(import.meta.url);
const { version } = require("../../package.json");

export async function getConfig(_: FastifyRequest, reply: FastifyReply) {
  return reply.send({
    disableSignup: DISABLE_SIGNUP,
    totpEnrollmentEnabled: ENABLE_TOTP,
    mapboxToken: MAPBOX_TOKEN,
    liteDashboard: LITE_DASHBOARD,
    gscEnabled: isSelfHostedGscEnabled(),
    botsEnabled: process.env.ENABLE_BOTS === "true",
    pagesEnabled: process.env.ENABLE_PAGES === "true",
    webVitalsEnabled: process.env.ENABLE_WEB_VITALS === "true",
    oidcProviderName: OIDC_CONFIG?.providerName ?? null,
    oidcIssuer: OIDC_CONFIG?.issuer ?? null,
    heatmapsEnabled: !IS_CLOUD && process.env.ENABLE_HEATMAPS === "true",
  });
}

export async function getVersion(_: FastifyRequest, reply: FastifyReply) {
  return reply.send({ version });
}
