import type { FunnelConfiguration, FunnelStepCount } from "@rybbit/shared";
import type { AutocaptureTargetType } from "../../../lib/events";
import { authedFetch } from "../../utils";
import { CommonApiParams, PaginationParams } from "./types";

// Funnel step types: page paths, custom events, and autocaptured event types
export type FunnelStepType = "page" | "event" | AutocaptureTargetType;

// Funnel step type
export type FunnelStep = {
  value: string;
  name?: string;
  type: FunnelStepType;
  hostname?: string;
  // Deprecated fields - kept for backwards compatibility
  eventPropertyKey?: string;
  eventPropertyValue?: string | number | boolean;
  // New field for multiple property filters
  propertyFilters?: Array<{
    key: string;
    value: string | number | boolean;
  }>;
};

// Page and event steps need a value; autocapture steps may leave it empty to
// match any event of their type
export function stepRequiresValue(step: FunnelStep): boolean {
  return step.type === "page" || step.type === "event";
}

export function hasIncompleteSteps(steps: FunnelStep[]): boolean {
  return steps.some(step => stepRequiresValue(step) && !step.value);
}

// Funnel request type
export type FunnelRequest = {
  steps: FunnelStep[];
  configuration?: FunnelConfiguration;
  name?: string;
};

// Save funnel request type
export type SaveFunnelRequest = {
  steps: FunnelStep[];
  configuration?: FunnelConfiguration;
  name: string;
  reportId?: number;
};

// Funnel response type
export type FunnelResponse = FunnelStepCount & {
  step_number: number;
  step_name: string;
  conversion_rate: number | null;
  dropoff_rate: number | null;
};

// Saved funnel type
export interface SavedFunnel {
  id: number;
  name: string;
  steps: FunnelStep[];
  configuration?: FunnelConfiguration;
  createdAt: string;
  updatedAt: string;
}

// One saved funnel over one period, from GET /sites/:site/funnels/summary
export interface FunnelSummary {
  funnel_id: number;
  configuration?: FunnelConfiguration;
  steps: (FunnelStepCount & {
    // Median time from reaching this step to reaching the next; null on the
    // last step and when nobody continued
    median_seconds_to_next: number | null;
  })[];
  // Median time from the first step to the last
  median_seconds_to_convert: number | null;
}

export interface FunnelSummariesResponse {
  // Distinct sessions that reached the first step of at least one saved funnel
  sessions_entered_any: number;
  users_entered_any?: number;
  funnels: FunnelSummary[];
  // The site has more saved funnels than one summary covers
  truncated: boolean;
}

export interface AnalyzeFunnelParams extends CommonApiParams {
  steps: FunnelStep[];
  configuration?: FunnelConfiguration;
  name?: string;
}

export interface FunnelStepSessionsParams extends CommonApiParams, PaginationParams {
  steps: FunnelStep[];
  configuration?: FunnelConfiguration;
  stepNumber: number;
  mode: "reached" | "dropped";
}

export type SaveFunnelParams = SaveFunnelRequest;

/**
 * Create or update a saved funnel
 * POST /api/funnels/:site
 */
export async function saveFunnel(
  site: string | number,
  params: SaveFunnelParams
): Promise<{ success: boolean; funnelId: number }> {
  const response = await authedFetch<{ success: boolean; funnelId: number }>(
    `/sites/${site}/funnels`,
    undefined,
    {
      method: "POST",
      data: params,
    }
  );
  return response;
}

/**
 * Delete a saved funnel
 * DELETE /api/funnels/:funnelId/:site
 */
export async function deleteFunnel(
  site: string | number,
  funnelId: number
): Promise<{ success: boolean }> {
  const response = await authedFetch<{ success: boolean }>(
    `/sites/${site}/funnels/${funnelId}`,
    undefined,
    {
      method: "DELETE",
    }
  );
  return response;
}
