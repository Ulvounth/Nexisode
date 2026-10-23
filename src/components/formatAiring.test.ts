/**
 * @jest-environment <rootDir>/jest/timeZoneEnvironment.js
 * @jest-environment-options {"timeZone": "Europe/Oslo"}
 */
import { airingOf, type Airing } from '@/domain/airing';
import { localTime, makeEpisode } from '@/domain/fixtures';
import { setDeviceLocales } from '@/i18n';

import { formatAiring } from './formatAiring';

// The text follows the device's clock (D-021), so this file runs in Oslo, where
// the user is and where the clocks change 2026-10-25 (see
// `jest/timeZoneEnvironment.js`). Most cases build their times on the clock
// (`localTime`) and would give the same answer in any zone; the last describe
// uses fixed instants, which is what catches a reading of UTC instead of the clock.

function at(day: string, time: string): Airing {
  return { kind: 'time', at: localTime(day, time) };
}

function onDay(day: string): Airing {
  return { kind: 'day', day };
}

describe('formatAiring in English', () => {
  const now = localTime('2026-10-20', '10:00');

  beforeEach(() => setDeviceLocales(['en-US']));

  it('says today, tomorrow, or the weekday and date, with the time', () => {
    expect(formatAiring(at('2026-10-20', '20:00'), now)).toMatch(
      /^Today at 8:00\sPM$/,
    );
    expect(formatAiring(at('2026-10-21', '20:00'), now)).toMatch(
      /^Tomorrow at 8:00\sPM$/,
    );
    expect(formatAiring(at('2026-10-23', '20:00'), now)).toMatch(
      /^Friday, 10\/23\/2026 at 8:00\sPM$/,
    );
    expect(formatAiring(onDay('2026-10-23'), now)).toBe('Friday, 10/23/2026');
  });
});

describe('formatAiring', () => {
  const now = localTime('2026-10-20', '10:00');

  beforeEach(() => setDeviceLocales(['nb-NO']));

  describe('an airing with a time of day', () => {
    it('says today, tomorrow, or the weekday and date, with the time', () => {
      expect(formatAiring(at('2026-10-20', '20:00'), now)).toBe(
        'I dag kl. 20:00',
      );
      expect(formatAiring(at('2026-10-21', '20:00'), now)).toBe(
        'I morgen kl. 20:00',
      );
      expect(formatAiring(at('2026-10-23', '20:00'), now)).toBe(
        'Fredag 23.10.2026 kl. 20:00',
      );
      expect(formatAiring(at('2027-03-01', '21:30'), now)).toBe(
        'Mandag 01.03.2027 kl. 21:30',
      );
    });

    it('writes the time with zeros in front', () => {
      expect(formatAiring(at('2026-10-20', '08:05'), now)).toBe(
        'I dag kl. 08:05',
      );
      expect(formatAiring(at('2026-10-21', '00:00'), now)).toBe(
        'I morgen kl. 00:00',
      );
    });
  });

  describe('an airing with only a day', () => {
    it('has no time', () => {
      expect(formatAiring(onDay('2026-10-20'), now)).toBe('I dag');
      expect(formatAiring(onDay('2026-10-21'), now)).toBe('I morgen');
      expect(formatAiring(onDay('2026-10-23'), now)).toBe('Fredag 23.10.2026');
    });
  });

  it.each([
    ['2026-10-18', 'Søndag'],
    ['2026-10-19', 'Mandag'],
    ['2026-10-22', 'Torsdag'],
    ['2026-10-24', 'Lørdag'],
    ['2026-10-25', 'Søndag'],
  ])('names the weekday of %s', (day, weekday) => {
    const longBefore = localTime('2026-10-01', '10:00');

    expect(formatAiring(onDay(day), longBefore)).toMatch(
      new RegExp(`^${weekday} `),
    );
  });

  it('changes from today to tomorrow at midnight on the clock', () => {
    const airing = at('2026-10-21', '00:30');

    expect(formatAiring(airing, localTime('2026-10-20', '23:59'))).toBe(
      'I morgen kl. 00:30',
    );
    expect(formatAiring(airing, localTime('2026-10-21', '00:00'))).toBe(
      'I dag kl. 00:30',
    );
  });

  it('finds tomorrow across the end of a month and a year', () => {
    expect(
      formatAiring(onDay('2026-11-01'), localTime('2026-10-31', '12:00')),
    ).toBe('I morgen');
    expect(
      formatAiring(onDay('2027-01-01'), localTime('2026-12-31', '12:00')),
    ).toBe('I morgen');
  });

  it('finds tomorrow when the clocks change', () => {
    // The clocks go back 2026-10-25, so 2026-10-24 is the day before it.
    expect(
      formatAiring(at('2026-10-25', '12:00'), localTime('2026-10-24', '23:30')),
    ).toBe('I morgen kl. 12:00');
  });

  it('throws for an Invalid Date as now', () => {
    expect(() => formatAiring(onDay('2026-10-21'), new Date(NaN))).toThrow(
      RangeError,
    );
  });
});

describe('formatAiring on the clock of Oslo', () => {
  beforeEach(() => setDeviceLocales(['nb-NO']));

  function atInstant(airstamp: string): Airing | null {
    return airingOf(
      makeEpisode(1, {
        airdate: airstamp.slice(0, 10),
        airtime: '20:00',
        airstamp,
      }),
    );
  }

  function textAt(airstamp: string, now: string): string | null {
    const airing = atInstant(airstamp);
    return airing && formatAiring(airing, new Date(now));
  }

  it('runs in this time zone', () => {
    expect(process.env.TZ).toBe('Europe/Oslo');
    expect(new Date('2026-07-01T12:00:00Z').getTimezoneOffset()).toBe(-120);
  });

  it('writes the time on the clock, not in UTC', () => {
    // An American evening episode: 21:00 on the US east coast on 2026-10-19 is
    // 01:00 UTC on the 20th and 03:00 in Oslo (UTC+2 until 2026-10-25).
    expect(textAt('2026-10-20T01:00:00+00:00', '2026-10-19T10:00:00Z')).toBe(
      'I morgen kl. 03:00',
    );
  });

  it('takes the day from the clock, not from UTC', () => {
    // 22:30 UTC on the 20th is 00:30 on the 21st in Oslo. At 12:00 UTC on the
    // 20th (14:00 in Oslo) that is tomorrow, though the UTC date is the same.
    expect(textAt('2026-10-20T22:30:00+00:00', '2026-10-20T12:00:00Z')).toBe(
      'I morgen kl. 00:30',
    );
  });

  it('takes today from the clock, not from UTC', () => {
    // 22:30 UTC on the 20th is already 00:30 on the 21st in Oslo, so an episode
    // at 12:00 on the 21st is today, though the UTC date is still the 20th.
    expect(textAt('2026-10-21T10:00:00+00:00', '2026-10-20T22:30:00Z')).toBe(
      'I dag kl. 12:00',
    );
  });

  it('follows the clocks going back 2026-10-25', () => {
    // 11:00 UTC on the 25th is 12:00 in Oslo (UTC+1, since the clocks went back
    // that night). At 21:30 UTC on the 24th it is still summer time (23:30).
    expect(textAt('2026-10-25T11:00:00+00:00', '2026-10-24T21:30:00Z')).toBe(
      'I morgen kl. 12:00',
    );
    // 22:30 UTC on the 24th is already 00:30 on the 25th (UTC+2) in Oslo.
    expect(textAt('2026-10-25T11:00:00+00:00', '2026-10-24T22:30:00Z')).toBe(
      'I dag kl. 12:00',
    );
  });
});
