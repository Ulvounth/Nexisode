import { StyleSheet, Text } from 'react-native';

import type { NextAiring as NextAiringData } from '@/domain/airing';
import { t } from '@/i18n';
import { fontSize, type Colors } from '@/theme';
import { useThemedStyles } from '@/useTheme';

import { formatAiring } from './formatAiring';
import { formatEpisode } from './formatEpisodes';
import { PanelCell } from './ProgressPanel';

type Props = {
  /** The next episode to come out (`useNextAiring`). */
  next: NextAiringData;
  /** The clock the airing is written relative to ("today", "tomorrow"). */
  now: Date;
};

/** When the next episode comes out, as a cell of `ProgressPanel`. */
export function NextAiring({ next, now }: Props) {
  const styles = useThemedStyles(createStyles);

  return (
    <PanelCell label={t('airing.next')}>
      <Text style={styles.when}>{formatAiring(next.airing, now)}</Text>
      <Text style={styles.episode} numberOfLines={2}>
        {formatEpisode(next.episode)}
      </Text>
    </PanelCell>
  );
}

function createStyles(colors: Colors) {
  return StyleSheet.create({
    when: {
      color: colors.text,
      fontSize: fontSize.body,
      fontWeight: '600',
    },
    episode: {
      color: colors.muted,
      fontSize: fontSize.small,
    },
  });
}
