import { Pressable, StyleSheet, Text } from 'react-native';

import { colors, spacing } from '@/theme';

type Props = {
  title: string;
  onPress: () => void;
  /** Greys the button out and ignores presses, e.g. while a request is running. */
  disabled?: boolean;
};

export function Button({ title, onPress, disabled = false }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[styles.button, disabled && styles.disabled]}
    >
      <Text style={styles.text}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    // The touch target Android recommends; the padding alone gives about 35.
    minHeight: 48,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
  },
  disabled: {
    opacity: 0.5,
  },
  text: {
    color: colors.background,
    fontWeight: '600',
  },
});
