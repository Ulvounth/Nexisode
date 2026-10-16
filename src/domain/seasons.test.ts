import type { Episode } from './episode';
import { groupBySeason } from './seasons';

function episode(id: number, season: number, number: number): Episode {
  return {
    id,
    season,
    number,
    name: `Episode ${id}`,
    airdate: null,
    airtime: null,
    airstamp: null,
    runtimeMinutes: null,
    summary: null,
    imageUrl: null,
  };
}

describe('groupBySeason', () => {
  it('gives an empty list for no episodes', () => {
    expect(groupBySeason([])).toEqual([]);
  });

  it('groups episodes by season and keeps their order within a season', () => {
    const seasons = groupBySeason([
      episode(1, 1, 1),
      episode(2, 1, 2),
      episode(3, 2, 1),
      episode(4, 2, 2),
      episode(5, 2, 3),
    ]);

    expect(seasons.map((season) => season.number)).toEqual([1, 2]);
    expect(seasons[0]?.episodes.map((e) => e.id)).toEqual([1, 2]);
    expect(seasons[1]?.episodes.map((e) => e.id)).toEqual([3, 4, 5]);
  });

  it('returns seasons in ascending order even if the episodes are not', () => {
    const seasons = groupBySeason([
      episode(1, 3, 1),
      episode(2, 1, 1),
      episode(3, 2, 1),
    ]);

    expect(seasons.map((season) => season.number)).toEqual([1, 2, 3]);
  });

  it('handles gaps in season numbers', () => {
    const seasons = groupBySeason([episode(1, 1, 1), episode(2, 4, 1)]);

    expect(seasons.map((season) => season.number)).toEqual([1, 4]);
  });

  it('does not change the input', () => {
    const input = [episode(1, 2, 1), episode(2, 1, 1)];
    groupBySeason(input);

    expect(input.map((e) => e.id)).toEqual([1, 2]);
  });
});
