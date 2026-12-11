// https://docs.expo.dev/guides/using-eslint/
const { defineConfig, globalIgnores } = require("eslint/config");
const expoConfig = require("eslint-config-expo/flat");
const prettier = require("eslint-config-prettier/flat");

module.exports = defineConfig([
  expoConfig,
  // Turn off stylistic rules that conflict with Prettier (Prettier owns formatting).
  prettier,
  globalIgnores(["dist/*", ".expo/*", "coverage/*", "src/lib/api/generated/*"]),
  {
    files: ["jest.setup.ts", "**/*.test.{ts,tsx}"],
    languageOptions: { globals: { jest: "readonly" } },
  },
]);
