import { airingOf, isPublished } from '@/domain/airing';
import { localDay } from '@/domain/day';
import type { OverviewRow } from '@/domain/overview';

/**
 * Whether a row in *I dag* should say that its episodes are out. That section
 * holds both what has come out today and what is still to come, and 'I dag kl.
 * 20:00' reads the same either way. It is true only when every episode in the
 * row is out, so a row never claims more than is true: a double episode with
 * one at 18:00 and one at 22:00 is not 'publisert' at 19:00. Rows on other days
 * need no mark: the sections say it, since everything before today is published
 * and everything after is not. An episode with only a day counts as published
 * from the start of that day, as everywhere else (D-021).
 */
export function isPublishedToday(row: OverviewRow, now: Date): boolean {
  return (
    row.day === localDay(now) &&
    row.episodes.every((episode) => {
      const airing = airingOf(episode);
      return airing !== null && isPublished(airing, now);
    })
  );
}
