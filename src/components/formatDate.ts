import { getLocale } from '@/i18n';

/** One formatter per locale: building an `Intl` formatter is slow in a list. */
function perLocale(
  create: (locale: string) => Intl.DateTimeFormat,
): (locale: string) => Intl.DateTimeFormat {
  const cache = new Map<string, Intl.DateTimeFormat>();
  return (locale) => {
    let format = cache.get(locale);
    if (format === undefined) {
      try {
        format = create(locale);
      } catch {
        // A tag the runtime cannot use.
        format = create('en');
      }
      cache.set(locale, format);
    }
    return format;
  };
}

// A date without a time is read and written as UTC, so the time zone of the
// phone cannot move the day.
const dateFormat = perLocale(
  (locale) =>
    new Intl.DateTimeFormat(locale, {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      timeZone: 'UTC',
    }),
);
const dateWithWeekdayFormat = perLocale(
  (locale) =>
    new Intl.DateTimeFormat(locale, {
      weekday: 'long',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      timeZone: 'UTC',
    }),
);
/** Whether the locale writes the time on a 24-hour clock, like '20:00'. */
function uses24HourClock(locale: string): boolean {
  const { hourCycle, hour12 } = new Intl.DateTimeFormat(locale, {
    hour: 'numeric',
  }).resolvedOptions();
  return hourCycle === undefined
    ? hour12 === false
    : /^h2[34]$/.test(hourCycle);
}

// A time of day is on the phone's clock, so no time zone is given. A 24-hour
// clock gets a zero in front and never '24:00' ('08:05', '00:30'); a 12-hour
// clock is left as the locale writes it ('8:05 PM').
const timeFormat = perLocale((locale) =>
  uses24HourClock(locale)
    ? new Intl.DateTimeFormat(locale, {
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23',
      })
    : new Intl.DateTimeFormat(locale, { hour: 'numeric', minute: '2-digit' }),
);

/** The day at 00:00 UTC, or null if `isoDate` is not a real 'YYYY-MM-DD' date. */
function parseIsoDate(isoDate: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) {
    return null;
  }
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const date = new Date(0);
  date.setUTCFullYear(year, month, day);
  // An impossible date like 2024-02-31 rolls over into March; reject it.
  return date.getUTCMonth() === month && date.getUTCDate() === day
    ? date
    : null;
}

/**
 * Formats a 'YYYY-MM-DD' date the way the phone's locale writes dates:
 * '12.03.2024' in Norwegian, '03/12/2024' in US English. Anything that is not a
 * 'YYYY-MM-DD' date is returned unchanged.
 */
export function formatDate(isoDate: string): string {
  const date = parseIsoDate(isoDate);
  return date === null ? isoDate : dateFormat(getLocale()).format(date);
}

/**
 * Like `formatDate`, with the weekday in front and a capital letter at the
 * start: 'Fredag 23.10.2026' in Norwegian, 'Friday, 10/23/2026' in US English.
 */
export function formatDateWithWeekday(isoDate: string): string {
  const date = parseIsoDate(isoDate);
  if (date === null) {
    return isoDate;
  }
  const text = dateWithWeekdayFormat(getLocale()).format(date);
  // Without a locale argument: a tag the runtime cannot use would make it throw.
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/**
 * The time of day on the phone's clock: '20:00' in Norwegian, '8:00 PM' in US
 * English. Throws a RangeError for an Invalid Date.
 */
export function formatTime(at: Date): string {
  return timeFormat(getLocale()).format(at);
}
