import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { OverviewRow } from '@/domain/overview';
import { t } from '@/i18n';
import { fontSize, spacing, type Colors } from '@/theme';
import { useThemedStyles } from '@/useTheme';

import { formatAiring } from './formatAiring';
import { formatEpisodeGroup } from './formatEpisodes';
import { isPublishedToday } from './isPublishedToday';
import { Poster } from './Poster';

type Props = {
  row: OverviewRow;
  /**
   * The time the overview is for, the same for every row, so 'I dag' agrees with
   * the sections and 'publisert' with the clock the sections were built on.
   */
  now: Date;
  onPress: () => void;
};

/** One show's episodes on one day, in the episode overview. */
export function OverviewItem({ row, now, onPress }: Props) {
  const styles = useThemedStyles(createStyles);
  const { show } = row;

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
        <Text style={styles.when}>
          {formatAiring(row.airing, now)}
          {isPublishedToday(row, now) ? (
            <Text style={styles.published}> · {t('overview.published')}</Text>
          ) : null}
        </Text>
        <Text style={styles.episodes} numberOfLines={2}>
          {formatEpisodeGroup(row.episodes)}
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
    when: {
      color: colors.accent,
      fontSize: fontSize.secondary,
      fontWeight: '600',
    },
    published: {
      color: colors.muted,
      fontWeight: 'normal',
    },
    episodes: {
      color: colors.muted,
      fontSize: fontSize.secondary,
    },
  });
}
