import { useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { CenteredMessage } from '@/components/CenteredMessage';
import { ShowDetails } from '@/components/ShowDetails';
import { parseShowId } from '@/domain/showId';
import { t } from '@/i18n';
import type { Colors } from '@/theme';
import { useThemedStyles } from '@/useTheme';

export default function ShowScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const showId = parseShowId(id);
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.container}>
      {showId === null ? (
        // Only reachable through a hand-written link; the app itself always
        // passes a valid ID.
        <CenteredMessage text={t('show.not-found')} />
      ) : (
        <ShowDetails showId={showId} />
      )}
    </View>
  );
}

function createStyles(colors: Colors) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.bg,
    },
  });
}
