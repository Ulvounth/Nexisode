import { assertValidInstant, isValidDay, localDay } from './day';
import type { Episode } from './episode';

/**
 * A date and time with an explicit offset, like TVmaze's
 * '2022-02-26T03:00:00+00:00'. This is the form `new Date` reads the same way on
 * every engine. Without an offset ('2026-10-20T20:00:00' or '2026-10-20') the
 * text means local time or UTC midnight depending on the form and the engine, so
 * it is not trusted.
 */
const AIRSTAMP_PATTERN =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d{3})?)?(?:Z|[+-]\d{2}:\d{2})$/;

/**
 * When an episode is published, as far as TVmaze tells us:
 * - `time`: at an exact moment. TVmaze has a time of day for the episode.
 * - `day`: on a day, with no time of day (typically a streaming release). It
 *   counts as published from the start of that day.
 */
export type Airing = { kind: 'time'; at: Date } | { kind: 'day'; day: string };

export interface NextAiring {
  episode: Episode;
  airing: Airing;
}

/**
 * The airing of an episode, or null when TVmaze gives no usable date. Without
 * `airtime`, `airstamp` is only a 12:00 UTC placeholder, so it is not trusted:
 * the day comes from `airdate`. The same goes for an `airstamp` with no offset
 * or that cannot be read.
 */
export function airingOf(episode: Episode): Airing | null {
  if (
    episode.airtime !== null &&
    episode.airstamp !== null &&
    AIRSTAMP_PATTERN.test(episode.airstamp)
  ) {
    const at = new Date(episode.airstamp);
    if (!Number.isNaN(at.getTime())) {
      return { kind: 'time', at };
    }
  }
  if (episode.airdate !== null && isValidDay(episode.airdate)) {
    return { kind: 'day', day: episode.airdate };
  }
  return null;
}

/** The day on the device's clock that the airing belongs to. */
export function airingDay(airing: Airing): string {
  return airing.kind === 'time' ? localDay(airing.at) : airing.day;
}

/**
 * Whether the airing has happened at `now`. An airing with only a day has
 * happened from the start of that day on the device's clock. Throws a RangeError
 * for an Invalid Date as `now`.
 */
export function isPublished(airing: Airing, now: Date): boolean {
  assertValidInstant(now);
  if (airing.kind === 'time') {
    return airing.at.getTime() <= now.getTime();
  }
  return airing.day <= localDay(now);
}

/**
 * Orders airings by time: first the day, and within a day first the airings with
 * only a day (published from the start of it), then the timed ones by moment.
 */
export function compareAirings(a: Airing, b: Airing): number {
  const dayA = airingDay(a);
  const dayB = airingDay(b);
  if (dayA !== dayB) {
    return dayA < dayB ? -1 : 1;
  }
  if (a.kind === 'time' && b.kind === 'time') {
    return a.at.getTime() - b.at.getTime();
  }
  if (a.kind === b.kind) {
    return 0;
  }
  return a.kind === 'day' ? -1 : 1;
}

/**
 * The episodes that have a date and are not published at `now`, in the given
 * order. Time only publishes more episodes, so for a `later` that is not before
 * `now`, `findNextAiring(result, later)` gives the same answer as
 * `findNextAiring(episodes, later)`. That lets a screen scan a long list once and
 * ask again later over what is left. Throws a RangeError for an Invalid Date as
 * `now`.
 */
export function unpublishedEpisodes(
  episodes: readonly Episode[],
  now: Date,
): Episode[] {
  assertValidInstant(now);
  return episodes.filter((episode) => {
    const airing = airingOf(episode);
    return airing !== null && !isPublished(airing, now);
  });
}

/**
 * The first episode that is not published yet, or null when there is none (the
 * show has ended, or TVmaze has no date for what is left). Does not rely on the
 * order of `episodes`; of several episodes with the same airing, the first one
 * in the list wins. Throws a RangeError for an Invalid Date as `now`, also when
 * there are no episodes.
 */
export function findNextAiring(
  episodes: readonly Episode[],
  now: Date,
): NextAiring | null {
  assertValidInstant(now);
  let next: NextAiring | null = null;
  for (const episode of episodes) {
    const airing = airingOf(episode);
    if (airing === null || isPublished(airing, now)) {
      continue;
    }
    if (next === null || compareAirings(airing, next.airing) < 0) {
      next = { episode, airing };
    }
  }
  return next;
}
