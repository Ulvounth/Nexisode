import { airingDay, compareAirings, airingOf, type Airing } from './airing';
import { addDays, localDay } from './day';
import type { Episode } from './episode';
import type { Show } from './show';

/** How many days the *Next 7 days* and *Recently published* sections reach. */
const WINDOW_DAYS = 7;

export interface ShowEpisodes {
  show: Show;
  episodes: readonly Episode[];
}

/** All episodes of one show that belong to one day. */
export interface OverviewRow {
  show: Show;
  /** 'YYYY-MM-DD' on the device's clock, or the airdate for an episode with no time. */
  day: string;
  /** In the order they were given, at least one. A season drop gives many. */
  episodes: Episode[];
  /** The earliest airing among `episodes`. */
  airing: Airing;
}

export interface Overview {
  /** *I dag*: today, whether published yet or not. Earliest first. */
  today: OverviewRow[];
  /** *Neste 7 dager*: tomorrow and the six days after it. Earliest first. */
  upcoming: OverviewRow[];
  /** *Nylig publisert*: the 7 days before today. Latest first. */
  recent: OverviewRow[];
}

/** Earliest first. The day is already on the row, so it is compared first. */
function byTime(a: OverviewRow, b: OverviewRow): number {
  if (a.day !== b.day) {
    return a.day < b.day ? -1 : 1;
  }
  return compareAirings(a.airing, b.airing);
}

function byShow(a: OverviewRow, b: OverviewRow): number {
  return a.show.id - b.show.id;
}

/**
 * Sorts the episodes of the followed shows into the three sections of the
 * overview (D-021, and "Episodeoversikten" in PRODUCT.md). Days are on the
 * device's clock at `now`. An episode with no usable date is left out, and so
 * is everything more than 7 days away from today. The input is not changed.
 * Throws a RangeError for an Invalid Date as `now`.
 */
export function buildOverview(
  shows: readonly ShowEpisodes[],
  now: Date,
): Overview {
  const today = localDay(now);
  const firstDay = addDays(today, -WINDOW_DAYS);
  const lastDay = addDays(today, WINDOW_DAYS);
  const overview: Overview = { today: [], upcoming: [], recent: [] };

  for (const { show, episodes } of shows) {
    const rowsByDay = new Map<string, OverviewRow>();
    for (const episode of episodes) {
      const airing = airingOf(episode);
      if (airing === null) {
        continue;
      }
      const day = airingDay(airing);
      if (day < firstDay || day > lastDay) {
        continue;
      }
      const row = rowsByDay.get(day);
      if (row === undefined) {
        rowsByDay.set(day, { show, day, episodes: [episode], airing });
      } else {
        row.episodes.push(episode);
        if (compareAirings(airing, row.airing) < 0) {
          row.airing = airing;
        }
      }
    }

    for (const row of rowsByDay.values()) {
      if (row.day === today) {
        overview.today.push(row);
      } else if (row.day > today) {
        overview.upcoming.push(row);
      } else {
        overview.recent.push(row);
      }
    }
  }

  // Rows at the same time go to the lower show ID, in every section.
  overview.today.sort((a, b) => byTime(a, b) || byShow(a, b));
  overview.upcoming.sort((a, b) => byTime(a, b) || byShow(a, b));
  overview.recent.sort((a, b) => byTime(b, a) || byShow(a, b));
  return overview;
}
