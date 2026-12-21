import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react-native";

import HomeScreen from "@/app/index";

jest.mock("@/lib/env", () => ({
  getPublicEnv: () => ({ EXPO_PUBLIC_API_BASE_URL: "http://api.test" }),
}));

const systemInfo = {
  name: "Travel Management API",
  version: "1.0.0.0",
  environment: "Development",
};

type FakeResponse = {
  ok: boolean;
  status: number;
  text?: () => Promise<string>;
  json?: () => Promise<unknown>;
};

/** Stubs global fetch, answering each API path (or failing like a stopped API when missing). */
function mockFetch(routes: Record<string, FakeResponse>) {
  const fetchMock = jest.fn(async (url: string) => {
    const route = routes[new URL(url).pathname];
    if (!route) throw new TypeError("Network request failed");
    return route;
  });
  globalThis.fetch = fetchMock as unknown as typeof fetch;
  return fetchMock;
}

const healthyApi: Record<string, FakeResponse> = {
  "/health/ready": { ok: true, status: 200, text: async () => "Healthy" },
  "/api/v1/system/info": { ok: true, status: 200, json: async () => systemInfo },
};

async function renderHomeScreen() {
  const client = new QueryClient({
    // gcTime: Infinity stops the client scheduling cache clean-up timers that keep Jest alive.
    defaultOptions: { queries: { retry: false, gcTime: Infinity } },
  });
  await render(
    <QueryClientProvider client={client}>
      <HomeScreen />
    </QueryClientProvider>,
  );
}

describe("HomeScreen", () => {
  const originalFetch = globalThis.fetch;

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it("shows the app heading", async () => {
    mockFetch(healthyApi);
    await renderHomeScreen();

    expect(screen.getByRole("header", { name: "Your trips, in one place" })).toBeOnTheScreen();
  });

  it("explains that sign-in is not available yet", async () => {
    mockFetch(healthyApi);
    await renderHomeScreen();

    expect(screen.getByText(/sign-in is coming soon/i)).toBeOnTheScreen();
  });

  it("shows 'API healthy' with the version when the API is running", async () => {
    mockFetch(healthyApi);
    await renderHomeScreen();

    expect(await screen.findByText("API healthy")).toBeOnTheScreen();
    expect(screen.getByText("v1.0.0.0 · Development")).toBeOnTheScreen();
  });

  it("shows the error state with Retry when the API is stopped, and recovers on retry", async () => {
    const fetchMock = mockFetch({}); // every request fails like a stopped API
    await renderHomeScreen();

    expect(await screen.findByRole("alert", { name: "API unavailable" })).toBeOnTheScreen();
    expect(fetchMock).toHaveBeenCalledWith("http://api.test/health/ready", expect.anything());

    mockFetch(healthyApi); // API comes back
    await fireEvent.press(screen.getByRole("button", { name: "Retry" }));

    expect(await screen.findByText("API healthy")).toBeOnTheScreen();
  });
});
