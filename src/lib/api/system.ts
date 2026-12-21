import { z } from "zod";

import { getJson, getText, type RequestOptions } from "./client";

export const systemInfoSchema = z.object({
  name: z.string(),
  version: z.string(),
  environment: z.string(),
});
export type SystemInfo = z.infer<typeof systemInfoSchema>;

export const getSystemInfo = (options?: RequestOptions) =>
  getJson("/api/v1/system/info", systemInfoSchema, options);

/**
 * The readiness check queries the database. On Neon's free tier the database suspends when idle,
 * and the first query after that can take ~10 s while it wakes up, so allow longer than the default.
 */
export const READY_TIMEOUT_MS = 15_000;

/** Resolves if ready (200); throws ApiError on 503, on timeout or when unreachable. */
export const checkReady = (options?: RequestOptions) =>
  getText("/health/ready", { timeoutMs: READY_TIMEOUT_MS, ...options });
