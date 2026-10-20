import type { Episode } from '@/domain/episode';

/** 'Sesong 2, episode 5 · Name', or without the name if it is empty. */
export function formatEpisode(episode: Episode): string {
  const numbers = `Sesong ${episode.season}, episode ${episode.number}`;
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
  const count = `${episodes.length} episoder`;
  return episodes.every((episode) => episode.season === first.season)
    ? `${count} · Sesong ${first.season}`
    : count;
}
