import { isValidDay } from './day';
import type { Episode } from './episode';
import type { Show } from './show';

/** Test data for the domain logic. Not used by the app. */

export function makeShow(id: number): Show {
  return {
    id,
    name: `Show ${id}`,
    status: 'running',
    premiered: null,
    ended: null,
    genres: [],
    summary: null,
    imageUrl: null,
    originalPlatform: null,
    tvmazeUrl: `https://www.tvmaze.com/shows/${id}`,
  };
}

export function makeEpisode(
  id: number,
  overrides: Partial<Episode> = {},
): Episode {
  return {
    id,
    season: 1,
    number: id,
    name: `Episode ${id}`,
    airdate: null,
    airtime: null,
    airstamp: null,
    runtimeMinutes: null,
    summary: null,
    imageUrl: null,
    ...overrides,
  };
}

/**
 * The moment 'HH:mm' on `day` ('YYYY-MM-DD') on the device's clock. A test that
 * builds its times this way gives the same answer in every time zone. Throws for
 * a day that does not exist or a time that is not 'HH:mm', since `Date` would
 * quietly roll '2026-02-30' over to March 2.
 */
export function localTime(day: string, time: string): Date {
  if (!isValidDay(day) || !/^\d{2}:\d{2}$/.test(time)) {
    throw new Error(`Not a day and a time: '${day}' '${time}'`);
  }
  return new Date(
    Number(day.slice(0, 4)),
    Number(day.slice(5, 7)) - 1,
    Number(day.slice(8, 10)),
    Number(time.slice(0, 2)),
    Number(time.slice(3, 5)),
  );
}

/** An episode with a time of day, published at 'HH:mm' on the device's `day`. */
export function timedEpisode(id: number, day: string, time: string): Episode {
  return makeEpisode(id, {
    airdate: day,
    airtime: time,
    airstamp: localTime(day, time).toISOString(),
  });
}

/** An episode with only a day, like TVmaze gives it: 12:00 UTC as placeholder. */
export function dayEpisode(id: number, day: string): Episode {
  return makeEpisode(id, {
    airdate: day,
    airtime: null,
    airstamp: `${day}T12:00:00+00:00`,
  });
}
