/**
 * What the home screen knows about the API.
 * - loading: first check still running
 * - healthy: /health/ready returned 2xx and /api/v1/system/info was valid
 * - unhealthy: the API answered, but with an error status (e.g. 503 when the database is down)
 * - unreachable: no response at all
 *   - reason "timeout": the API took too long (e.g. the database waking up)
 *   - reason "network": refused or failed (API stopped, wrong address, no network)
 */
export type ApiStatus =
  | { state: "loading" }
  | { state: "healthy"; version: string; environment: string }
  | { state: "unhealthy"; status: number }
  | { state: "unreachable"; reason: "timeout" | "network" };
