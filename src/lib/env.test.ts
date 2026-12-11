import { parsePublicEnv } from "./env";

describe("parsePublicEnv", () => {
  it("accepts a valid API base URL", () => {
    expect(parsePublicEnv({ EXPO_PUBLIC_API_BASE_URL: "http://192.168.1.20:5080" })).toEqual({
      EXPO_PUBLIC_API_BASE_URL: "http://192.168.1.20:5080",
    });
  });

  it("rejects a missing API base URL with a readable error", () => {
    expect(() => parsePublicEnv({})).toThrow(/EXPO_PUBLIC_API_BASE_URL/);
  });

  it("rejects a value that is not a URL", () => {
    expect(() => parsePublicEnv({ EXPO_PUBLIC_API_BASE_URL: "localhost" })).toThrow(
      /EXPO_PUBLIC_API_BASE_URL/,
    );
  });
});
