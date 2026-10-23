import { makeEpisode } from '@/domain/fixtures';
import { setDeviceLocales } from '@/i18n';

import { formatEpisode, formatEpisodeGroup } from './formatEpisodes';

describe('formatEpisode', () => {
  beforeEach(() => setDeviceLocales(['nb-NO']));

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

  it('is written in English when the phone is in English', () => {
    setDeviceLocales(['en-US']);

    expect(
      formatEpisode(makeEpisode(1, { season: 2, number: 5, name: 'Pilot' })),
    ).toBe('Season 2, episode 5 · Pilot');
  });
});

describe('formatEpisodeGroup', () => {
  beforeEach(() => setDeviceLocales(['nb-NO']));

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

  it('is written in English when the phone is in English', () => {
    setDeviceLocales(['en-GB']);
    const episodes = [1, 2, 3].map((n) => makeEpisode(n, { season: 2 }));

    expect(formatEpisodeGroup(episodes)).toBe('3 episodes · Season 2');
  });
});
