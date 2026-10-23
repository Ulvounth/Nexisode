import { type Airing, airingDay } from '@/domain/airing';
import { addDays, localDay } from '@/domain/day';
import { t } from '@/i18n';

import { formatDateWithWeekday, formatTime } from './formatDate';

/**
 * Text for when an episode is published, on the device's clock: 'I dag kl.
 * 20:00', 'I morgen kl. 20:00' or 'Fredag 23.10.2026 kl. 20:00' (in Norwegian;
 * the words and the date follow the phone's language). An airing with only a day
 * has no time part. Throws a RangeError for an Invalid Date as `now`, and for one
 * as the time of the airing (`airingOf` never makes one).
 */
export function formatAiring(airing: Airing, now: Date): string {
  const day = airingDay(airing);
  const today = localDay(now);

  let label: string;
  if (day === today) {
    label = t('airing.today');
  } else if (day === addDays(today, 1)) {
    label = t('airing.tomorrow');
  } else {
    label = formatDateWithWeekday(day);
  }

  return airing.kind === 'time'
    ? t('airing.at', { day: label, time: formatTime(airing.at) })
    : label;
}
