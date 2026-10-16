/**
 * Formats a 'YYYY-MM-DD' date as 'DD.MM.YYYY'. It only rearranges the parts and
 * never builds a `Date`, so time zones cannot shift the day. Anything that does
 * not look like 'YYYY-MM-DD' is returned unchanged.
 */
export function formatDate(isoDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) {
    return isoDate;
  }
  const [, year, month, day] = match;
  return `${day}.${month}.${year}`;
}
