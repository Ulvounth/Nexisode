import { makeEpisode } from '@/domain/fixtures';

import { formatEpisode, formatEpisodeGroup } from './formatEpisodes';

describe('formatEpisode', () => {
  it('gives season, episode and name', () => {
    expect(
      formatEpisode(makeEpisode(1, { season: 2, number: 5, name: 'Pilot' })),
    ).toBe('Sesong 2, episode 5 · Pilot');
  });

  it('leaves the name out when it is empty or blank', () => {
    expect(
      formatEpisode(makeEpisode(1, { season: 2, number: 5, name: '' })),
    ).toBe('Sesong 2, episode 5');
    expect(
      formatEpisode(makeEpisode(1, { season: 2, number: 5, name: '  ' })),
    ).toBe('Sesong 2, episode 5');
  });
});

describe('formatEpisodeGroup', () => {
  it('describes a single episode like formatEpisode does', () => {
    const episode = makeEpisode(1, { season: 3, number: 1, name: 'Return' });
    expect(formatEpisodeGroup([episode])).toBe(formatEpisode(episode));
  });

  it('gives the count and the season for episodes of one season', () => {
    const episodes = [1, 2, 3].map((n) => makeEpisode(n, { season: 2 }));
    expect(formatEpisodeGroup(episodes)).toBe('3 episoder · Sesong 2');
  });

  it('gives only the count when the episodes span seasons', () => {
    const episodes = [
      makeEpisode(1, { season: 1 }),
      makeEpisode(2, { season: 2 }),
    ];
    expect(formatEpisodeGroup(episodes)).toBe('2 episoder');
  });

  it('gives an empty text for no episodes, which a row never has', () => {
    expect(formatEpisodeGroup([])).toBe('');
  });
});
