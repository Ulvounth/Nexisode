import { StyleSheet, Text, View } from 'react-native';

import type { Episode } from '@/domain/episode';
import { t } from '@/i18n';
import { fontSize, spacing, type Colors } from '@/theme';
import { useThemedStyles } from '@/useTheme';

import { Button } from './Button';
import { errorMessage } from './errorMessage';
import type { Watching } from './watching';

type Props = {
  watching: Watching;
  /** The next episode to watch, which the help text is about (`useNextToWatch`). */
  next: Episode | null;
};

/**
 * What the user needs to know about marking, under the progress panel: signed out,
 * loading, failed (with a retry), the help text, and saving. A change that fails
 * is reported in a dialog (`WatchingEpisodeList`), not here. Shows nothing when
 * there is nothing to say.
 */
export function WatchingStatus({ watching, next }: Props) {
  const styles = useThemedStyles(createStyles);

  switch (watching.status) {
    case 'unavailable':
      return null;
    case 'signed-out':
      return <Text style={styles.hint}>{t('watching.sign-in')}</Text>;
    case 'loading':
      return <Text style={styles.hint}>{t('watching.loading')}</Text>;
    case 'error':
      return (
        <View style={styles.status}>
          <Text accessibilityRole="alert" style={styles.error}>
            {errorMessage(watching.error)}
          </Text>
          {watching.onRetry ? (
            <Button title={t('common.retry')} onPress={watching.onRetry} />
          ) : null}
        </View>
      );
    case 'ready': {
      const showHelp = next !== null && watching.watchedIds.size === 0;
      if (!showHelp && !watching.saving) {
        return null;
      }
      return (
        <View style={styles.status}>
          {showHelp ? (
            <Text style={styles.hint}>{t('watching.help')}</Text>
          ) : null}
          {watching.saving ? (
            <Text style={styles.hint}>{t('watching.saving')}</Text>
          ) : null}
        </View>
      );
    }
  }
}

function createStyles(colors: Colors) {
  return StyleSheet.create({
    status: {
      gap: spacing.sm,
    },
    hint: {
      color: colors.muted,
      fontSize: fontSize.small,
    },
    error: {
      color: colors.error,
    },
  });
}
