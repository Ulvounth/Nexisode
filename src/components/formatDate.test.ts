import { formatDate } from './formatDate';

describe('formatDate', () => {
  it('formats YYYY-MM-DD as DD.MM.YYYY', () => {
    expect(formatDate('2024-03-12')).toBe('12.03.2024');
    expect(formatDate('2008-01-20')).toBe('20.01.2008');
  });

  it('does not shift the day across time zones', () => {
    // A Date-based implementation could turn this into 31.12.2023 west of UTC.
    expect(formatDate('2024-01-01')).toBe('01.01.2024');
  });

  it('returns text that is not a YYYY-MM-DD date unchanged', () => {
    expect(formatDate('')).toBe('');
    expect(formatDate('2024')).toBe('2024');
    expect(formatDate('2024-03-12T20:00:00')).toBe('2024-03-12T20:00:00');
  });
});
