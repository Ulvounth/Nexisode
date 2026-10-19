import {
  type QueryClient,
  useMutation,
  type UseMutationOptions,
  useQueryClient,
} from '@tanstack/react-query';

import { applyFollowChange } from '@/domain/followedShows';
import { followShow, unfollowShow } from '@/supabase';

import { followedShowsOptions } from './useFollowedShowIds';

export type FollowChange = {
  showId: number;
  /** `true` to follow the show, `false` to stop following it. */
  followed: boolean;
};

/**
 * What the mutation does, apart from React, so a test can run it directly.
 *
 * The cached list changes only after the database has confirmed the change.
 * That is why the button waits for the request instead of switching at once.
 */
export function setFollowedOptions(
  queryClient: QueryClient,
  userId: string,
): UseMutationOptions<void, Error, FollowChange> {
  return {
    mutationFn: ({ showId, followed }) =>
      followed ? followShow(showId) : unfollowShow(showId),

    onSuccess: async (_result, { showId, followed }) => {
      // The key is tagged with the type of the list, so `getQueryData` and
      // `setQueryData` below are typed by the query, not by what is written here.
      const { queryKey: key } = followedShowsOptions(userId);

      // A fetch of the list that is still on its way started before this
      // change and would put the old list back when it arrives.
      await queryClient.cancelQueries({ queryKey: key });

      const current = queryClient.getQueryData(key);
      if (current === undefined) {
        // Nothing to update (the list was never loaded, or the cancelled fetch
        // was its first). Ask the database for the real list instead. Not
        // awaited: the change is already confirmed, so the button should not
        // keep waiting for a whole list to arrive.
        void queryClient.invalidateQueries({ queryKey: key });
        return;
      }
      queryClient.setQueryData(
        key,
        applyFollowChange(current, showId, followed),
      );
    },
  };
}

/**
 * Follows or unfollows a show for `userId`. Call `mutate({ showId, followed })`.
 * `isPending` is true while the request runs, and `error` is a
 * `SupabaseDataError` if it fails.
 */
export function useSetFollowed(userId: string) {
  const queryClient = useQueryClient();
  return useMutation(setFollowedOptions(queryClient, userId));
}
