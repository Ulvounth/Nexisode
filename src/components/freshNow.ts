import { localDay } from '@/domain/day';

const MINUTE_MS = 60 * 1000;

/**
 * The time to show things for after the screen got focus or the app came back to
 * the foreground: `previous` if it is under a minute old and on the same day,
 * since nothing on the screen changes in less, and building the overview again
 * over every episode for nothing is work to save; otherwise `current`. Returning
 * `previous` itself lets React skip the render.
 */
export function freshNow(previous: Date, current: Date): Date {
  const recent = current.getTime() - previous.getTime() < MINUTE_MS;
  return recent && localDay(previous) === localDay(current)
    ? previous
    : current;
}
