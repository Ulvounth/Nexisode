import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { fontSize, radius, spacing, type Colors } from '@/theme';
import { useThemedStyles } from '@/useTheme';

type PanelProps = {
  children: ReactNode;
};

/**
 * One flat surface holding `PanelCell`s side by side (D-026): *Next to watch* and
 * *Next airing*. The divider is the background showing through a hairline gap
 * between the cells, so it exists only when there are two cells. A cell that does
 * not fit next to the other (large system font) wraps to its own row.
 */
export function ProgressPanel({ children }: PanelProps) {
  const styles = useThemedStyles(createStyles);

  return <View style={styles.panel}>{children}</View>;
}

type CellProps = {
  label: string;
  /** The label is in the accent color for the cell that asks something of the user. */
  highlight?: boolean;
  children: ReactNode;
};

export function PanelCell({ label, highlight = false, children }: CellProps) {
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.cell}>
      <Text style={[styles.label, highlight && styles.highlight]}>{label}</Text>
      {children}
    </View>
  );
}

function createStyles(colors: Colors) {
  return StyleSheet.create({
    panel: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: StyleSheet.hairlineWidth,
      borderRadius: radius.lg,
      overflow: 'hidden',
      backgroundColor: colors.line,
    },
    cell: {
      flexGrow: 1,
      flexBasis: 140,
      gap: 2,
      padding: spacing.md,
      backgroundColor: colors.surface,
    },
    label: {
      color: colors.muted,
      fontSize: fontSize.label,
      fontWeight: '700',
      letterSpacing: 0.7,
      textTransform: 'uppercase',
    },
    highlight: {
      color: colors.accent,
    },
  });
}
