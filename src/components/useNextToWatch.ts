import { useMemo } from 'react';

import type { Episode } from '@/domain/episode';
import { nextToWatch } from '@/domain/watched';

import type { Watching } from './watching';

/** For asking `nextToWatch` over a list that has the watched episodes taken out. */
const NO_WATCHED_IDS: ReadonlySet<number> = new Set();

/**
 * The first published episode the user has not marked (D-023), or null when there
 * is none or the user's progress is not ready. `episodes` is undefined while the
 * episodes are loading or have failed. `now` is read by the caller on every render.
 */
export function useNextToWatch(
  episodes: readonly Episode[] | undefined,
  watching: Watching,
  now: Date,
): Episode | null {
  const watchedIds = watching.status === 'ready' ? watching.watchedIds : null;
  // A long show has thousands of episodes, and the parent renders again each time
  // a season is opened or closed, so the ones not watched are picked out only
  // when the episodes or the watched ones change. What is left starts with the
  // next one to watch, or has only episodes that are not out, so asking on every
  // render is cheap, and the clock is read on every render like in the rows. Like
  // `useNextAiring`, it does not render by itself when time passes.
  const unwatched = useMemo(
    () =>
      episodes === undefined || watchedIds === null
        ? []
        : episodes.filter((episode) => !watchedIds.has(episode.id)),
    [episodes, watchedIds],
  );

  return nextToWatch(unwatched, NO_WATCHED_IDS, now);
}
