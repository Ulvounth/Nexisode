import type { Episode } from './episode';

export interface Season {
  number: number;
  /** In the order they were given. TVmaze lists episodes in airing order. */
  episodes: Episode[];
}

/** Groups episodes by season. Seasons are returned in ascending order. */
export function groupBySeason(episodes: Episode[]): Season[] {
  const bySeason = new Map<number, Episode[]>();
  for (const episode of episodes) {
    const group = bySeason.get(episode.season);
    if (group) {
      group.push(episode);
    } else {
      bySeason.set(episode.season, [episode]);
    }
  }

  return [...bySeason.entries()]
    .map(([number, seasonEpisodes]) => ({ number, episodes: seasonEpisodes }))
    .sort((a, b) => a.number - b.number);
}
