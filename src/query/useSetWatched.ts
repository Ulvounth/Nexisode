import {
  type QueryClient,
  useMutation,
  type UseMutationOptions,
  useQueryClient,
} from '@tanstack/react-query';

import { applyWatchedChange } from '@/domain/watched';
import { markEpisodesWatched, markEpisodeUnwatched } from '@/supabase';

import { watchedEpisodesOptions } from './useWatchedEpisodeIds';

export type WatchedChange =
  | {
      kind: 'mark';
      showId: number;
      /** All in one request: "mark everything up to and including this one" is one change. */
      episodeIds: readonly number[];
    }
  | { kind: 'unmark'; showId: number; episodeId: number };

/**
 * What the mutation does, apart from React, so a test can run it directly.
 *
 * Like following a show (D-020), the cached list changes only after the database
 * has confirmed the change (D-023). A failed change leaves the list as it was,
 * so there is nothing to roll back.
 */
export function setWatchedOptions(
  queryClient: QueryClient,
  userId: string,
): UseMutationOptions<void, Error, WatchedChange> {
  return {
    mutationFn: (change) =>
      change.kind === 'mark'
        ? markEpisodesWatched(change.showId, change.episodeIds)
        : markEpisodeUnwatched(change.episodeId),

    onSuccess: async (_result, change) => {
      // The key is tagged with the type of the list, so `getQueryData` and
      // `setQueryData` below are typed by the query, not by what is written here.
      const { queryKey: key } = watchedEpisodesOptions(userId, change.showId);

      // A fetch of the list that is still on its way started before this
      // change and would put the old list back when it arrives.
      await queryClient.cancelQueries({ queryKey: key });

      const current = queryClient.getQueryData(key);
      if (current === undefined) {
        // Nothing to update (the list was never loaded, or the cancelled fetch
        // was its first). Ask the database for the real list instead. Not
        // awaited: the change is already confirmed, so the screen should not
        // keep waiting for a whole list to arrive.
        void queryClient.invalidateQueries({ queryKey: key });
        return;
      }
      queryClient.setQueryData(
        key,
        change.kind === 'mark'
          ? applyWatchedChange(current, change.episodeIds, true)
          : applyWatchedChange(current, [change.episodeId], false),
      );
    },
  };
}

/**
 * Marks episodes of a show as watched or not watched for `userId`. Call
 * `mutate({ kind: 'mark', showId, episodeIds })` or
 * `mutate({ kind: 'unmark', showId, episodeId })`. `isPending` is true while the
 * request runs, and `error` is a `SupabaseDataError` if it fails. The state is
 * that of the latest call, so a screen that allows two changes at once cannot
 * tell them apart with it.
 */
export function useSetWatched(userId: string) {
  const queryClient = useQueryClient();
  return useMutation(setWatchedOptions(queryClient, userId));
}
