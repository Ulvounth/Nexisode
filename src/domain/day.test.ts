import { addDays, dayOfWeek, isValidDay, localDay } from './day';

describe('isValidDay', () => {
  it('accepts real calendar days', () => {
    expect(isValidDay('2026-10-25')).toBe(true);
    expect(isValidDay('2026-01-01')).toBe(true);
    expect(isValidDay('2026-12-31')).toBe(true);
  });

  it('knows leap years', () => {
    expect(isValidDay('2028-02-29')).toBe(true);
    expect(isValidDay('2026-02-29')).toBe(false);
    expect(isValidDay('1900-02-29')).toBe(false);
    expect(isValidDay('2000-02-29')).toBe(true);
  });

  it('rejects days that do not exist', () => {
    expect(isValidDay('2026-02-30')).toBe(false);
    expect(isValidDay('2026-04-31')).toBe(false);
    expect(isValidDay('2026-13-01')).toBe(false);
    expect(isValidDay('2026-00-10')).toBe(false);
    expect(isValidDay('2026-10-00')).toBe(false);
    expect(isValidDay('2026-10-32')).toBe(false);
  });

  it('rejects text that is not exactly YYYY-MM-DD', () => {
    expect(isValidDay('')).toBe(false);
    expect(isValidDay('2026-1-5')).toBe(false);
    expect(isValidDay('26-10-25')).toBe(false);
    expect(isValidDay('2026/10/25')).toBe(false);
    expect(isValidDay(' 2026-10-25')).toBe(false);
    expect(isValidDay('2026-10-25 ')).toBe(false);
    expect(isValidDay('2026-10-25T10:00:00')).toBe(false);
    expect(isValidDay('not a day')).toBe(false);
  });

  it('rejects years before 100, which Date.UTC would read as 19xx', () => {
    expect(isValidDay('0050-01-01')).toBe(false);
  });
});

describe('dayOfWeek', () => {
  it('counts from Sunday as 0, like Date.getDay', () => {
    expect(dayOfWeek('2026-10-18')).toBe(0);
    expect(dayOfWeek('2026-10-19')).toBe(1);
    expect(dayOfWeek('2026-10-20')).toBe(2);
    expect(dayOfWeek('2026-10-23')).toBe(5);
    expect(dayOfWeek('2026-10-24')).toBe(6);
    expect(dayOfWeek('2026-10-25')).toBe(0);
  });

  it('knows days far from today', () => {
    expect(dayOfWeek('1970-01-01')).toBe(4);
    expect(dayOfWeek('2000-01-01')).toBe(6);
    expect(dayOfWeek('2028-02-29')).toBe(2);
  });

  it('throws for a day that is not a real calendar day', () => {
    expect(() => dayOfWeek('2026-02-30')).toThrow(RangeError);
    expect(() => dayOfWeek('')).toThrow(RangeError);
    expect(() => dayOfWeek('2026-10-20T10:00:00')).toThrow(RangeError);
  });
});

describe('addDays', () => {
  it('moves forward and back inside a month', () => {
    expect(addDays('2026-10-20', 1)).toBe('2026-10-21');
    expect(addDays('2026-10-20', 7)).toBe('2026-10-27');
    expect(addDays('2026-10-20', -7)).toBe('2026-10-13');
    expect(addDays('2026-10-20', 0)).toBe('2026-10-20');
  });

  it('crosses month and year boundaries', () => {
    expect(addDays('2026-10-31', 1)).toBe('2026-11-01');
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-01-01', -1)).toBe('2025-12-31');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
  });

  it('knows leap days', () => {
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29');
    expect(addDays('2028-02-29', 1)).toBe('2028-03-01');
    expect(addDays('2026-02-28', 1)).toBe('2026-03-01');
  });

  it('counts every day as one day, also when the clocks change', () => {
    // Oslo: the clocks went back 2026-10-25, so that day has 25 hours.
    expect(addDays('2026-10-24', 1)).toBe('2026-10-25');
    expect(addDays('2026-10-25', 1)).toBe('2026-10-26');
    expect(addDays('2026-10-26', -2)).toBe('2026-10-24');
    // Oslo: the clocks went forward 2026-03-29, so that day has 23 hours.
    expect(addDays('2026-03-28', 1)).toBe('2026-03-29');
    expect(addDays('2026-03-29', 1)).toBe('2026-03-30');
  });

  it('handles long distances', () => {
    expect(addDays('2026-10-20', 365)).toBe('2027-10-20');
    expect(addDays('2026-10-20', -366)).toBe('2025-10-19');
  });

  it('throws for a day that is not a real calendar day', () => {
    expect(() => addDays('2026-02-30', 1)).toThrow(RangeError);
    expect(() => addDays('', 1)).toThrow(RangeError);
    expect(() => addDays('2026-10-20T10:00:00', 1)).toThrow(RangeError);
  });

  it('throws for a number of days that is not a whole number', () => {
    expect(() => addDays('2026-10-20', NaN)).toThrow(RangeError);
    expect(() => addDays('2026-10-20', Infinity)).toThrow(RangeError);
    expect(() => addDays('2026-10-20', 1.5)).toThrow(RangeError);
  });

  it('throws instead of giving a day outside the years 0100-9999', () => {
    expect(addDays('9999-12-30', 1)).toBe('9999-12-31');
    expect(() => addDays('9999-12-31', 1)).toThrow(RangeError);
    expect(addDays('0100-01-02', -1)).toBe('0100-01-01');
    expect(() => addDays('0100-01-01', -1)).toThrow(RangeError);
    // Far beyond what a Date can hold.
    expect(() => addDays('2026-10-20', 1e15)).toThrow(RangeError);
  });
});

describe('localDay', () => {
  it('gives the day on the device clock, with zeros in front', () => {
    expect(localDay(new Date(2026, 0, 5, 12, 0))).toBe('2026-01-05');
    expect(localDay(new Date(2026, 9, 25, 12, 0))).toBe('2026-10-25');
  });

  it('changes day at local midnight', () => {
    expect(localDay(new Date(2026, 9, 25, 0, 0, 0))).toBe('2026-10-25');
    expect(localDay(new Date(2026, 9, 25, 23, 59, 59, 999))).toBe('2026-10-25');
    expect(localDay(new Date(2026, 9, 26, 0, 0, 0))).toBe('2026-10-26');
  });

  it('throws for an Invalid Date instead of giving NaN-NaN-NaN', () => {
    expect(() => localDay(new Date(NaN))).toThrow(RangeError);
    expect(() => localDay(new Date('not a date'))).toThrow(RangeError);
  });
});
