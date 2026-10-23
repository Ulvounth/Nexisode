import { Alert } from 'react-native';

import type { Episode } from '@/domain/episode';
import {
  episodeIdsThrough,
  isPublishedEpisode,
  nextToWatch,
} from '@/domain/watched';
import { t, tCount } from '@/i18n';

import { formatEpisode } from './formatEpisodes';
import type { Watching } from './watching';

/** What an episode row needs to let the user mark that episode. */
export type RowMarking = {
  watched: boolean;
  /** The first published episode that is not watched: what to watch next. */
  isNext: boolean;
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
  // Stops at the first episode that is not watched, which is at or before this
  // one, so it is cheap for the few rows that are drawn at a time.
  const isNext =
    !watched && nextToWatch(episodes, watchedIds, now)?.id === episode.id;

  return {
    watched,
    isNext,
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
      const name = formatEpisode(episode);
      if (unmarked === 0) {
        Alert.alert(
          t('marking.already-title'),
          t('marking.already-message', { episode: name }),
        );
        return;
      }
      Alert.alert(
        t('marking.confirm-title'),
        tCount('marking.confirm-message', unmarked, { episode: name }),
        [
          { text: t('marking.cancel'), style: 'cancel' },
          { text: t('marking.confirm'), onPress: () => mark(ids) },
        ],
      );
    },
  };
}
