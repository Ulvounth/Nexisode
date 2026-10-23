import { StyleSheet, View } from 'react-native';

import { spacing, type Colors } from '@/theme';
import { useThemedStyles } from '@/useTheme';

/** A hairline between the rows of a list, inset like the rows. */
export function RowSeparator() {
  const styles = useThemedStyles(createStyles);

  return <View style={styles.separator} />;
}

function createStyles(colors: Colors) {
  return StyleSheet.create({
    separator: {
      height: StyleSheet.hairlineWidth,
      marginHorizontal: spacing.md,
      backgroundColor: colors.line,
    },
  });
}
