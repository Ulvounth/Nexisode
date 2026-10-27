import { Children, Fragment, type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { fontSize, radius, spacing, type Colors } from '@/theme';
import { useThemedStyles } from '@/useTheme';

import { RowSeparator } from './RowSeparator';

type Props = {
  title: string;
  /**
   * The rows. They must be elements, not a fragment, since the separators go
   * between the elements. `null` and `false` (a row that is left out) are skipped.
   */
  children: ReactNode;
};

/** A titled group of rows on a panel, with a hairline between the rows. */
export function SettingsSection({ title, children }: Props) {
  const styles = useThemedStyles(createStyles);
  const rows = Children.toArray(children);

  return (
    <View style={styles.section}>
      <Text accessibilityRole="header" style={styles.title}>
        {title}
      </Text>
      <View style={styles.panel}>
        {rows.map((row, index) => (
          // The rows never change order, so the index is a stable key.
          <Fragment key={index}>
            {index > 0 ? <RowSeparator /> : null}
            {row}
          </Fragment>
        ))}
      </View>
    </View>
  );
}

function createStyles(colors: Colors) {
  return StyleSheet.create({
    section: {
      gap: spacing.sm,
    },
    title: {
      paddingHorizontal: spacing.md,
      color: colors.muted,
      fontSize: fontSize.secondary,
      fontWeight: '600',
    },
    panel: {
      overflow: 'hidden',
      borderRadius: radius.lg,
      backgroundColor: colors.surface,
    },
  });
}
