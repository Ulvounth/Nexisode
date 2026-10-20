import { airingDay, airingOf, isPublished } from './airing';
import { addDays, localDay } from './day';
import {
  dayEpisode,
  localTime,
  makeEpisode,
  makeShow,
  timedEpisode,
} from './fixtures';
import { buildOverview, type OverviewRow } from './overview';

/**
 * The date logic follows the device's time zone (D-021), so the same data gives
 * different answers in different zones. This is the shared set of cases that
 * `timeZones.<zone>.test.ts` runs, once per zone, in a test environment that
 * sets the zone (see `jest/timeZoneEnvironment.js`). The three zones were chosen
 * because each catches a kind of mistake the others cannot:
 * - Oslo: where the user is, and the clocks change 2026-10-25.
 * - Los Angeles: west of UTC, where a 'YYYY-MM-DD' read as UTC midnight lands on
 *   the day before.
 * - Auckland: far east of UTC, where the 12:00 UTC placeholder that TVmaze gives
 *   an episode with no time of day lands on the day after. That holds from UTC+12
 *   on, so in both NZST (UTC+12, 00:00 the next day) and NZDT (UTC+13, 01:00 the
 *   next day). The October dates below are NZDT.
 */
export type TestZone =
  'Europe/Oslo' | 'America/Los_Angeles' | 'Pacific/Auckland';

interface ZoneFacts {
  /**
   * `getTimezoneOffset()` (minutes west of UTC) on 2026-07-01. It only shows that
   * the zone took effect. July is winter in Auckland (UTC+12), unlike the
   * October dates in the cases, which are NZDT (UTC+13).
   */
  julyOffset: number;
  /** The day on the clock at 2026-10-20T01:00:00Z and at 2026-10-20T11:00:00Z. */
  localDays: { early: string; late: string };
  /** The section of the overview for the episode at 2026-10-20T01:00:00Z, at 10:00 UTC the same day. */
  eveningSection: 'today' | 'recent';
  /** A day on which the clocks change, and how many hours it has. */
  clockChange: { day: string; hours: number };
}

const zoneFacts: Record<TestZone, ZoneFacts> = {
  'Europe/Oslo': {
    julyOffset: -120,
    localDays: { early: '2026-10-20', late: '2026-10-20' },
    eveningSection: 'today',
    clockChange: { day: '2026-10-25', hours: 25 },
  },
  'America/Los_Angeles': {
    julyOffset: 420,
    localDays: { early: '2026-10-19', late: '2026-10-20' },
    eveningSection: 'recent',
    clockChange: { day: '2026-11-01', hours: 25 },
  },
  'Pacific/Auckland': {
    julyOffset: -720,
    localDays: { early: '2026-10-20', late: '2026-10-21' },
    eveningSection: 'today',
    clockChange: { day: '2026-09-27', hours: 23 },
  },
};

const HOUR_MS = 60 * 60 * 1000;

function daysOf(rows: OverviewRow[], showId: number): string[] {
  return rows.filter((row) => row.show.id === showId).map((row) => row.day);
}

export function describeInTimeZone(zone: TestZone): void {
  const facts = zoneFacts[zone];

  describe(zone, () => {
    it('runs in this time zone', () => {
      expect(process.env.TZ).toBe(zone);
      expect(new Date('2026-07-01T12:00:00Z').getTimezoneOffset()).toBe(
        facts.julyOffset,
      );
    });

    it('gives the day on the clock of the zone for an instant', () => {
      expect(localDay(new Date('2026-10-20T01:00:00Z'))).toBe(
        facts.localDays.early,
      );
      expect(localDay(new Date('2026-10-20T11:00:00Z'))).toBe(
        facts.localDays.late,
      );
    });

    describe('an American evening episode', () => {
      // 21:00 on the US east coast on 2026-10-19, which is 01:00 UTC on the 20th.
      const evening = makeEpisode(1, {
        airdate: '2026-10-19',
        airtime: '21:00',
        airstamp: '2026-10-20T01:00:00+00:00',
      });
      const now = new Date('2026-10-20T10:00:00Z');

      it('belongs to the day it comes out on the clock of the zone, not to its airdate', () => {
        const airing = airingOf(evening);

        expect(airing && airingDay(airing)).toBe(facts.localDays.early);
      });

      it('is in the section for that day', () => {
        const overview = buildOverview(
          [{ show: makeShow(1), episodes: [evening] }],
          now,
        );

        const rows = overview[facts.eveningSection];
        expect(rows.map((row) => row.day)).toEqual([facts.localDays.early]);
        const others = [overview.today, overview.upcoming, overview.recent]
          .filter((section) => section !== rows)
          .flat();
        expect(others).toEqual([]);
      });
    });

    describe('an episode with only a day', () => {
      it('keeps the airdate whatever the placeholder airstamp says on this clock', () => {
        // In Auckland on 2026-10-20 (NZDT, UTC+13) the placeholder 12:00 UTC is
        // 01:00 on the 21st.
        const episode = dayEpisode(1, '2026-10-20');
        const airing = airingOf(episode);

        expect(airing && airingDay(airing)).toBe('2026-10-20');
        const overview = buildOverview(
          [{ show: makeShow(1), episodes: [episode] }],
          localTime('2026-10-20', '12:00'),
        );
        expect(overview.today.map((row) => row.day)).toEqual(['2026-10-20']);
      });

      it('is published at midnight on the clock, not at midnight UTC', () => {
        // Read as UTC midnight, 2026-10-20 would be 17:00 or 16:00 on the 19th in Los Angeles.
        const airing = airingOf(dayEpisode(1, '2026-10-20'));

        expect(airing).not.toBeNull();
        if (airing) {
          expect(isPublished(airing, localTime('2026-10-19', '23:59'))).toBe(
            false,
          );
          expect(isPublished(airing, localTime('2026-10-20', '00:00'))).toBe(
            true,
          );
        }
      });
    });

    describe('the day the clocks change', () => {
      const { day, hours } = facts.clockChange;

      it('has the number of hours these cases assume', () => {
        const start = localTime(day, '00:00').getTime();
        const end = localTime(addDays(day, 1), '00:00').getTime();

        expect((end - start) / HOUR_MS).toBe(hours);
      });

      it('still counts each day as one day', () => {
        expect(addDays(addDays(day, -1), 1)).toBe(day);
        expect(addDays(day, 1)).toBe(
          localDay(localTime(addDays(day, 1), '12:00')),
        );
        expect(localDay(localTime(day, '00:30'))).toBe(day);
        expect(localDay(localTime(day, '23:30'))).toBe(day);
      });

      it.each(['00:30', '12:00', '23:30'])(
        'puts every day in the right section when it is %s',
        (time) => {
          const now = localTime(day, time);
          const offsets = Array.from({ length: 19 }, (_, i) => i - 9);
          const shows = [
            {
              show: makeShow(1),
              episodes: offsets.map((k) =>
                dayEpisode(100 + k, addDays(day, k)),
              ),
            },
            {
              show: makeShow(2),
              episodes: offsets.map((k) =>
                timedEpisode(200 + k, addDays(day, k), '12:00'),
              ),
            },
          ];

          const overview = buildOverview(shows, now);

          const upcoming = [1, 2, 3, 4, 5, 6, 7].map((k) => addDays(day, k));
          const recent = [-1, -2, -3, -4, -5, -6, -7].map((k) =>
            addDays(day, k),
          );
          for (const showId of [1, 2]) {
            expect(daysOf(overview.today, showId)).toEqual([day]);
            expect(daysOf(overview.upcoming, showId)).toEqual(upcoming);
            expect(daysOf(overview.recent, showId)).toEqual(recent);
          }
        },
      );

      it('puts episodes just after midnight and just before it on the right sides', () => {
        const shows = [
          {
            show: makeShow(1),
            episodes: [
              timedEpisode(1, addDays(day, -1), '23:30'),
              timedEpisode(2, day, '00:30'),
              timedEpisode(3, day, '23:30'),
              timedEpisode(4, addDays(day, 1), '00:30'),
            ],
          },
        ];

        const overview = buildOverview(shows, localTime(day, '12:00'));

        expect(
          overview.recent.map((row) => row.episodes.map((e) => e.id)),
        ).toEqual([[1]]);
        expect(
          overview.today.map((row) => row.episodes.map((e) => e.id)),
        ).toEqual([[2, 3]]);
        expect(
          overview.upcoming.map((row) => row.episodes.map((e) => e.id)),
        ).toEqual([[4]]);
      });
    });
  });
}
