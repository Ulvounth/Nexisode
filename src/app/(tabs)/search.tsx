import { Link } from 'expo-router';
import { StyleSheet } from 'react-native';

import { PlaceholderScreen } from '../../components/PlaceholderScreen';
import { colors, spacing } from '../../theme';

export default function SearchScreen() {
  return (
    <PlaceholderScreen text="Her kommer søk etter serier.">
      {/* Temporary link to verify navigation to the details route; removed in F2. */}
      <Link
        href={{ pathname: '/show/[id]', params: { id: '1' } }}
        style={styles.link}
      >
        Åpne eksempelserie (midlertidig)
      </Link>
    </PlaceholderScreen>
  );
}

const styles = StyleSheet.create({
  link: {
    marginTop: spacing.md,
    color: colors.primary,
  },
});
