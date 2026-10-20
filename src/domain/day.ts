/**
 * Calendar days are strings on the form 'YYYY-MM-DD'. They compare correctly
 * with `<` and `>`, and they carry no time zone, so a day cannot shift.
 */

const DAY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

interface DayParts {
  year: number;
  month: number;
  date: number;
}

function formatDay(year: number, month: number, date: number): string {
  const mm = String(month).padStart(2, '0');
  const dd = String(date).padStart(2, '0');
  return `${String(year).padStart(4, '0')}-${mm}-${dd}`;
}

/** Null unless `day` is a real calendar day (so '2026-02-30' is not). */
function parseDay(day: string): DayParts | null {
  const match = DAY_PATTERN.exec(day);
  if (!match) {
    return null;
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const date = Number(match[3]);

  // Let the calendar check the parts: an impossible day comes back as another
  // day. Years before 100 also fail, since `Date.UTC` reads them as 19xx.
  const check = new Date(Date.UTC(year, month - 1, date));
  const isReal =
    check.getUTCFullYear() === year &&
    check.getUTCMonth() === month - 1 &&
    check.getUTCDate() === date;
  return isReal ? { year, month, date } : null;
}

export function isValidDay(day: string): boolean {
  return parseDay(day) !== null;
}

/**
 * Throws a RangeError for an Invalid Date (`new Date(NaN)`), which the type
 * system cannot tell from a good one. A day made from it would be 'NaN-NaN-NaN',
 * and every comparison with it would be wrong without any error.
 */
export function assertValidInstant(instant: Date): void {
  if (Number.isNaN(instant.getTime())) {
    throw new RangeError('Invalid Date');
  }
}

/**
 * The day on the device's clock at the moment `instant`. Uses the device's time
 * zone (D-021), so the same instant can be different days for different users.
 * Throws a RangeError for an Invalid Date.
 */
export function localDay(instant: Date): string {
  assertValidInstant(instant);
  return formatDay(
    instant.getFullYear(),
    instant.getMonth() + 1,
    instant.getDate(),
  );
}

/**
 * The day of the week of `day`: 0 is Sunday, like `Date.getDay`. The weekday of a
 * calendar day does not depend on any time zone. Throws a RangeError for a `day`
 * that is not a real calendar day.
 */
export function dayOfWeek(day: string): number {
  const parts = parseDay(day);
  if (!parts) {
    throw new RangeError(`Not a calendar day: ${day}`);
  }
  return new Date(
    Date.UTC(parts.year, parts.month - 1, parts.date),
  ).getUTCDay();
}

/**
 * `day` moved by `days` (negative goes back). Plain calendar arithmetic through
 * `Date.UTC`: no time zone and no daylight saving time, so every day counts as
 * one day. Throws a RangeError for a `day` that is not a real calendar day, for
 * a `days` that is not a whole number, and for a result outside the years
 * 0100-9999 (it would not be a 'YYYY-MM-DD' day); validate data from outside
 * with `isValidDay` first.
 */
export function addDays(day: string, days: number): string {
  const parts = parseDay(day);
  if (!parts) {
    throw new RangeError(`Not a calendar day: ${day}`);
  }
  if (!Number.isInteger(days)) {
    throw new RangeError(`Not a whole number of days: ${days}`);
  }
  const moved = new Date(
    Date.UTC(parts.year, parts.month - 1, parts.date + days),
  );
  const result = formatDay(
    moved.getUTCFullYear(),
    moved.getUTCMonth() + 1,
    moved.getUTCDate(),
  );
  if (!isValidDay(result)) {
    throw new RangeError(`${day} moved by ${days} days is out of range`);
  }
  return result;
}
