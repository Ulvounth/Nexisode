import { queryOptions, useQuery } from '@tanstack/react-query';

import { getShowEpisodes } from '@/tvmaze';

/**
 * The query for the episodes of one show. Show details and the episode overview
 * both take it from here, so they share one cache entry (D-021).
 */
export function showEpisodesOptions(showId: number) {
  return queryOptions({
    queryKey: ['shows', showId, 'episodes'],
    queryFn: ({ signal }) => getShowEpisodes(showId, { signal }),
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
