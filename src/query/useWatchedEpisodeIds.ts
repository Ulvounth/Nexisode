import { queryOptions, useQuery } from '@tanstack/react-query';

import { listWatchedEpisodeIds } from '@/supabase';

/**
 * The key holds the user ID, so the next user to sign in on this device never
 * sees the list the previous one left in the cache (D-020), and the show ID,
 * since the list is read one show at a time (D-023).
 */
export function watchedEpisodesKey(userId: string, showId: number) {
  return ['watched-episodes', userId, showId] as const;
}

/**
 * The query for the IDs of the episodes of one show that the user has marked as
 * watched. The hook and the code that changes the cached list both take the key
 * from here (`options.queryKey`), and that key carries the type of the data, so
 * the two cannot drift apart without a type error. The cached data is the list
 * as the database gives it (`number[]`); `useWatchedEpisodeIds` turns it into a
 * set.
 */
export function watchedEpisodesOptions(userId: string, showId: number) {
  return queryOptions({
    queryKey: watchedEpisodesKey(userId, showId),
    queryFn: () => listWatchedEpisodeIds(showId),
    // Same reasoning as the list of followed shows: the list is ours and can
    // change on another device, so it is fetched again each time a component
    // starts using it, and the old list is shown meanwhile. A long show takes
    // more than one request to read.
    staleTime: 0,
  });
}

// A function of its own, not an arrow in the hook, so `select` gets the same
// function on every render and the set is made again only when the data changes.
function toSet(ids: number[]): ReadonlySet<number> {
  return new Set(ids);
}

/**
 * The TVmaze IDs of the episodes of `showId` that `userId` has marked as
 * watched, as a set. Call it only for a signed-in user: the database refuses the
 * request otherwise, and the list is read with the token of whoever is signed
 * in, not with `userId`, which only names the cache entry.
 */
export function useWatchedEpisodeIds(userId: string, showId: number) {
  return useQuery({
    ...watchedEpisodesOptions(userId, showId),
    select: toSet,
  });
}
