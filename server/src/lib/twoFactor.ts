import type { BetterAuthPlugin } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { twoFactor } from "better-auth/plugins";

const TRUSTED_DEVICE_IDENTIFIER_PREFIX = "trust-device-";
export const TRUSTED_DEVICE_IDENTIFIER_PATTERN = `${TRUSTED_DEVICE_IDENTIFIER_PREFIX}%`;

function enrollmentDisabled() {
  return new APIError("FORBIDDEN", {
    code: "TOTP_ENROLLMENT_DISABLED",
    message: "Two-factor enrollment is disabled on this instance",
  });
}

// Removing the plugin when enrollment closes would silently turn off challenges
// for every enrolled account. Keep verification, recovery and disabling available.
export function createTwoFactorPlugins(allowEnrollment = false) {
  return [
    twoFactor(),
    {
      id: "rybbit-two-factor",
      init: () => ({
        options: {
          databaseHooks: {
            user: {
              update: {
                // Also close setups started just before the instance flag changed.
                async before(update) {
                  if (!allowEnrollment && update.twoFactorEnabled === true) throw enrollmentDisabled();
                },
              },
            },
          },
        },
      }),
      hooks: {
        before: [
          {
            matcher: ctx => !allowEnrollment && ctx.path === "/two-factor/enable",
            handler: createAuthMiddleware(async () => {
              throw enrollmentDisabled();
            }),
          },
          {
            // emailOTP also registers /sign-in/email-otp, which the twoFactor plugin doesn't challenge.
            // Refused like a wrong code, so the response doesn't reveal who has two-factor on.
            matcher: ctx => ctx.path === "/sign-in/email-otp",
            handler: createAuthMiddleware(async ctx => {
              const email = (ctx.body as { email?: unknown } | undefined)?.email;
              if (typeof email !== "string") return;
              const found = await ctx.context.internalAdapter.findUserByEmail(email.trim().toLowerCase());
              const user = found?.user as { twoFactorEnabled?: boolean | null } | undefined;
              if (user?.twoFactorEnabled) {
                throw new APIError("BAD_REQUEST", { code: "INVALID_OTP", message: "Invalid OTP" });
              }
            }),
          },
        ],
        after: [
          {
            // Recovery or a factor change invalidates previous sessions and
            // remembered devices. Keep the replacement session from Better Auth.
            matcher: ctx =>
              ctx.path === "/two-factor/disable" ||
              ctx.path === "/two-factor/verify-totp" ||
              ctx.path === "/two-factor/verify-backup-code",
            handler: createAuthMiddleware(async ctx => {
              const replacement = ctx.context.newSession;
              if (!replacement || ctx.context.returned instanceof Error) return;
              // A normal authenticator challenge from a signed-out user is not
              // an enrollment and should leave other devices signed in.
              if (ctx.path === "/two-factor/verify-totp" && !ctx.context.session) return;
              const userId = replacement.user.id;
              await ctx.context.adapter.deleteMany({
                model: "session",
                where: [
                  { field: "userId", value: userId },
                  { field: "token", operator: "ne", value: replacement.session.token },
                ],
              });
              for (const prefix of [TRUSTED_DEVICE_IDENTIFIER_PREFIX, "2fa-"]) {
                await ctx.context.adapter.deleteMany({
                  model: "verification",
                  where: [
                    { field: "identifier", operator: "starts_with", value: prefix },
                    { field: "value", value: userId },
                  ],
                });
              }
            }),
          },
        ],
      },
    } satisfies BetterAuthPlugin,
  ];
}
