import {
  airingDay,
  airingOf,
  compareAirings,
  findNextAiring,
  isPublished,
  unpublishedEpisodes,
  type Airing,
} from './airing';
import { dayEpisode, localTime, makeEpisode, timedEpisode } from './fixtures';

// These tests build their times on the device's clock (`localTime`), so they give
// the same answer in every time zone. Zone-specific cases are in `timeZones.*`.

describe('airingOf', () => {
  it('gives the exact moment for an episode with a time of day', () => {
    const airing = airingOf(
      makeEpisode(1, {
        airdate: '2022-02-25',
        airtime: '22:00',
        airstamp: '2022-02-26T03:00:00+00:00',
      }),
    );

    expect(airing).toEqual({
      kind: 'time',
      at: new Date('2022-02-26T03:00:00Z'),
    });
  });

  it('reads an offset in the airstamp', () => {
    const airing = airingOf(
      makeEpisode(1, {
        airtime: '20:00',
        airstamp: '2026-10-20T20:00:00+02:00',
      }),
    );

    expect(airing).toEqual({
      kind: 'time',
      at: new Date('2026-10-20T18:00:00Z'),
    });
  });

  it('uses the airdate, not the placeholder airstamp, when there is no time of day', () => {
    const airing = airingOf(dayEpisode(1, '2026-10-20'));

    expect(airing).toEqual({ kind: 'day', day: '2026-10-20' });
  });

  it('does not trust a placeholder airstamp that falls on another day than the airdate', () => {
    const airing = airingOf(
      makeEpisode(1, {
        airdate: '2026-10-20',
        airtime: null,
        airstamp: '2026-10-21T12:00:00+00:00',
      }),
    );

    expect(airing).toEqual({ kind: 'day', day: '2026-10-20' });
  });

  it('gives nothing when there is no airdate and no time of day', () => {
    expect(airingOf(makeEpisode(1))).toBeNull();
    // A placeholder airstamp alone is not a date TVmaze stands behind.
    expect(
      airingOf(makeEpisode(1, { airstamp: '2026-10-20T12:00:00+00:00' })),
    ).toBeNull();
  });

  it('falls back to the airdate when the airstamp is missing or unreadable', () => {
    expect(
      airingOf(makeEpisode(1, { airdate: '2026-10-20', airtime: '20:00' })),
    ).toEqual({ kind: 'day', day: '2026-10-20' });
    expect(
      airingOf(
        makeEpisode(1, {
          airdate: '2026-10-20',
          airtime: '20:00',
          airstamp: 'tomorrow evening',
        }),
      ),
    ).toEqual({ kind: 'day', day: '2026-10-20' });
  });

  it('does not trust an airstamp without an offset', () => {
    // `new Date` reads these as local time or as UTC midnight, depending on the
    // form and the engine, so the airdate is used instead.
    for (const airstamp of [
      '2026-10-20T20:00:00',
      '2026-10-20',
      '2026-10-20T20:00',
    ]) {
      expect(
        airingOf(
          makeEpisode(1, { airdate: '2026-10-20', airtime: '20:00', airstamp }),
        ),
      ).toEqual({ kind: 'day', day: '2026-10-20' });
      expect(
        airingOf(makeEpisode(1, { airtime: '20:00', airstamp })),
      ).toBeNull();
    }
  });

  it('reads an airstamp with Z, with an offset, and with or without seconds', () => {
    const expected = { kind: 'time', at: new Date('2026-10-20T18:00:00Z') };

    for (const airstamp of [
      '2026-10-20T18:00:00Z',
      '2026-10-20T18:00:00.000Z',
      '2026-10-20T18:00Z',
      '2026-10-20T20:00:00+02:00',
      '2026-10-20T11:00:00-07:00',
    ]) {
      expect(airingOf(makeEpisode(1, { airtime: '20:00', airstamp }))).toEqual(
        expected,
      );
    }
  });

  it('does not trust an airstamp that has the right form but is not a date', () => {
    expect(
      airingOf(
        makeEpisode(1, {
          airdate: '2026-10-20',
          airtime: '20:00',
          airstamp: '2026-13-45T25:99:00+00:00',
        }),
      ),
    ).toEqual({ kind: 'day', day: '2026-10-20' });
  });

  it('gives nothing when neither date can be read', () => {
    expect(
      airingOf(
        makeEpisode(1, {
          airdate: '2026-02-30',
          airtime: '20:00',
          airstamp: 'tomorrow evening',
        }),
      ),
    ).toBeNull();
    expect(airingOf(makeEpisode(1, { airdate: 'soon' }))).toBeNull();
  });

  it('uses the airstamp even without an airdate', () => {
    const airing = airingOf(
      makeEpisode(1, {
        airtime: '20:00',
        airstamp: '2026-10-20T18:00:00+00:00',
      }),
    );

    expect(airing).toEqual({
      kind: 'time',
      at: new Date('2026-10-20T18:00:00Z'),
    });
  });
});

describe('airingDay', () => {
  it('is the day itself for an airing with only a day', () => {
    expect(airingDay({ kind: 'day', day: '2026-10-20' })).toBe('2026-10-20');
  });

  it('is the day on the device clock for an airing with a time', () => {
    expect(
      airingDay({ kind: 'time', at: localTime('2026-10-20', '00:00') }),
    ).toBe('2026-10-20');
    expect(
      airingDay({ kind: 'time', at: localTime('2026-10-20', '23:59') }),
    ).toBe('2026-10-20');
  });
});

describe('isPublished', () => {
  const at = localTime('2026-10-20', '20:00');
  const timed: Airing = { kind: 'time', at };

  it('is true for a time at or before now, and false after it', () => {
    expect(isPublished(timed, new Date(at.getTime() + 1))).toBe(true);
    expect(isPublished(timed, at)).toBe(true);
    expect(isPublished(timed, new Date(at.getTime() - 1))).toBe(false);
  });

  it('counts an airing with only a day as published from the start of that day', () => {
    const today: Airing = { kind: 'day', day: '2026-10-20' };

    expect(isPublished(today, localTime('2026-10-19', '23:59'))).toBe(false);
    expect(isPublished(today, localTime('2026-10-20', '00:00'))).toBe(true);
    expect(isPublished(today, localTime('2026-10-20', '23:59'))).toBe(true);
    expect(isPublished(today, localTime('2026-10-21', '00:00'))).toBe(true);
  });

  it('throws for an Invalid Date as now, whatever kind of airing it is', () => {
    const invalid = new Date(NaN);

    expect(() => isPublished(timed, invalid)).toThrow(RangeError);
    expect(() =>
      isPublished({ kind: 'day', day: '2026-10-20' }, invalid),
    ).toThrow(RangeError);
  });
});

describe('compareAirings', () => {
  const dayOnly = (day: string): Airing => ({ kind: 'day', day });
  const timedAt = (day: string, time: string): Airing => ({
    kind: 'time',
    at: localTime(day, time),
  });

  it('puts an earlier day first, whatever the kind', () => {
    expect(
      compareAirings(dayOnly('2026-10-20'), dayOnly('2026-10-21')),
    ).toBeLessThan(0);
    expect(
      compareAirings(timedAt('2026-10-21', '00:30'), dayOnly('2026-10-22')),
    ).toBeLessThan(0);
    expect(
      compareAirings(dayOnly('2026-10-22'), timedAt('2026-10-21', '23:30')),
    ).toBeGreaterThan(0);
  });

  it('orders timed airings on the same day by the moment', () => {
    expect(
      compareAirings(
        timedAt('2026-10-20', '18:00'),
        timedAt('2026-10-20', '20:00'),
      ),
    ).toBeLessThan(0);
    expect(
      compareAirings(
        timedAt('2026-10-20', '20:00'),
        timedAt('2026-10-20', '18:00'),
      ),
    ).toBeGreaterThan(0);
    expect(
      compareAirings(
        timedAt('2026-10-20', '20:00'),
        timedAt('2026-10-20', '20:00'),
      ),
    ).toBe(0);
  });

  it('puts an airing with only a day before a timed one on the same day', () => {
    expect(
      compareAirings(dayOnly('2026-10-20'), timedAt('2026-10-20', '00:00')),
    ).toBeLessThan(0);
    expect(
      compareAirings(timedAt('2026-10-20', '00:00'), dayOnly('2026-10-20')),
    ).toBeGreaterThan(0);
  });

  it('treats two airings with only the same day as equal', () => {
    expect(compareAirings(dayOnly('2026-10-20'), dayOnly('2026-10-20'))).toBe(
      0,
    );
  });
});

describe('unpublishedEpisodes', () => {
  const now = localTime('2026-10-20', '12:00');

  it('keeps the episodes that are not published yet, in the given order', () => {
    const episodes = [
      timedEpisode(4, '2026-11-03', '20:00'),
      timedEpisode(1, '2026-10-13', '20:00'),
      timedEpisode(3, '2026-10-20', '20:00'),
      dayEpisode(2, '2026-10-27'),
    ];

    expect(unpublishedEpisodes(episodes, now).map((e) => e.id)).toEqual([
      4, 3, 2,
    ]);
  });

  it('drops episodes that are published, including one with only today as its day', () => {
    const episodes = [
      timedEpisode(1, '2026-10-20', '11:59'),
      dayEpisode(2, '2026-10-20'),
    ];

    expect(unpublishedEpisodes(episodes, now)).toEqual([]);
  });

  it('drops episodes with no date', () => {
    const episodes = [
      makeEpisode(1),
      makeEpisode(2, { airdate: '2026-02-30' }),
      dayEpisode(3, '2026-10-27'),
    ];

    expect(unpublishedEpisodes(episodes, now).map((e) => e.id)).toEqual([3]);
  });

  it('gives the same next airing later as the whole list does', () => {
    const episodes = [
      timedEpisode(1, '2026-10-13', '20:00'),
      timedEpisode(2, '2026-10-20', '20:00'),
      dayEpisode(3, '2026-10-22'),
      dayEpisode(4, '2026-10-22'),
      timedEpisode(5, '2026-10-22', '00:30'),
      makeEpisode(6),
      timedEpisode(7, '2026-11-03', '20:00'),
    ];
    const unpublished = unpublishedEpisodes(episodes, now);

    const laters = [
      localTime('2026-10-20', '12:00'),
      localTime('2026-10-20', '20:00'),
      localTime('2026-10-22', '00:00'),
      localTime('2026-10-22', '00:30'),
      localTime('2026-11-03', '20:00'),
      localTime('2026-12-01', '12:00'),
    ];
    for (const later of laters) {
      expect(findNextAiring(unpublished, later)).toEqual(
        findNextAiring(episodes, later),
      );
    }
  });

  it('gives an empty list for no episodes', () => {
    expect(unpublishedEpisodes([], now)).toEqual([]);
  });

  it('throws for an Invalid Date as now, also when there are no episodes', () => {
    expect(() => unpublishedEpisodes([], new Date(NaN))).toThrow(RangeError);
  });

  it('does not change the input', () => {
    const episodes = [
      timedEpisode(2, '2026-11-03', '20:00'),
      timedEpisode(1, '2026-10-13', '20:00'),
    ];
    unpublishedEpisodes(episodes, now);

    expect(episodes.map((e) => e.id)).toEqual([2, 1]);
  });
});

describe('findNextAiring', () => {
  const now = localTime('2026-10-20', '12:00');

  it('gives null when there are no episodes', () => {
    expect(findNextAiring([], now)).toBeNull();
  });

  it('throws for an Invalid Date as now, also when there are no episodes', () => {
    expect(() => findNextAiring([], new Date(NaN))).toThrow(RangeError);
    expect(() =>
      findNextAiring([dayEpisode(1, '2026-10-27')], new Date(NaN)),
    ).toThrow(RangeError);
  });

  it('gives null when everything is published', () => {
    const episodes = [
      timedEpisode(1, '2026-10-13', '20:00'),
      timedEpisode(2, '2026-10-20', '11:59'),
      dayEpisode(3, '2026-10-20'),
    ];

    expect(findNextAiring(episodes, now)).toBeNull();
  });

  it('gives null when what is left has no date', () => {
    const episodes = [
      timedEpisode(1, '2026-10-13', '20:00'),
      makeEpisode(2),
      makeEpisode(3, { airdate: '2026-02-30' }),
    ];

    expect(findNextAiring(episodes, now)).toBeNull();
  });

  it('gives the first episode that is not published yet', () => {
    const episodes = [
      timedEpisode(1, '2026-10-06', '20:00'),
      timedEpisode(2, '2026-10-13', '20:00'),
      timedEpisode(3, '2026-10-27', '20:00'),
      timedEpisode(4, '2026-11-03', '20:00'),
    ];

    const next = findNextAiring(episodes, now);

    expect(next?.episode.id).toBe(3);
    expect(next?.airing).toEqual({
      kind: 'time',
      at: localTime('2026-10-27', '20:00'),
    });
  });

  it('finds an episode later today', () => {
    const episodes = [
      timedEpisode(1, '2026-10-13', '20:00'),
      timedEpisode(2, '2026-10-20', '20:00'),
      timedEpisode(3, '2026-10-27', '20:00'),
    ];

    expect(findNextAiring(episodes, now)?.episode.id).toBe(2);
  });

  it('does not count an episode with only today as its day as upcoming', () => {
    const episodes = [dayEpisode(1, '2026-10-20'), dayEpisode(2, '2026-10-21')];

    expect(findNextAiring(episodes, now)?.episode.id).toBe(2);
  });

  it('does not rely on the order of the episodes', () => {
    const episodes = [
      timedEpisode(3, '2026-11-03', '20:00'),
      timedEpisode(1, '2026-10-27', '20:00'),
      timedEpisode(2, '2026-10-13', '20:00'),
    ];

    expect(findNextAiring(episodes, now)?.episode.id).toBe(1);
  });

  it('takes the first of the episodes that come out together', () => {
    const episodes = [
      dayEpisode(1, '2026-10-22'),
      dayEpisode(2, '2026-10-22'),
      dayEpisode(3, '2026-10-22'),
    ];

    expect(findNextAiring(episodes, now)?.episode.id).toBe(1);
  });

  it('puts an episode with only a day before a timed one on the same day', () => {
    const episodes = [
      timedEpisode(1, '2026-10-22', '00:30'),
      dayEpisode(2, '2026-10-22'),
    ];

    expect(findNextAiring(episodes, now)?.episode.id).toBe(2);
  });

  it('skips episodes with no date and still finds the next one', () => {
    const episodes = [makeEpisode(1), timedEpisode(2, '2026-10-27', '20:00')];

    expect(findNextAiring(episodes, now)?.episode.id).toBe(2);
  });

  it('does not change the input', () => {
    const episodes = [
      timedEpisode(2, '2026-11-03', '20:00'),
      timedEpisode(1, '2026-10-27', '20:00'),
    ];
    findNextAiring(episodes, now);

    expect(episodes.map((e) => e.id)).toEqual([2, 1]);
  });
});
