import { StyleSheet, Text, View } from 'react-native';

import { t } from '@/i18n';
import { spacing, type Colors } from '@/theme';
import { useThemedStyles } from '@/useTheme';

import { Button } from './Button';
import { errorMessage } from './errorMessage';
import { Spinner } from './Spinner';

type Props = {
  /** The number of followed shows. */
  total: number;
  /** How many of them have arrived. */
  loaded: number;
  /** One error for each show that failed and has nothing to show. */
  errors: readonly Error[];
  /**
   * The error of a refresh that failed on shows that already had data. Those
   * stay in the overview as they were, so without this the refresh looks as if
   * it had worked.
   */
  refreshError?: Error | null;
  /** Leave out when trying again cannot help, e.g. for shows that do not exist. */
  onRetry?: () => void;
};

/**
 * Above the overview: how far the loading has come, and which shows failed. The
 * rest of the overview is shown meanwhile, so one slow or missing show does not
 * hold the others back (D-021). Shows nothing when everything has arrived or
 * failed and nothing failed.
 */
export function OverviewStatus({
  total,
  loaded,
  errors,
  refreshError = null,
  onRetry,
}: Props) {
  const styles = useThemedStyles(createStyles);
  // A show that has neither arrived nor failed is still loading.
  const loading = total - loaded - errors.length;
  const failed = errors.length > 0 || refreshError !== null;
  if (loading <= 0 && !failed) {
    return null;
  }

  return (
    <View style={styles.container}>
      {loading > 0 ? (
        <View style={styles.progress}>
          <Spinner />
          {/* Counts the shows that arrived, not those that failed, so the
              number agrees with the error line below. */}
          <Text style={styles.text}>
            {t('overview.progress', { loaded, total })}
          </Text>
        </View>
      ) : null}
      {errors.length > 0 ? (
        // The text of the first error stands for all: they are usually the same
        // (no connection, or TVmaze is slow).
        <Text style={[styles.text, styles.error]}>
          {t('overview.load-failed', {
            failed: errors.length,
            total,
            message: errorMessage(errors[0]),
          })}
        </Text>
      ) : null}
      {refreshError !== null ? (
        <Text style={[styles.text, styles.error]}>
          {t('overview.refresh-failed', {
            message: errorMessage(refreshError),
          })}
        </Text>
      ) : null}
      {failed && onRetry ? (
        <View style={styles.retry}>
          <Button title={t('common.retry')} onPress={onRetry} />
        </View>
      ) : null}
    </View>
  );
}

function createStyles(colors: Colors) {
  return StyleSheet.create({
    container: {
      gap: spacing.sm,
      padding: spacing.md,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.line,
    },
    progress: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
    },
    text: {
      color: colors.muted,
    },
    error: {
      color: colors.error,
    },
    // The button is as wide as its text, not as the banner.
    retry: {
      alignSelf: 'flex-start',
    },
  });
}
