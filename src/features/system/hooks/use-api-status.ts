import { useQuery, type UseQueryResult } from "@tanstack/react-query";

import { ApiError, checkReady, getSystemInfo, type SystemInfo } from "@/lib/api";

import type { ApiStatus } from "../types";

export const apiStatusQueryKey = ["system", "status"] as const;

export type UseApiStatusResult = {
  status: ApiStatus;
  /** Runs the check again (for the Retry button). */
  retry: () => void;
  /** True while any check is running, including a retry; use it to disable the Retry button. */
  isChecking: boolean;
};

/** Checks whether the API is ready and, if so, which version is running. */
export function useApiStatus(): UseApiStatusResult {
  const query = useQuery({
    queryKey: apiStatusQueryKey,
    queryFn: async ({ signal }) => {
      await checkReady({ signal });
      return getSystemInfo({ signal });
    },
    // The user retries with the button, so fail fast instead of the app-wide retry.
    retry: false,
  });

  return {
    status: toApiStatus(query),
    retry: () => void query.refetch(),
    // isPending is only true before the first result; isFetching is also true during a retry.
    isChecking: query.isFetching,
  };
}

function toApiStatus(query: UseQueryResult<SystemInfo>): ApiStatus {
  if (query.isPending) return { state: "loading" };
  if (query.isSuccess) {
    return { state: "healthy", version: query.data.version, environment: query.data.environment };
  }
  const error = query.error;
  if (error instanceof ApiError && error.status !== undefined) {
    return { state: "unhealthy", status: error.status };
  }
  const timedOut = error instanceof ApiError && error.timedOut;
  return { state: "unreachable", reason: timedOut ? "timeout" : "network" };
}
