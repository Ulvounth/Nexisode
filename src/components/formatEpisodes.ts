import type { Episode } from '@/domain/episode';
import { t, tCount } from '@/i18n';

/** 'Sesong 2, episode 5 · Name', or without the name if it is empty. */
export function formatEpisode(episode: Episode): string {
  const numbers = t('episode.numbers', {
    season: episode.season,
    number: episode.number,
  });
  const name = episode.name.trim();
  return name === '' ? numbers : `${numbers} · ${name}`;
}

/**
 * Text for the episodes of one show on one day: the episode itself, or, for a
 * season drop, how many there are and which season, if they are all in one.
 */
export function formatEpisodeGroup(episodes: readonly Episode[]): string {
  const [first] = episodes;
  if (first === undefined) {
    return '';
  }
  if (episodes.length === 1) {
    return formatEpisode(first);
  }
  const count = tCount('episode.count', episodes.length);
  return episodes.every((episode) => episode.season === first.season)
    ? `${count} · ${t('season.label', { season: first.season })}`
    : count;
}
