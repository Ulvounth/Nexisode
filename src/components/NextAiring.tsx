import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { findNextAiring, unpublishedEpisodes } from '@/domain/airing';
import type { Episode } from '@/domain/episode';
import { t } from '@/i18n';
import { spacing, type Colors } from '@/theme';
import { useThemedStyles } from '@/useTheme';

import { formatAiring } from './formatAiring';
import { formatEpisode } from './formatEpisodes';

type Props = {
  /** Undefined while the episodes are loading or have failed. */
  episodes: readonly Episode[] | undefined;
};

/**
 * When the next episode comes out. Shows nothing until the episodes are loaded,
 * and nothing when there is no next episode (the show has ended, or TVmaze has no
 * date for what is left), since the info above already says if the show is over.
 */
export function NextAiring({ episodes }: Props) {
  const styles = useThemedStyles(createStyles);
  // A long show has thousands of episodes, and the parent renders again each time
  // a season is opened or closed, so the whole list is scanned only when the
  // episodes change. What is left (usually a few) is all that can be next later.
  const unpublished = useMemo(
    () =>
      episodes === undefined ? [] : unpublishedEpisodes(episodes, new Date()),
    [episodes],
  );

  // The clock is read on every render, so a screen that has been open for a while
  // shows the right day and the right episode the next time it renders. It does
  // not render by itself when time passes, so a screen left completely idle can
  // be out of date until something makes it render.
  const now = new Date();
  const next = findNextAiring(unpublished, now);
  if (next === null) {
    return null;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{t('airing.next')}</Text>
      <Text style={styles.when}>{formatAiring(next.airing, now)}</Text>
      <Text style={styles.episode} numberOfLines={2}>
        {formatEpisode(next.episode)}
      </Text>
    </View>
  );
}

function createStyles(colors: Colors) {
  return StyleSheet.create({
    container: {
      gap: 2,
      padding: spacing.md,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: colors.line,
      borderRadius: 8,
    },
    label: {
      color: colors.muted,
      fontSize: 13,
    },
    when: {
      color: colors.text,
      fontSize: 16,
      fontWeight: '600',
    },
    episode: {
      color: colors.muted,
    },
  });
}
