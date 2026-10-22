import { Alert } from 'react-native';

import type { Episode } from '@/domain/episode';
import { episodeIdsThrough, isPublishedEpisode } from '@/domain/watched';

import { formatEpisode } from './formatEpisodes';
import type { Watching } from './watching';

/** What an episode row needs to let the user mark that episode. */
export type RowMarking = {
  watched: boolean;
  /** True while a change is being saved. */
  disabled: boolean;
  onToggle: () => void;
  /** Asks first, since it marks every published episode up to this one. */
  onMarkThrough: () => void;
};

/**
 * How `episode` can be marked, or undefined when it cannot: the user's progress
 * is not ready, or the episode is not out yet (D-023). `episodes` is the whole
 * list of the show in its own order, which "up to and including" counts from.
 */
export function rowMarking(
  episode: Episode,
  episodes: readonly Episode[],
  watching: Watching,
  now: Date,
): RowMarking | undefined {
  if (watching.status !== 'ready' || !isPublishedEpisode(episode, now)) {
    return undefined;
  }

  const { watchedIds, saving, mark, unmark } = watching;
  const watched = watchedIds.has(episode.id);

  return {
    watched,
    disabled: saving,
    onToggle: () => {
      if (watched) {
        unmark(episode.id);
      } else {
        mark([episode.id]);
      }
    },
    onMarkThrough: () => {
      // Asked when the row is pressed, not when it was drawn, so an episode that
      // came out in between is included.
      const ids = episodeIdsThrough(episodes, episode.id, new Date());
      if (ids.length === 0) {
        return;
      }
      // The dialog counts what changes. The request still carries every ID,
      // also those already marked: marking them again changes nothing (D-023),
      // and it does not depend on the list here being up to date.
      const unmarked = ids.filter((id) => !watchedIds.has(id)).length;
      if (unmarked === 0) {
        Alert.alert(
          'Allerede markert',
          `Alle publiserte episoder til og med ${formatEpisode(episode)} er allerede markert som sett.`,
        );
        return;
      }
      Alert.alert(
        'Marker som sett?',
        `Markerer ${unmarked} ${unmarked === 1 ? 'ny episode' : 'nye episoder'} som sett, fra starten og til og med ${formatEpisode(episode)}.`,
        [
          { text: 'Avbryt', style: 'cancel' },
          { text: 'Marker', onPress: () => mark(ids) },
        ],
      );
    },
  };
}
