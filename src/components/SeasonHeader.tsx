import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { t, tCount } from '@/i18n';
import { spacing, type Colors } from '@/theme';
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
      <SymbolView
        name={
          expanded
            ? { ios: 'chevron.down', android: 'keyboard_arrow_down' }
            : { ios: 'chevron.right', android: 'keyboard_arrow_right' }
        }
        tintColor={colors.muted}
        size={20}
      />
      <View style={styles.texts}>
        <Text style={styles.title}>{t('season.label', { season })}</Text>
        <Text style={styles.count}>
          {tCount('episode.count', episodeCount)}
        </Text>
      </View>
    </Pressable>
  );
}

function createStyles(colors: Colors) {
  return StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.md,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.line,
      backgroundColor: colors.bg,
    },
    pressed: {
      opacity: 0.6,
    },
    texts: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'baseline',
      gap: spacing.sm,
    },
    title: {
      color: colors.text,
      fontSize: 16,
      fontWeight: '600',
    },
    count: {
      color: colors.muted,
    },
  });
}
