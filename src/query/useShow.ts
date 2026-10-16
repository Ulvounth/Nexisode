import { useQuery } from '@tanstack/react-query';

import { getShow } from '@/tvmaze';

/** One show by TVmaze ID. */
export function useShow(id: number) {
  return useQuery({
    queryKey: ['shows', id],
    // Query aborts the request through `signal` when the query goes inactive.
    queryFn: ({ signal }) => getShow(id, { signal }),
  });
}
