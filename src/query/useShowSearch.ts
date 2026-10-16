import { useQuery } from '@tanstack/react-query';

import { searchShows } from '@/tvmaze';

/**
 * Search results for `query`. A blank query does not fetch: the result stays
 * `pending` with `fetchStatus: 'idle'`, so callers handle "no search yet"
 * themselves.
 */
export function useShowSearch(query: string) {
  const trimmed = query.trim();

  return useQuery({
    queryKey: ['shows', 'search', trimmed],
    // Query aborts the request through `signal` when the query goes inactive.
    queryFn: ({ signal }) => searchShows(trimmed, { signal }),
    enabled: trimmed.length > 0,
  });
}
