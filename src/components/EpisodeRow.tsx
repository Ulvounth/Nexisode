import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Episode } from '@/domain/episode';
import { colors, spacing } from '@/theme';

import { formatDate } from './formatDate';
import { formatEpisode } from './formatEpisodes';
import type { RowMarking } from './rowMarking';

type Props = {
  episode: Episode;
  /** Absent when the episode cannot be marked: signed out, or not out yet. */
  marking?: RowMarking;
};

export function EpisodeRow({ episode, marking }: Props) {
  return (
    <Pressable
      // A long press marks everything up to this episode. A press does nothing.
      onLongPress={marking?.onMarkThrough}
      disabled={marking === undefined || marking.disabled}
      // A Pressable is one accessibility element by default, which would hide
      // the checkbox inside it. The checkbox carries the long press for screen
      // readers instead.
      accessible={false}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <Text style={styles.number}>{episode.number}</Text>
      <View style={styles.texts}>
        <Text style={styles.name} numberOfLines={2}>
          {episode.name}
        </Text>
        <Text style={styles.date}>
          {episode.airdate ? formatDate(episode.airdate) : 'Dato ikke satt'}
        </Text>
      </View>
      {marking ? <WatchedToggle episode={episode} marking={marking} /> : null}
    </Pressable>
  );
}

type ToggleProps = {
  episode: Episode;
  marking: RowMarking;
};

function WatchedToggle({ episode, marking }: ToggleProps) {
  return (
    <Pressable
      accessibilityRole="checkbox"
      // Named after the action, since the checked state is read out after it.
      accessibilityLabel={`Marker som sett: ${formatEpisode(episode)}`}
      accessibilityState={{
        checked: marking.watched,
        disabled: marking.disabled,
      }}
      accessibilityHint="Hold inne for å markere alle til og med denne"
      disabled={marking.disabled}
      onPress={marking.onToggle}
      // Also on the checkbox: a press on it does not reach the row.
      onLongPress={marking.onMarkThrough}
      // The symbol is small, the finger is not.
      hitSlop={spacing.sm}
      style={marking.disabled && styles.disabled}
    >
      <SymbolView
        name={
          marking.watched
            ? { ios: 'checkmark.circle.fill', android: 'check_circle' }
            : { ios: 'circle', android: 'radio_button_unchecked' }
        }
        tintColor={marking.watched ? colors.primary : colors.textMuted}
        size={28}
      />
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
  disabled: {
    opacity: 0.5,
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
