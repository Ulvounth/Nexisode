import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { t, tCount } from '@/i18n';
import { fontSize, spacing, type Colors } from '@/theme';
import { useTheme, useThemedStyles } from '@/useTheme';

type Props = {
  season: number;
  episodeCount: number;
  expanded: boolean;
  onToggle: () => void;
};

export function SeasonHeader({
  season,
  episodeCount,
  expanded,
  onToggle,
}: Props) {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ expanded }}
      onPress={onToggle}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <Text style={styles.title}>{t('season.label', { season })}</Text>
      <Text style={styles.count}>{tCount('episode.count', episodeCount)}</Text>
      {/* The line after the title; the chevron is what shows the season can be opened. */}
      <View style={styles.line} />
      <SymbolView
        name={
          expanded
            ? { ios: 'chevron.down', android: 'keyboard_arrow_down' }
            : { ios: 'chevron.right', android: 'keyboard_arrow_right' }
        }
        tintColor={colors.muted}
        size={20}
      />
    </Pressable>
  );
}

function createStyles(colors: Colors) {
  return StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      // The touch target Android recommends, whatever the font size.
      minHeight: 48,
      paddingHorizontal: spacing.md,
      backgroundColor: colors.bg,
    },
    pressed: {
      opacity: 0.6,
    },
    title: {
      color: colors.muted,
      fontSize: fontSize.small,
      fontWeight: '600',
    },
    count: {
      color: colors.muted,
      fontSize: fontSize.small,
    },
    line: {
      flex: 1,
      height: StyleSheet.hairlineWidth,
      backgroundColor: colors.line,
    },
  });
}
