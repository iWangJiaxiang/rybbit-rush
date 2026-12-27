export const MAX_FUNNEL_WINDOW_MINUTES = 365 * 24 * 60;

export type FunnelConfiguration = { scope: "session" } | { scope: "identified_user"; conversionWindowMinutes: number };

export type FunnelStepCount = { sessions: number; users?: never } | { users: number; sessions?: never };
