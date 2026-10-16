import { StyleSheet, Text, View } from 'react-native';

import type { Episode } from '@/domain/episode';
import { colors, spacing } from '@/theme';

import { formatDate } from './formatDate';

type Props = {
  episode: Episode;
};

export function EpisodeRow({ episode }: Props) {
  return (
    <View style={styles.row}>
      <Text style={styles.number}>{episode.number}</Text>
      <View style={styles.texts}>
        <Text style={styles.name} numberOfLines={2}>
          {episode.name}
        </Text>
        <Text style={styles.date}>
          {episode.airdate ? formatDate(episode.airdate) : 'Dato ikke satt'}
        </Text>
      </View>
    </View>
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
  // Wide enough for the episode numbers of long-running shows (several hundred).
  number: {
    width: 40,
    color: colors.textMuted,
    fontVariant: ['tabular-nums'],
    textAlign: 'right',
  },
  texts: {
    flex: 1,
    gap: 2,
  },
  name: {
    color: colors.text,
  },
  date: {
    color: colors.textMuted,
    fontSize: 13,
  },
});
