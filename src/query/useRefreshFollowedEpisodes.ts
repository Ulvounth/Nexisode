import {
  hashKey,
  type Query,
  type QueryClient,
  useQueryClient,
} from '@tanstack/react-query';
import { useCallback, useState } from 'react';

import { followedEpisodesQueries } from './useFollowedEpisodes';

/**
 * Fetches again the queries of `showIds` that `wanted` picks out, and returns the
 * errors this fetch left hidden. A fetch that is already running is not
 * cancelled and started over, which would send the same request again and put it
 * last in the rate limiter's queue (D-021). The promise never rejects.
 *
 * A show that has data from before and fails again is not an error to
 * `useFollowedEpisodes`, which puts data before error: the overview keeps the old
 * data. The caller gets those errors here, since a refresh that fails is
 * otherwise invisible. A show without data that fails is reported by the hook.
 */
function refetchFollowed(
  queryClient: QueryClient,
  showIds: readonly number[],
  wanted: (query: Query) => boolean,
): Promise<Error[]> {
  const hashes = new Set(
    followedEpisodesQueries(showIds).map(({ queryKey }) => hashKey(queryKey)),
  );
  const filters = {
    predicate: (query: Query) => hashes.has(query.queryHash) && wanted(query),
  };
  // The queries this call asks for, so the failures it reports are its own and
  // not those of an older fetch that nothing asked about now.
  const asked = queryClient.getQueryCache().findAll(filters);

  return queryClient
    .refetchQueries(filters, { cancelRefetch: false })
    .then(() =>
      asked.flatMap(({ state }) =>
        state.status === 'error' &&
        state.data !== undefined &&
        state.error !== null
          ? [state.error]
          : [],
      ),
    );
}

/**
 * Fetches again what is out of date: the data older than the stale time (an
 * hour, which is as long as TVmaze caches, D-003) and the shows that failed.
 * What is fresh stays as it is, since asking TVmaze again within the hour gives
 * the same answer, and 30 shows would be 60 calls through the rate limiter.
 */
export function refreshFollowedEpisodes(
  queryClient: QueryClient,
  showIds: readonly number[],
): Promise<Error[]> {
  return refetchFollowed(queryClient, showIds, (query) => query.isStale());
}

/**
 * Fetches again only what failed. "Prøv igjen" is for that, and should not queue
 * the calls for every show that happens to be over an hour old ahead of the
 * ones the user is waiting for.
 */
export function retryFollowedEpisodes(
  queryClient: QueryClient,
  showIds: readonly number[],
): Promise<Error[]> {
  return refetchFollowed(
    queryClient,
    showIds,
    (query) => query.state.status === 'error',
  );
}

/**
 * `refresh` (pull down) and `retry` ("Prøv igjen") for the shows in `showIds`,
 * whether either is running, and the error of a refresh that failed on shows
 * that already had data. Starting a new one clears the error.
 */
export function useRefreshFollowedEpisodes(showIds: readonly number[]) {
  const queryClient = useQueryClient();
  // A count and not a flag: with two running, the first to finish must not turn
  // the indicator off while the other is still fetching.
  const [running, setRunning] = useState(0);
  const [refreshError, setRefreshError] = useState<Error | null>(null);

  const run = useCallback(
    async (fetchAgain: typeof refreshFollowedEpisodes) => {
      setRunning((count) => count + 1);
      setRefreshError(null);
      try {
        const errors = await fetchAgain(queryClient, showIds);
        setRefreshError(errors[0] ?? null);
      } finally {
        setRunning((count) => count - 1);
      }
    },
    [queryClient, showIds],
  );
  const refresh = useCallback(() => run(refreshFollowedEpisodes), [run]);
  const retry = useCallback(() => run(retryFollowedEpisodes), [run]);

  return { refresh, retry, refreshing: running > 0, refreshError };
}
