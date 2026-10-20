import { localTime } from '@/domain/fixtures';

import { freshNow } from './freshNow';

describe('freshNow', () => {
  const previous = localTime('2026-10-20', '12:00');

  it('keeps the previous time, itself, when it is under a minute old', () => {
    const current = new Date(previous.getTime() + 59 * 1000);
    expect(freshNow(previous, current)).toBe(previous);
    expect(freshNow(previous, previous)).toBe(previous);
  });

  it('takes the current time when the previous is a minute old or more', () => {
    const current = new Date(previous.getTime() + 60 * 1000);
    expect(freshNow(previous, current)).toBe(current);
  });

  it('takes the current time when the day has changed, however little time has passed', () => {
    // Two seconds apart on the clock, on either side of midnight.
    const before = new Date(2026, 9, 20, 23, 59, 59);
    const after = new Date(2026, 9, 21, 0, 0, 1);
    expect(freshNow(before, after)).toBe(after);
  });
});
