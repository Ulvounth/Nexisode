import { type Airing, airingDay } from '@/domain/airing';
import { addDays, dayOfWeek, localDay } from '@/domain/day';

import { formatDate } from './formatDate';

/** Indexed by `dayOfWeek`, so Sunday comes first. */
const WEEKDAYS = [
  'Søndag',
  'Mandag',
  'Tirsdag',
  'Onsdag',
  'Torsdag',
  'Fredag',
  'Lørdag',
];

function formatTime(at: Date): string {
  const hours = String(at.getHours()).padStart(2, '0');
  const minutes = String(at.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

/** 'Fredag 23.10.2026', or just the date if the weekday cannot be found. */
function formatDayWithWeekday(day: string): string {
  const weekday = WEEKDAYS[dayOfWeek(day)];
  return weekday === undefined
    ? formatDate(day)
    : `${weekday} ${formatDate(day)}`;
}

/**
 * Text for when an episode is published, on the device's clock: 'I dag kl.
 * 20:00', 'I morgen kl. 20:00' or 'Fredag 23.10.2026 kl. 20:00'. An airing with
 * only a day has no 'kl.' part. Throws a RangeError for an Invalid Date as `now`.
 */
export function formatAiring(airing: Airing, now: Date): string {
  const day = airingDay(airing);
  const today = localDay(now);

  let label: string;
  if (day === today) {
    label = 'I dag';
  } else if (day === addDays(today, 1)) {
    label = 'I morgen';
  } else {
    label = formatDayWithWeekday(day);
  }

  return airing.kind === 'time'
    ? `${label} kl. ${formatTime(airing.at)}`
    : label;
}
