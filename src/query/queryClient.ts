import { QueryClient } from '@tanstack/react-query';

// TVmaze caches responses for up to 60 minutes (D-003), so asking sooner
// returns the same data.
const STALE_TIME_MS = 60 * 60 * 1000;

export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: STALE_TIME_MS,
        // The TVmaze module owns retry and respects Retry-After (D-014). A
        // second retry here would multiply the calls exactly when we are
        // rate-limited. The queries of the user's own data (Supabase) follow
        // the same rule: they report a failure and the user presses "Prøv
        // igjen".
        retry: false,
      },
    },
  });
}
