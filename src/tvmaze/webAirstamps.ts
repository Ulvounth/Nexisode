import { airingOf } from '@/domain/airing';
import { isValidDay } from '@/domain/day';
import type { Episode } from '@/domain/episode';
import type { Show } from '@/domain/show';

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;

/** UTC-12 and UTC+14 are the westernmost and easternmost UTC offsets in use. */
const WESTERNMOST_OFFSET_MS = -12 * HOUR_MS;
const EASTERNMOST_OFFSET_MS = 14 * HOUR_MS;

/**
 * No streaming service keeps its schedule in a zone west of Alaska (UTC-9); the
 * zones further west (Hawaii, Samoa) have none. An offset west of this is read as
 * a shifted airstamp from the far east, so it is what makes a show in New Zealand
 * (UTC+12 and UTC+13) or Kiribati (UTC+14) detectable: a day late, their offset
 * is between UTC-12 and UTC-10, which is also a real zone.
 */
const WESTERNMOST_PLATFORM_OFFSET_MS = -9 * HOUR_MS;

/**
 * Countries whose television writes the hours after midnight as part of the day
 * before: 'Saturday 24:00' is Sunday 00:00. For a platform in one of them, the
 * airdate is the day of the schedule and TVmaze's airstamp is right, also on a
 * streaming service. Known for Japan (checked against the Tokyo MX schedule of
 * "Magical Explorer", which TVmaze has on AbemaTV). Other countries are not known
 * to differ; a show found to be wrong is added here (D-029).
 */
const SCHEDULE_DAY_COUNTRIES: readonly string[] = ['JP'];

const AIRTIME_PATTERN = /^(\d{2}):(\d{2})$/;

/**
 * The airdate and airtime as the wall clock of the show, read as if it were UTC
 * so that no time zone is involved. Null for a date or time that is not real.
 */
function wallClockMs(airdate: string, airtime: string): number | null {
  const time = AIRTIME_PATTERN.exec(airtime);
  if (time === null || !isValidDay(airdate)) {
    return null;
  }
  const hours = Number(time[1]);
  const minutes = Number(time[2]);
  if (hours > 23 || minutes > 59) {
    return null;
  }
  return Date.UTC(
    Number(airdate.slice(0, 4)),
    Number(airdate.slice(5, 7)) - 1,
    Number(airdate.slice(8, 10)),
    hours,
    minutes,
  );
}

/**
 * The airstamp one day earlier, when this one is a day late; otherwise null.
 *
 * The airdate and the airtime are the wall clock of the show, and the airstamp is
 * the same moment in UTC, so the two differ by a time zone offset. The airstamp is
 * a day late when it does not fit a zone a streaming service uses, but one day
 * earlier fits a real zone. TVmaze moves a time after midnight to the next day,
 * since the airdate of a late-night program is the day of its schedule. One day is
 * subtracted as 24 hours, so on the one day a year the clocks change in the show's
 * zone the result is an hour off.
 */
function correctedAirstamp(episode: Episode): string | null {
  const airing = airingOf(episode);
  if (
    airing === null ||
    airing.kind !== 'time' ||
    episode.airdate === null ||
    episode.airtime === null
  ) {
    return null;
  }
  const wallClock = wallClockMs(episode.airdate, episode.airtime);
  if (wallClock === null) {
    return null;
  }
  const offset = wallClock - airing.at.getTime();
  const fitsAsGiven =
    offset >= WESTERNMOST_PLATFORM_OFFSET_MS && offset <= EASTERNMOST_OFFSET_MS;
  const dayEarlier = offset + DAY_MS;
  const fitsDayEarlier =
    dayEarlier >= WESTERNMOST_OFFSET_MS && dayEarlier <= EASTERNMOST_OFFSET_MS;
  return !fitsAsGiven && fitsDayEarlier
    ? new Date(airing.at.getTime() - DAY_MS).toISOString()
    : null;
}

/**
 * The episodes of a show with the airstamps that TVmaze has put a day late moved
 * back (D-029). It applies to shows that were first published on a streaming
 * service (a web channel) and only to episodes with a time of day. For a TV
 * network the moment after midnight on the next day is right: a program in the
 * schedule of Monday night that starts at 00:35 does start on Tuesday. For a
 * streaming service the airdate is the day it comes out, and the time after
 * midnight is on that day, except for a platform in a country in
 * `SCHEDULE_DAY_COUNTRIES`. A show that has a TV network is a network show, as
 * `originalPlatform` has it. `airdate` and the other fields are not changed.
 *
 * Gives back the same array when nothing is changed. The input is not changed.
 */
export function correctWebAirstamps(
  show: Show,
  episodes: Episode[],
): Episode[] {
  const platform = show.originalPlatform;
  if (
    platform?.kind !== 'webChannel' ||
    (platform.countryCode !== null &&
      SCHEDULE_DAY_COUNTRIES.includes(platform.countryCode))
  ) {
    return episodes;
  }
  let changed = false;
  const corrected = episodes.map((episode) => {
    const airstamp = correctedAirstamp(episode);
    if (airstamp === null) {
      return episode;
    }
    changed = true;
    return { ...episode, airstamp };
  });
  return changed ? corrected : episodes;
}
