import { render, screen } from "@testing-library/react-native";

import HomeScreen from "@/app/index";

describe("HomeScreen", () => {
  it("shows the app heading", async () => {
    await render(<HomeScreen />);

    expect(screen.getByRole("header", { name: "Your trips, in one place" })).toBeOnTheScreen();
  });

  it("explains that sign-in is not available yet", async () => {
    await render(<HomeScreen />);

    expect(screen.getByText(/sign-in is coming soon/i)).toBeOnTheScreen();
  });
});
