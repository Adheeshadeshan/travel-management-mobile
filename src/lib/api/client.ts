import { z } from "zod";

import { getPublicEnv } from "@/lib/env";

import { ApiError } from "./errors";

/** Default: give up after this long, so a hanging API can't leave the screen loading forever. */
export const REQUEST_TIMEOUT_MS = 5_000;

export type RequestOptions = {
  /** Cancels the request, e.g. the signal TanStack Query passes when a screen unmounts. */
  signal?: AbortSignal;
  /** Overrides REQUEST_TIMEOUT_MS for slow endpoints (e.g. a health check that wakes the database). */
  timeoutMs?: number;
};

function buildUrl(path: string): string {
  const base = getPublicEnv().EXPO_PUBLIC_API_BASE_URL.replace(/\/+$/, "");
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  return `${base}${cleanPath}`;
}

async function request(
  path: string,
  { signal, timeoutMs = REQUEST_TIMEOUT_MS }: RequestOptions = {},
): Promise<Response> {
  // Outside the try: a missing or invalid base URL is a config error, not a network failure.
  const url = buildUrl(path);

  // AbortController + setTimeout instead of AbortSignal.timeout()/AbortSignal.any(),
  // which Hermes (React Native's JS engine) may not provide.
  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);
  const forwardAbort = () => controller.abort();
  signal?.addEventListener("abort", forwardAbort);

  let res: Response;
  try {
    res = await fetch(url, {
      headers: { Accept: "application/json, text/plain" },
      signal: controller.signal,
    });
  } catch (cause) {
    // Cancelled by the caller (e.g. screen unmounted): let it through unchanged.
    if (signal?.aborted) throw cause;
    // Our own flag instead of `cause instanceof DOMException`: DOMException may not exist on Hermes.
    const message = timedOut ? `API did not respond within ${timeoutMs} ms` : "API is unreachable";
    throw new ApiError(message, path, undefined, { cause, timedOut });
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", forwardAbort);
  }

  if (!res.ok) {
    throw new ApiError(`API returned ${res.status}`, path, res.status);
  }
  return res;
}

/** GET a JSON endpoint and validate it with a zod schema. */
export async function getJson<T>(
  path: string,
  schema: z.ZodType<T>,
  options?: RequestOptions,
): Promise<T> {
  const res = await request(path, options);
  const data: unknown = await res.json();
  const parsed = schema.safeParse(data);
  if (!parsed.success) {
    throw new ApiError("API response had an unexpected shape", path, res.status);
  }
  return parsed.data;
}

/** GET a plain-text endpoint (e.g. /health/ready returns "Healthy"). */
export async function getText(path: string, options?: RequestOptions): Promise<string> {
  const res = await request(path, options);
  return res.text();
}
