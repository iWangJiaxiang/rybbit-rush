import { FunnelConfiguration, MAX_FUNNEL_WINDOW_MINUTES } from "@rybbit/shared";
import { z } from "zod";

export const funnelConfigurationSchema = z.discriminatedUnion("scope", [
  z.object({ scope: z.literal("session") }).strict(),
  z
    .object({
      scope: z.literal("identified_user"),
      conversionWindowMinutes: z.number().int().min(1).max(MAX_FUNNEL_WINDOW_MINUTES),
    })
    .strict(),
]);

const emptyConfiguration = z.object({}).strict();

// Older clients omit configuration, and GET /funnels returned {} for legacy definitions.
export function parseFunnelConfiguration(value: unknown): FunnelConfiguration | null {
  if (value === undefined || emptyConfiguration.safeParse(value).success) {
    return { scope: "session" };
  }
  const result = funnelConfigurationSchema.safeParse(value);
  return result.success ? result.data : null;
}

export const INVALID_FUNNEL_CONFIGURATION =
  "Use session scope or identified_user with a whole-minute conversion window from 1 minute to 365 days";
