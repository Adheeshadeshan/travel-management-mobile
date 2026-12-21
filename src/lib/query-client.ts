import { QueryClient } from "@tanstack/react-query";

/**
 * The app's single TanStack Query client: holds the cache for every query.
 * Created once at module scope; on a phone there is one user per app process, so sharing it is safe.
 * Tests should create their own client (with retry: false) instead of importing this one.
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // One quick retry covers brief network blips on mobile without a long wait before errors show.
      // Queries with a manual Retry button (e.g. the API health check) can set retry: false.
      retry: 1,
    },
  },
});
