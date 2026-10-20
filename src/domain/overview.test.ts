import { addDays } from './day';
import {
  dayEpisode,
  localTime,
  makeEpisode,
  makeShow,
  timedEpisode,
} from './fixtures';
import { buildOverview, type OverviewRow } from './overview';

// These tests build their times on the device's clock (`localTime`), so they give
// the same answer in every time zone. Zone-specific cases are in `timeZones.*`.

const today = '2026-10-20';
const now = localTime(today, '12:00');

/** The show and episode IDs of a section, for short expectations. */
function ids(rows: OverviewRow[]): string[] {
  return rows.map(
    (row) => `${row.show.id}:${row.episodes.map((e) => e.id).join(',')}`,
  );
}

describe('buildOverview', () => {
  it('gives three empty sections for no shows, and for shows with no episodes', () => {
    const empty = { today: [], upcoming: [], recent: [] };

    expect(buildOverview([], now)).toEqual(empty);
    expect(buildOverview([{ show: makeShow(1), episodes: [] }], now)).toEqual(
      empty,
    );
  });

  it('sorts episodes into today, the next 7 days and the 7 days before today', () => {
    const show = makeShow(1);
    const episodes = [
      dayEpisode(1, addDays(today, -8)),
      dayEpisode(2, addDays(today, -7)),
      dayEpisode(3, addDays(today, -1)),
      dayEpisode(4, today),
      dayEpisode(5, addDays(today, 1)),
      dayEpisode(6, addDays(today, 7)),
      dayEpisode(7, addDays(today, 8)),
    ];

    const overview = buildOverview([{ show, episodes }], now);

    expect(ids(overview.recent)).toEqual(['1:3', '1:2']);
    expect(ids(overview.today)).toEqual(['1:4']);
    expect(ids(overview.upcoming)).toEqual(['1:5', '1:6']);
  });

  it('shows today whether the episode is published yet or not', () => {
    const shows = [
      { show: makeShow(1), episodes: [timedEpisode(11, today, '08:00')] },
      { show: makeShow(2), episodes: [timedEpisode(21, today, '20:00')] },
    ];

    const overview = buildOverview(shows, now);

    expect(ids(overview.today)).toEqual(['1:11', '2:21']);
  });

  it('keeps the same sections at the start and the end of the day', () => {
    const episodes = [
      timedEpisode(1, addDays(today, -1), '23:59'),
      timedEpisode(2, today, '00:00'),
      timedEpisode(3, today, '23:59'),
      timedEpisode(4, addDays(today, 1), '00:00'),
    ];
    const shows = [{ show: makeShow(1), episodes }];

    for (const time of ['00:00', '12:00', '23:59']) {
      const overview = buildOverview(shows, localTime(today, time));

      expect(ids(overview.recent)).toEqual(['1:1']);
      expect(ids(overview.today)).toEqual(['1:2,3']);
      expect(ids(overview.upcoming)).toEqual(['1:4']);
    }
  });

  it('changes sections when the day changes', () => {
    const shows = [
      { show: makeShow(1), episodes: [dayEpisode(1, '2026-10-21')] },
    ];

    expect(
      ids(buildOverview(shows, localTime('2026-10-20', '23:59')).upcoming),
    ).toEqual(['1:1']);
    expect(
      ids(buildOverview(shows, localTime('2026-10-21', '00:00')).today),
    ).toEqual(['1:1']);
    expect(
      ids(buildOverview(shows, localTime('2026-10-22', '00:00')).recent),
    ).toEqual(['1:1']);
  });

  it('leaves out episodes without a usable date', () => {
    const episodes = [
      makeEpisode(1),
      makeEpisode(2, { airdate: '2026-02-30' }),
      makeEpisode(3, { airstamp: `${today}T12:00:00+00:00` }),
      dayEpisode(4, today),
    ];

    const overview = buildOverview([{ show: makeShow(1), episodes }], now);

    expect(ids(overview.today)).toEqual(['1:4']);
    expect(overview.upcoming).toEqual([]);
    expect(overview.recent).toEqual([]);
  });

  it('gives one row for the episodes of a show that come out on the same day', () => {
    const show = makeShow(1);
    const tomorrow = addDays(today, 1);
    const episodes = [1, 2, 3, 4, 5, 6, 7, 8].map((id) =>
      dayEpisode(id, tomorrow),
    );

    const overview = buildOverview([{ show, episodes }], now);

    expect(overview.upcoming).toHaveLength(1);
    expect(overview.upcoming[0]).toEqual({
      show,
      day: tomorrow,
      episodes,
      airing: { kind: 'day', day: tomorrow },
    });
  });

  it('keeps the order of the episodes within a row, and takes the earliest airing', () => {
    const episodes = [
      timedEpisode(1, today, '21:00'),
      timedEpisode(2, today, '18:00'),
      timedEpisode(3, today, '19:30'),
    ];

    const overview = buildOverview([{ show: makeShow(1), episodes }], now);

    expect(ids(overview.today)).toEqual(['1:1,2,3']);
    expect(overview.today[0]?.airing).toEqual({
      kind: 'time',
      at: localTime(today, '18:00'),
    });
  });

  it('gives separate rows for different days of the same show', () => {
    const episodes = [
      dayEpisode(1, addDays(today, 2)),
      dayEpisode(2, addDays(today, 3)),
      dayEpisode(3, addDays(today, 3)),
    ];

    const overview = buildOverview([{ show: makeShow(1), episodes }], now);

    expect(ids(overview.upcoming)).toEqual(['1:1', '1:2,3']);
    expect(overview.upcoming.map((row) => row.day)).toEqual([
      addDays(today, 2),
      addDays(today, 3),
    ]);
  });

  it('gives separate rows for different shows on the same day', () => {
    const shows = [
      { show: makeShow(1), episodes: [timedEpisode(11, today, '21:00')] },
      { show: makeShow(2), episodes: [timedEpisode(21, today, '18:00')] },
    ];

    const overview = buildOverview(shows, now);

    expect(ids(overview.today)).toEqual(['2:21', '1:11']);
  });

  it('sorts today and upcoming earliest first, and recent latest first', () => {
    const shows = [
      {
        show: makeShow(1),
        episodes: [
          timedEpisode(11, addDays(today, 3), '20:00'),
          timedEpisode(12, addDays(today, -3), '20:00'),
        ],
      },
      {
        show: makeShow(2),
        episodes: [
          dayEpisode(21, addDays(today, 2)),
          timedEpisode(22, addDays(today, -2), '20:00'),
          timedEpisode(23, addDays(today, -2), '22:00'),
        ],
      },
      {
        show: makeShow(3),
        episodes: [
          timedEpisode(31, addDays(today, 2), '08:00'),
          dayEpisode(32, addDays(today, -5)),
        ],
      },
    ];

    const overview = buildOverview(shows, now);

    // On day +2 the episode with only a day comes before the timed one.
    expect(ids(overview.upcoming)).toEqual(['2:21', '3:31', '1:11']);
    // The two episodes of show 2 on day -2 are one row.
    expect(ids(overview.recent)).toEqual(['2:22,23', '1:12', '3:32']);
  });

  it('orders rows with the same airing by show id, whatever the input order', () => {
    const tomorrow = addDays(today, 1);
    const a = { show: makeShow(7), episodes: [dayEpisode(1, tomorrow)] };
    const b = { show: makeShow(3), episodes: [dayEpisode(2, tomorrow)] };

    expect(ids(buildOverview([a, b], now).upcoming)).toEqual(['3:2', '7:1']);
    expect(ids(buildOverview([b, a], now).upcoming)).toEqual(['3:2', '7:1']);
  });

  it('breaks ties the same way in every section, also where the order is latest first', () => {
    const shows = [7, 3].map((id) => ({
      show: makeShow(id),
      episodes: [
        dayEpisode(id * 10 + 1, addDays(today, -1)),
        dayEpisode(id * 10 + 2, today),
        dayEpisode(id * 10 + 3, addDays(today, 1)),
      ],
    }));

    for (const input of [shows, [...shows].reverse()]) {
      const overview = buildOverview(input, now);

      expect(ids(overview.recent)).toEqual(['3:31', '7:71']);
      expect(ids(overview.today)).toEqual(['3:32', '7:72']);
      expect(ids(overview.upcoming)).toEqual(['3:33', '7:73']);
    }
  });

  it('throws for an Invalid Date as now', () => {
    expect(() => buildOverview([], new Date(NaN))).toThrow(RangeError);
  });

  it('does not change its input', () => {
    const episodes = [
      timedEpisode(2, addDays(today, 1), '20:00'),
      timedEpisode(1, addDays(today, 1), '18:00'),
    ];
    const shows = [{ show: makeShow(1), episodes }];
    buildOverview(shows, now);

    expect(episodes.map((e) => e.id)).toEqual([2, 1]);
    expect(shows).toHaveLength(1);
  });
});
