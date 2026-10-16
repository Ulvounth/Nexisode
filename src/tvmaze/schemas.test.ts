import { TvmazeError } from './errors';
import { parseList, rawEpisodeSchema, rawShowSchema } from './schemas';

describe('rawShowSchema', () => {
  it('accepts null and missing optional fields', () => {
    const result = rawShowSchema.safeParse({
      id: 1,
      name: 'Example Show',
      image: null,
      network: null,
      webChannel: { id: 3, name: 'Web', country: null },
      summary: null,
    });
    expect(result.success).toBe(true);
  });

  it('rejects a show without id or name', () => {
    expect(rawShowSchema.safeParse({ name: 'No id' }).success).toBe(false);
    expect(rawShowSchema.safeParse({ id: 1 }).success).toBe(false);
  });
});

describe('rawEpisodeSchema', () => {
  it('rejects an episode without a number', () => {
    const result = rawEpisodeSchema.safeParse({
      id: 1,
      name: 'Special',
      season: 1,
      number: null,
    });
    expect(result.success).toBe(false);
  });
});

describe('parseList', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('throws invalid-response when the data is not a list', () => {
    expect.assertions(2);
    try {
      parseList({ not: 'a list' }, rawShowSchema);
    } catch (error) {
      expect(error).toBeInstanceOf(TvmazeError);
      expect(error).toHaveProperty('kind', 'invalid-response');
    }
  });

  it('skips invalid items and warns', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const items = parseList(
      [
        { id: 1, name: 'Valid' },
        { id: 'oops' },
        null,
        { id: 2, name: 'Also valid' },
      ],
      rawShowSchema,
    );
    expect(items.map((item) => item.id)).toEqual([1, 2]);
    expect(warn).toHaveBeenCalledTimes(1);
  });

  it('returns an empty list for an empty array without warning', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    expect(parseList([], rawShowSchema)).toEqual([]);
    expect(warn).not.toHaveBeenCalled();
  });
});
