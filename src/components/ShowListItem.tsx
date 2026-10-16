import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import type { Show } from '@/domain/show';
import { colors, spacing } from '@/theme';

type Props = {
  show: Show;
  onPress: () => void;
};

export function ShowListItem({ show, onPress }: Props) {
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
      {show.imageUrl ? (
        <Image source={{ uri: show.imageUrl }} style={styles.poster} />
      ) : (
        <View style={styles.poster} />
      )}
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

const styles = StyleSheet.create({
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
  // Also the placeholder when a show has no image.
  poster: {
    width: 56,
    height: 80,
    borderRadius: 4,
    backgroundColor: colors.border,
  },
  texts: {
    flex: 1,
    gap: 2,
  },
  name: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '600',
  },
  meta: {
    color: colors.textMuted,
  },
});
