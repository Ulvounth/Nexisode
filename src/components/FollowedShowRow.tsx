import { StyleSheet, Text, View } from 'react-native';

import { useShow } from '@/query/useShow';
import { colors, spacing } from '@/theme';

import { Button } from './Button';
import { canRetry } from './canRetry';
import { errorMessage } from './errorMessage';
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
  const { data, error, isError, refetch } = useShow(showId);

  // `data` is checked before `isError`, as in the other screens: a failed
  // background refetch keeps the old show, which is better than an error row.
  if (data) {
    return <ShowListItem show={data} onPress={onPress} />;
  }

  if (isError) {
    return (
      <View style={styles.row}>
        <View style={styles.poster} />
        <Text style={styles.message}>{errorMessage(error)}</Text>
        {canRetry(error) ? (
          <Button title="Prøv igjen" onPress={() => void refetch()} />
        ) : null}
      </View>
    );
  }

  return (
    <View style={styles.row}>
      <View style={styles.poster} />
      <Text style={styles.message}>Henter serie …</Text>
    </View>
  );
}

// Same size as a `ShowListItem`, so the list does not jump when a row loads.
const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  poster: {
    width: 56,
    height: 80,
    borderRadius: 4,
    backgroundColor: colors.border,
  },
  message: {
    flex: 1,
    color: colors.textMuted,
  },
});
