import { useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { CenteredMessage } from '@/components/CenteredMessage';
import { ShowDetails } from '@/components/ShowDetails';
import { parseShowId } from '@/domain/showId';
import { colors } from '@/theme';

export default function ShowScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const showId = parseShowId(id);

  return (
    <View style={styles.container}>
      {showId === null ? (
        // Only reachable through a hand-written link; the app itself always
        // passes a valid ID.
        <CenteredMessage text="Fant ikke serien." />
      ) : (
        <ShowDetails showId={showId} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
});
