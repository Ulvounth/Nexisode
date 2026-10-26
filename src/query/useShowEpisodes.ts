import { queryOptions, useQuery } from '@tanstack/react-query';

import { correctWebAirstamps, getShowEpisodes } from '@/tvmaze';

import { showOptions } from './useShow';

/**
 * The query for the episodes of one show. Show details and the episode overview
 * both take it from here, so they share one cache entry (D-021).
 *
 * The airstamps TVmaze has put a day late are corrected here, once, when the
 * episodes are fetched (D-029), so the cache holds the corrected episodes and
 * whoever reads it gets the right dates. The correction depends on where the
 * show was first published, so the show is needed too. It is taken from the
 * show's own query (`ensureQueryData`): the cache when it is there, else one
 * fetch shared with every other reader of that query. A show that cannot be
 * fetched fails its episodes too, which is what the screens already do (a show
 * that does not exist cannot be shown whatever its episodes do).
 */
export function showEpisodesOptions(showId: number) {
  return queryOptions({
    queryKey: ['shows', showId, 'episodes'],
    queryFn: async ({ signal, client }) => {
      const [show, episodes] = await Promise.all([
        client.ensureQueryData(showOptions(showId)),
        getShowEpisodes(showId, { signal }),
      ]);
      return correctWebAirstamps(show, episodes);
    },
  });
}

/**
 * All regular episodes of a show, in airing order. Long-running shows have
 * thousands of episodes, so this is a separate query from `useShow`: the show
 * can be displayed while the episodes are still loading or have failed.
 */
export function useShowEpisodes(showId: number) {
  return useQuery(showEpisodesOptions(showId));
}
