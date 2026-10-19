import { queryOptions, useQuery } from '@tanstack/react-query';

import { listFollowedShowIds } from '@/supabase';

/**
 * The key holds the user ID, so the next user to sign in on this device never
 * sees the list the previous one left in the cache (D-020).
 */
export function followedShowsKey(userId: string) {
  return ['followed-shows', userId] as const;
}

/**
 * The query for the list of followed show IDs. The hook and the code that
 * changes the cached list both take the key from here (`options.queryKey`), and
 * that key carries the type of the data, so the two cannot drift apart without
 * a type error.
 */
export function followedShowsOptions(userId: string) {
  return queryOptions({
    queryKey: followedShowsKey(userId),
    queryFn: () => listFollowedShowIds(),
    // The default stale time (an hour) matches TVmaze's own cache (D-003). This
    // list is ours, it is small, and it can change on another device, so it is
    // fetched again each time a component starts using it (when it mounts), and
    // the old list is shown meanwhile. It is not fetched again when the user
    // returns to a tab that is already open: focus is not wired to Query
    // (D-016). Opening a show does fetch it, since the follow button mounts.
    staleTime: 0,
  });
}

/**
 * The TVmaze IDs of the shows `userId` follows, most recently followed first.
 * Call it only for a signed-in user: the database refuses the request
 * otherwise, and the list is read with the token of whoever is signed in, not
 * with `userId`, which only names the cache entry.
 */
export function useFollowedShowIds(userId: string) {
  return useQuery(followedShowsOptions(userId));
}
