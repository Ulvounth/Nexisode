/**
 * @jest-environment <rootDir>/jest/timeZoneEnvironment.js
 * @jest-environment-options {"timeZone": "America/Los_Angeles"}
 */
import { setDeviceLocales } from '@/i18n';

import { formatDate, formatDateWithWeekday, formatTime } from './formatDate';

// Runs west of UTC, where a date read as local midnight would be the day before.

describe('formatDate', () => {
  beforeEach(() => setDeviceLocales(['nb-NO']));

  it('writes the date the Norwegian way', () => {
    expect(formatDate('2024-03-12')).toBe('12.03.2024');
    expect(formatDate('2008-01-20')).toBe('20.01.2008');
  });

  it('writes the date the way the locale of the phone does', () => {
    setDeviceLocales(['en-US']);
    expect(formatDate('2024-03-12')).toBe('03/12/2024');

    setDeviceLocales(['en-GB']);
    expect(formatDate('2024-03-12')).toBe('12/03/2024');
  });

  it('does not shift the day across time zones', () => {
    // A Date-based implementation in local time could turn this into 31.12.2023
    // west of UTC.
    expect(formatDate('2024-01-01')).toBe('01.01.2024');
  });

  it('returns text that is not a YYYY-MM-DD date unchanged', () => {
    expect(formatDate('')).toBe('');
    expect(formatDate('2024')).toBe('2024');
    expect(formatDate('2024-03-12T20:00:00')).toBe('2024-03-12T20:00:00');
  });

  it('returns a date that does not exist unchanged', () => {
    expect(formatDate('2024-02-31')).toBe('2024-02-31');
    expect(formatDate('2024-13-01')).toBe('2024-13-01');
    expect(formatDate('2024-00-10')).toBe('2024-00-10');
  });

  it('knows leap days', () => {
    expect(formatDate('2024-02-29')).toBe('29.02.2024');
    expect(formatDate('2023-02-29')).toBe('2023-02-29');
  });
});

describe('formatDateWithWeekday', () => {
  it('starts the Norwegian weekday with a capital letter', () => {
    setDeviceLocales(['nb-NO']);

    expect(formatDateWithWeekday('2026-10-23')).toBe('Fredag 23.10.2026');
  });

  it('follows the language and locale of the phone', () => {
    setDeviceLocales(['en-US']);

    expect(formatDateWithWeekday('2026-10-23')).toBe('Friday, 10/23/2026');
  });

  it('returns text that is not a date unchanged', () => {
    setDeviceLocales(['nb-NO']);

    expect(formatDateWithWeekday('soon')).toBe('soon');
  });
});

describe('formatTime', () => {
  it('writes a Norwegian time with a zero in front', () => {
    setDeviceLocales(['nb-NO']);

    expect(formatTime(new Date(2026, 9, 23, 8, 5))).toBe('08:05');
    expect(formatTime(new Date(2026, 9, 23, 20, 0))).toBe('20:00');
  });

  it('writes midnight as 00:30 on a 24-hour clock, never 24:30', () => {
    setDeviceLocales(['nb-NO']);

    expect(formatTime(new Date(2026, 9, 23, 0, 30))).toBe('00:30');
  });

  it('writes a US time on a 12-hour clock', () => {
    setDeviceLocales(['en-US']);

    expect(formatTime(new Date(2026, 9, 23, 20, 0))).toMatch(/^8:00\sPM$/);
    expect(formatTime(new Date(2026, 9, 23, 0, 30))).toMatch(/^12:30\sAM$/);
  });

  it('throws for an Invalid Date', () => {
    expect(() => formatTime(new Date(NaN))).toThrow(RangeError);
  });
});

describe('a locale tag the runtime cannot use', () => {
  // The phone could report something odd; the texts must still be drawn.
  beforeEach(() => setDeviceLocales(['nb-!!']));

  it('does not throw, and falls back to English formats', () => {
    expect(formatDate('2026-10-23')).toBe('10/23/2026');
    expect(formatDateWithWeekday('2026-10-23')).toBe('Friday, 10/23/2026');
    expect(formatTime(new Date(2026, 9, 23, 20, 0))).toMatch(/^8:00\sPM$/);
  });
});
