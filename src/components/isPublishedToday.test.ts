import type { Episode } from '@/domain/episode';
import {
  dayEpisode,
  localTime,
  makeShow,
  timedEpisode,
} from '@/domain/fixtures';
import { airingOf } from '@/domain/airing';
import type { OverviewRow } from '@/domain/overview';

import { isPublishedToday } from './isPublishedToday';

// The row's day and first airing come from its episodes, as `buildOverview`
// makes them.
function rowOf(day: string, ...episodes: [Episode, ...Episode[]]): OverviewRow {
  const airing = airingOf(episodes[0]);
  if (airing === null) {
    throw new Error('The first episode of the test row has no date');
  }
  return { show: makeShow(1), day, episodes, airing };
}

describe('isPublishedToday', () => {
  const now = localTime('2026-10-20', '21:00');

  it('is true for an episode that came out earlier today', () => {
    expect(
      isPublishedToday(
        rowOf('2026-10-20', timedEpisode(1, '2026-10-20', '20:00')),
        now,
      ),
    ).toBe(true);
    expect(
      isPublishedToday(
        rowOf('2026-10-20', timedEpisode(1, '2026-10-20', '21:00')),
        now,
      ),
    ).toBe(true);
  });

  it('is false for an episode that comes out later today', () => {
    expect(
      isPublishedToday(
        rowOf('2026-10-20', timedEpisode(1, '2026-10-20', '21:01')),
        now,
      ),
    ).toBe(false);
  });

  it('is true for an episode with only a day, which is out from the start of the day', () => {
    const row = rowOf('2026-10-20', dayEpisode(1, '2026-10-20'));
    expect(isPublishedToday(row, now)).toBe(true);
    expect(isPublishedToday(row, localTime('2026-10-20', '00:00'))).toBe(true);
  });

  it('is true only when every episode in the row is out', () => {
    // A double episode, the first out and the second not yet.
    const row = rowOf(
      '2026-10-20',
      timedEpisode(1, '2026-10-20', '18:00'),
      timedEpisode(2, '2026-10-20', '22:00'),
    );

    expect(isPublishedToday(row, localTime('2026-10-20', '19:00'))).toBe(false);
    expect(isPublishedToday(row, localTime('2026-10-20', '22:00'))).toBe(true);
  });

  it('is false on other days, whether they are published or not', () => {
    expect(
      isPublishedToday(
        rowOf('2026-10-19', timedEpisode(1, '2026-10-19', '20:00')),
        now,
      ),
    ).toBe(false);
    expect(
      isPublishedToday(rowOf('2026-10-19', dayEpisode(1, '2026-10-19')), now),
    ).toBe(false);
    expect(
      isPublishedToday(
        rowOf('2026-10-21', timedEpisode(1, '2026-10-21', '20:00')),
        now,
      ),
    ).toBe(false);
  });

  it('is false for an episode with no date, which a row never has', () => {
    const row: OverviewRow = {
      show: makeShow(1),
      day: '2026-10-20',
      episodes: [
        dayEpisode(1, '2026-10-20'),
        { ...dayEpisode(2, '2026-10-20'), airdate: null, airstamp: null },
      ],
      airing: { kind: 'day', day: '2026-10-20' },
    };
    expect(isPublishedToday(row, now)).toBe(false);
  });
});
