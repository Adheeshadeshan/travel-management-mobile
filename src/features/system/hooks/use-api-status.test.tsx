import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react-native";
import type { ReactNode } from "react";

import { ApiError, checkReady, getSystemInfo } from "@/lib/api";

import { useApiStatus } from "./use-api-status";

jest.mock("@/lib/api", () => ({
  ...jest.requireActual("@/lib/api"),
  checkReady: jest.fn(),
  getSystemInfo: jest.fn(),
}));

const mockCheckReady = jest.mocked(checkReady);
const mockGetSystemInfo = jest.mocked(getSystemInfo);

/** A fresh client per test, without retries, so error tests don't wait and state doesn't leak. */
function createWrapper() {
  const client = new QueryClient({
    // gcTime: Infinity stops the client scheduling cache clean-up timers that keep Jest alive.
    defaultOptions: { queries: { retry: false, gcTime: Infinity } },
  });
  return function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  };
}

describe("useApiStatus", () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  it("is healthy with version and environment when the API is ready", async () => {
    mockCheckReady.mockResolvedValue("Healthy");
    mockGetSystemInfo.mockResolvedValue({
      name: "Travel Management API",
      version: "1.0.0.0",
      environment: "Development",
    });

    const { result } = await renderHook(() => useApiStatus(), { wrapper: createWrapper() });

    await waitFor(() =>
      expect(result.current.status).toEqual({
        state: "healthy",
        version: "1.0.0.0",
        environment: "Development",
      }),
    );
  });

  it("is unhealthy with the status code when the readiness check fails", async () => {
    mockCheckReady.mockRejectedValue(new ApiError("API returned 503", "/health/ready", 503));

    const { result } = await renderHook(() => useApiStatus(), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.status).toEqual({ state: "unhealthy", status: 503 }));
    expect(mockGetSystemInfo).not.toHaveBeenCalled();
  });

  it("is unreachable with reason 'timeout' when the check timed out", async () => {
    mockCheckReady.mockRejectedValue(
      new ApiError("API did not respond within 15000 ms", "/health/ready", undefined, {
        timedOut: true,
      }),
    );

    const { result } = await renderHook(() => useApiStatus(), { wrapper: createWrapper() });

    await waitFor(() =>
      expect(result.current.status).toEqual({ state: "unreachable", reason: "timeout" }),
    );
  });

  it("is unreachable when there is no response, and recovers after retry", async () => {
    mockCheckReady.mockRejectedValueOnce(new ApiError("API is unreachable", "/health/ready"));

    const { result } = await renderHook(() => useApiStatus(), { wrapper: createWrapper() });
    await waitFor(() =>
      expect(result.current.status).toEqual({ state: "unreachable", reason: "network" }),
    );

    mockCheckReady.mockResolvedValue("Healthy");
    mockGetSystemInfo.mockResolvedValue({
      name: "Travel Management API",
      version: "1.0.0.0",
      environment: "Development",
    });
    await act(async () => result.current.retry());

    await waitFor(() => expect(result.current.status.state).toBe("healthy"));
  });
});
