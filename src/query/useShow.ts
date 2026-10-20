import { queryOptions, useQuery } from '@tanstack/react-query';

import { getShow } from '@/tvmaze';

/**
 * The query for one show by TVmaze ID. Show details, the list of followed shows
 * and the episode overview all take it from here, so they share one cache entry.
 */
export function showOptions(id: number) {
  return queryOptions({
    queryKey: ['shows', id],
    // Query aborts the request through `signal` when the query goes inactive.
    queryFn: ({ signal }) => getShow(id, { signal }),
  });
}

/** One show by TVmaze ID. */
export function useShow(id: number) {
  return useQuery(showOptions(id));
}
