import { useQuery } from '@tanstack/react-query';

import { getShowEpisodes } from '@/tvmaze';

/**
 * All regular episodes of a show, in airing order. Long-running shows have
 * thousands of episodes, so this is a separate query from `useShow`: the show
 * can be displayed while the episodes are still loading or have failed.
 */
export function useShowEpisodes(showId: number) {
  return useQuery({
    queryKey: ['shows', showId, 'episodes'],
    queryFn: ({ signal }) => getShowEpisodes(showId, { signal }),
  });
}
