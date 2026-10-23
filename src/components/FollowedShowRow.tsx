import { StyleSheet, Text, View } from 'react-native';

import { t } from '@/i18n';
import { useShow } from '@/query/useShow';
import { spacing, type Colors } from '@/theme';
import { useThemedStyles } from '@/useTheme';

import { Button } from './Button';
import { canRetry } from './canRetry';
import { errorMessage } from './errorMessage';
import { Poster } from './Poster';
import { ShowListItem } from './ShowListItem';

type Props = {
  showId: number;
  onPress: () => void;
};

/**
 * One followed show in the list. The database holds only the ID (D-020), so
 * each row fetches its own show. `useShow` is the query the detail screen uses,
 * so a show opened from here is already loaded.
 */
export function FollowedShowRow({ showId, onPress }: Props) {
  const styles = useThemedStyles(createStyles);
  const { data, error, isError, refetch } = useShow(showId);

  // `data` is checked before `isError`, as in the other screens: a failed
  // background refetch keeps the old show, which is better than an error row.
  if (data) {
    return <ShowListItem show={data} onPress={onPress} />;
  }

  if (isError) {
    return (
      <View style={styles.row}>
        <Poster imageUrl={null} />
        <Text style={styles.message}>{errorMessage(error)}</Text>
        {canRetry(error) ? (
          <Button title={t('common.retry')} onPress={() => void refetch()} />
        ) : null}
      </View>
    );
  }

  return (
    <View style={styles.row}>
      <Poster imageUrl={null} />
      <Text style={styles.message}>{t('show.loading')}</Text>
    </View>
  );
}

// The same layout as a `ShowListItem`, with the same `Poster`, so the list does
// not jump when a row loads.
function createStyles(colors: Colors) {
  return StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      paddingVertical: spacing.sm,
      paddingHorizontal: spacing.md,
    },
    message: {
      flex: 1,
      color: colors.muted,
    },
  });
}
