import { useMemo } from 'react';

import {
  findNextAiring,
  type NextAiring,
  unpublishedEpisodes,
} from '@/domain/airing';
import type { Episode } from '@/domain/episode';

/**
 * The next episode to come out, or null when there is none (the show has ended,
 * or TVmaze has no date for what is left). `episodes` is undefined while the
 * episodes are loading or have failed.
 */
export function useNextAiring(
  episodes: readonly Episode[] | undefined,
  now: Date,
): NextAiring | null {
  // A long show has thousands of episodes, and the parent renders again each time
  // a season is opened or closed, so the whole list is scanned only when the
  // episodes change. What is left (usually a few) is all that can be next later.
  const unpublished = useMemo(
    () =>
      episodes === undefined ? [] : unpublishedEpisodes(episodes, new Date()),
    [episodes],
  );

  // `now` is read by the caller on every render, so a screen that has been open
  // for a while shows the right day and the right episode the next time it
  // renders. It does not render by itself when time passes, so a screen left
  // completely idle can be out of date until something makes it render.
  return findNextAiring(unpublished, now);
}
