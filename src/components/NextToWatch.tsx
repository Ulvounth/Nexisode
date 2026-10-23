import { StyleSheet, Text } from 'react-native';

import type { Episode } from '@/domain/episode';
import { t } from '@/i18n';
import { fontSize, type Colors } from '@/theme';
import { useThemedStyles } from '@/useTheme';

import { formatEpisode } from './formatEpisodes';
import { PanelCell } from './ProgressPanel';

type Props = {
  /** The first published episode the user has not marked (`useNextToWatch`). */
  episode: Episode;
};

/**
 * The user's progress in the show (D-023): the next episode to watch, as a cell of
 * `ProgressPanel`. The states around it (signed out, loading, failed, saving) are
 * in `WatchingStatus`.
 */
export function NextToWatch({ episode }: Props) {
  const styles = useThemedStyles(createStyles);

  return (
    <PanelCell label={t('watching.next')} highlight>
      <Text style={styles.episode} numberOfLines={2}>
        {formatEpisode(episode)}
      </Text>
    </PanelCell>
  );
}

function createStyles(colors: Colors) {
  return StyleSheet.create({
    episode: {
      color: colors.text,
      fontSize: fontSize.body,
      fontWeight: '600',
    },
  });
}
