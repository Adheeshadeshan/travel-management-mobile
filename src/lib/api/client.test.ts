import { getText, REQUEST_TIMEOUT_MS } from "./client";
import { ApiError } from "./errors";
import { checkReady, READY_TIMEOUT_MS } from "./system";

jest.mock("@/lib/env", () => ({
  getPublicEnv: () => ({ EXPO_PUBLIC_API_BASE_URL: "http://api.test/" }),
}));

/** A fetch that never answers until its signal aborts, like a hanging API. */
function hangingFetch() {
  return jest.fn(
    (_url: string, init?: RequestInit) =>
      new Promise<Response>((_resolve, reject) => {
        init?.signal?.addEventListener("abort", () => {
          const abortError = new Error("Aborted");
          abortError.name = "AbortError";
          reject(abortError);
        });
      }),
  );
}

describe("api client", () => {
  const originalFetch = globalThis.fetch;

  afterEach(() => {
    globalThis.fetch = originalFetch;
    jest.useRealTimers();
  });

  it("builds the URL from EXPO_PUBLIC_API_BASE_URL and returns the body", async () => {
    const fetchMock = jest.fn(async () => ({ ok: true, status: 200, text: async () => "Healthy" }));
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    await expect(getText("/health/ready")).resolves.toBe("Healthy");
    expect(fetchMock).toHaveBeenCalledWith(
      "http://api.test/health/ready",
      expect.objectContaining({ signal: expect.any(Object) }),
    );
  });

  it("throws an ApiError with the status when the API answers with an error", async () => {
    globalThis.fetch = jest.fn(async () => ({ ok: false, status: 503 })) as unknown as typeof fetch;

    await expect(getText("/health/ready")).rejects.toMatchObject({
      name: "ApiError",
      status: 503,
    });
  });

  it("throws an ApiError without a status when the API is unreachable", async () => {
    globalThis.fetch = jest.fn(async () => {
      throw new TypeError("Network request failed");
    }) as unknown as typeof fetch;

    const error = await getText("/health/ready").catch((e: unknown) => e);

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status: undefined, message: "API is unreachable" });
  });

  it("times out a hanging request", async () => {
    jest.useFakeTimers();
    globalThis.fetch = hangingFetch() as unknown as typeof fetch;

    const result = getText("/health/ready").catch((e: unknown) => e);
    jest.advanceTimersByTime(REQUEST_TIMEOUT_MS);
    const error = await result;

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({
      status: undefined,
      timedOut: true,
      message: `API did not respond within ${REQUEST_TIMEOUT_MS} ms`,
    });
  });

  it("marks a network failure as not timed out", async () => {
    globalThis.fetch = jest.fn(async () => {
      throw new TypeError("Network request failed");
    }) as unknown as typeof fetch;

    await expect(getText("/health/ready")).rejects.toMatchObject({ timedOut: false });
  });

  it("gives checkReady longer than the default, for a database waking up", async () => {
    jest.useFakeTimers();
    globalThis.fetch = hangingFetch() as unknown as typeof fetch;
    let settled = false;

    const result = checkReady()
      .catch((e: unknown) => e)
      .finally(() => {
        settled = true;
      });

    // Past the default timeout: still waiting.
    jest.advanceTimersByTime(REQUEST_TIMEOUT_MS);
    await Promise.resolve();
    expect(settled).toBe(false);

    // At the readiness timeout: gives up.
    jest.advanceTimersByTime(READY_TIMEOUT_MS - REQUEST_TIMEOUT_MS);
    const error = await result;
    expect(error).toMatchObject({
      timedOut: true,
      message: `API did not respond within ${READY_TIMEOUT_MS} ms`,
    });
  });

  it("passes a caller's cancellation through instead of reporting the API as down", async () => {
    globalThis.fetch = hangingFetch() as unknown as typeof fetch;
    const controller = new AbortController();

    const result = getText("/health/ready", { signal: controller.signal }).catch((e: unknown) => e);
    controller.abort();
    const error = await result;

    expect(error).not.toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ name: "AbortError" });
  });
});
