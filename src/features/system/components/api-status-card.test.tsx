import { fireEvent, render, screen } from "@testing-library/react-native";

import { ApiStatusCard } from "./api-status-card";

describe("ApiStatusCard", () => {
  it("shows a loading message while the first check runs", async () => {
    await render(<ApiStatusCard status={{ state: "loading" }} onRetry={jest.fn()} />);

    expect(screen.getByText("Checking API status…")).toBeOnTheScreen();
    expect(screen.queryByRole("button", { name: "Retry" })).not.toBeOnTheScreen();
  });

  it("shows 'API healthy' with the version and environment, without a Retry button", async () => {
    await render(
      <ApiStatusCard
        status={{ state: "healthy", version: "1.0.0.0", environment: "Development" }}
        onRetry={jest.fn()}
      />,
    );

    expect(screen.getByText("API healthy")).toBeOnTheScreen();
    expect(screen.getByText("v1.0.0.0 · Development")).toBeOnTheScreen();
    expect(screen.queryByRole("button", { name: "Retry" })).not.toBeOnTheScreen();
  });

  it("shows an error with the status code and a working Retry button when unhealthy", async () => {
    const onRetry = jest.fn();
    await render(<ApiStatusCard status={{ state: "unhealthy", status: 503 }} onRetry={onRetry} />);

    expect(screen.getByRole("alert", { name: "API unavailable" })).toBeOnTheScreen();
    expect(screen.getByText(/status 503/)).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole("button", { name: "Retry" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("explains how to reach the API from a device when unreachable", async () => {
    await render(
      <ApiStatusCard status={{ state: "unreachable", reason: "network" }} onRetry={jest.fn()} />,
    );

    expect(screen.getByText(/could not be reached/i)).toBeOnTheScreen();
    expect(screen.getByText(/EXPO_PUBLIC_API_BASE_URL/)).toBeOnTheScreen();
    expect(screen.getByRole("button", { name: "Retry" })).toBeOnTheScreen();
  });

  it("says the database may be waking up when the check timed out", async () => {
    await render(
      <ApiStatusCard status={{ state: "unreachable", reason: "timeout" }} onRetry={jest.fn()} />,
    );

    expect(screen.getByText(/taking too long to respond/i)).toBeOnTheScreen();
    expect(screen.getByText(/database may be waking up/i)).toBeOnTheScreen();
    expect(screen.queryByText(/could not be reached/i)).not.toBeOnTheScreen();
    expect(screen.getByRole("button", { name: "Retry" })).toBeOnTheScreen();
  });

  it("disables the Retry button while a retry is running", async () => {
    const onRetry = jest.fn();
    await render(
      <ApiStatusCard
        status={{ state: "unreachable", reason: "network" }}
        onRetry={onRetry}
        isRetrying
      />,
    );

    const button = screen.getByRole("button", { name: "Retrying…" });
    expect(button).toBeDisabled();
    await fireEvent.press(button);
    expect(onRetry).not.toHaveBeenCalled();
  });
});
