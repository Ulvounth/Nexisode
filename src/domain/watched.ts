import { airingOf, isPublished } from './airing';
import { assertValidInstant } from './day';
import type { Episode } from './episode';

/**
 * Whether the episode is out at `now`, which is what it takes to be marked as
 * watched (D-023). An episode with no usable date is never out. Throws a
 * RangeError for an Invalid Date as `now`, also for an episode with no date.
 */
export function isPublishedEpisode(episode: Episode, now: Date): boolean {
  assertValidInstant(now);
  const airing = airingOf(episode);
  return airing !== null && isPublished(airing, now);
}

/**
 * *Neste å se* (D-023): the first episode in the order of `episodes` that is
 * published at `now` and not in `watchedIds`, or null when the show has none (the
 * user is caught up, or nothing is out yet). The order of the list is the order of
 * the show (TVmaze lists episodes in airing order), so the result does not depend
 * on the airing times themselves. Watched IDs that are not in `episodes` are
 * ignored. Throws a RangeError for an Invalid Date as `now`, also when there are
 * no episodes.
 */
export function nextToWatch(
  episodes: readonly Episode[],
  watchedIds: ReadonlySet<number>,
  now: Date,
): Episode | null {
  assertValidInstant(now);
  return (
    episodes.find(
      (episode) =>
        !watchedIds.has(episode.id) && isPublishedEpisode(episode, now),
    ) ?? null
  );
}

/**
 * The IDs "mark everything up to and including this one" marks (D-023): the
 * episodes that are published at `now`, from the start of `episodes` up to and
 * including the one with `episodeId`. Episodes that are already watched are
 * included, since marking them again changes nothing. Gives an empty list when
 * `episodeId` is not in `episodes` or is not published itself, since an episode
 * that cannot be marked cannot be where the marking ends. Throws a RangeError for
 * an Invalid Date as `now`, also when there are no episodes.
 */
export function episodeIdsThrough(
  episodes: readonly Episode[],
  episodeId: number,
  now: Date,
): number[] {
  assertValidInstant(now);
  const ids: number[] = [];
  for (const episode of episodes) {
    const published = isPublishedEpisode(episode, now);
    if (published) {
      ids.push(episode.id);
    }
    if (episode.id === episodeId) {
      return published ? ids : [];
    }
  }
  return [];
}

/**
 * The watched episode IDs of a show after `episodeIds` were marked as watched
 * (`watched` true) or as not watched. `ids` is the list as the database gives it,
 * ascending and without repeats, and so is the result. A new list: the input is
 * not changed. Marking an episode that is already in the list, or unmarking one
 * that is not, changes nothing.
 */
export function applyWatchedChange(
  ids: readonly number[],
  episodeIds: readonly number[],
  watched: boolean,
): number[] {
  if (watched) {
    return [...new Set([...ids, ...episodeIds])].sort((a, b) => a - b);
  }
  const unmarked = new Set(episodeIds);
  return ids.filter((id) => !unmarked.has(id));
}
