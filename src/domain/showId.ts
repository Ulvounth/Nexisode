/**
 * Reads a TVmaze show ID from a route parameter. Returns null unless the value
 * is a plain positive integer written in digits.
 *
 * `Number()` and `parseInt` are too lenient here: `parseInt('12abc')` is 12,
 * `Number('')` is 0 and `Number('1e3')` is 1000.
 */
export function parseShowId(value: unknown): number | null {
  if (typeof value !== 'string' || !/^[1-9]\d*$/.test(value)) {
    return null;
  }
  const id = Number(value);
  return Number.isSafeInteger(id) ? id : null;
}
