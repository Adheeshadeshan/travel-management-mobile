import { z } from "zod";

/**
 * Public runtime configuration.
 * Expo inlines EXPO_PUBLIC_* variables into the JavaScript bundle at build time, so they are
 * visible to anyone with the app: never put secrets here.
 */
const publicEnvSchema = z.object({
  EXPO_PUBLIC_API_BASE_URL: z.url(),
});

export type PublicEnv = z.infer<typeof publicEnvSchema>;

export function parsePublicEnv(source: Record<string, string | undefined>): PublicEnv {
  const result = publicEnvSchema.safeParse(source);
  if (!result.success) {
    throw new Error(`Invalid environment variables:\n${z.prettifyError(result.error)}`);
  }
  return result.data;
}

let cached: PublicEnv | undefined;

export function getPublicEnv(): PublicEnv {
  // EXPO_PUBLIC_* must be referenced explicitly (not via process.env[key]) to be inlined.
  cached ??= parsePublicEnv({
    EXPO_PUBLIC_API_BASE_URL: process.env.EXPO_PUBLIC_API_BASE_URL,
  });
  return cached;
}
