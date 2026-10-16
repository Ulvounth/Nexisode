import { parseShowId } from './showId';

describe('parseShowId', () => {
  it('accepts positive integers written in digits', () => {
    expect(parseShowId('1')).toBe(1);
    expect(parseShowId('169')).toBe(169);
    expect(parseShowId('999999999')).toBe(999999999);
  });

  it.each([
    ['empty', ''],
    ['text', 'abc'],
    ['zero', '0'],
    ['negative', '-1'],
    ['decimal', '1.5'],
    ['trailing text', '12abc'],
    ['exponent', '1e3'],
    ['hex', '0x10'],
    ['leading zero', '007'],
    ['leading space', ' 1'],
    ['trailing space', '1 '],
    ['plus sign', '+1'],
  ])('rejects %s', (_label, value) => {
    expect(parseShowId(value)).toBeNull();
  });

  it('rejects numbers too large to be represented exactly', () => {
    expect(parseShowId('9007199254740993')).toBeNull();
  });

  it('rejects values that are not a single string', () => {
    expect(parseShowId(undefined)).toBeNull();
    expect(parseShowId(5)).toBeNull();
    expect(parseShowId(['1'])).toBeNull();
    expect(parseShowId(['1', '2'])).toBeNull();
  });
});
