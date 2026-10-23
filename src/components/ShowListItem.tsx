import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Show } from '@/domain/show';
import { fontSize, spacing, type Colors } from '@/theme';
import { useThemedStyles } from '@/useTheme';

import { Poster } from './Poster';

type Props = {
  show: Show;
  onPress: () => void;
};

export function ShowListItem({ show, onPress }: Props) {
  const styles = useThemedStyles(createStyles);
  // `premiered` is 'YYYY-MM-DD'; the year is enough in a list.
  const year = show.premiered?.slice(0, 4);
  const meta = [year, show.originalPlatform?.name]
    .filter((part) => part)
    .join(' · ');

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <Poster imageUrl={show.imageUrl} />
      <View style={styles.texts}>
        <Text style={styles.name} numberOfLines={2}>
          {show.name}
        </Text>
        {meta ? (
          <Text style={styles.meta} numberOfLines={1}>
            {meta}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}

function createStyles(colors: Colors) {
  return StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      paddingVertical: spacing.sm,
      paddingHorizontal: spacing.md,
    },
    pressed: {
      opacity: 0.6,
    },
    texts: {
      flex: 1,
      gap: 2,
    },
    name: {
      color: colors.text,
      fontSize: fontSize.rowTitle,
      fontWeight: '600',
    },
    meta: {
      color: colors.muted,
      fontSize: fontSize.secondary,
    },
  });
}
