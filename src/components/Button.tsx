import { Pressable, StyleSheet, Text } from 'react-native';

import { radius, spacing, type Colors } from '@/theme';
import { useThemedStyles } from '@/useTheme';

type Props = {
  title: string;
  onPress: () => void;
  /** Greys the button out and ignores presses, e.g. while a request is running. */
  disabled?: boolean;
};

export function Button({ title, onPress, disabled = false }: Props) {
  const styles = useThemedStyles(createStyles);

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

function createStyles(colors: Colors) {
  return StyleSheet.create({
    button: {
      // The touch target Android recommends; the padding alone gives about 35.
      minHeight: 48,
      paddingVertical: spacing.sm,
      paddingHorizontal: spacing.md,
      borderRadius: radius.md,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.accent,
    },
    disabled: {
      opacity: 0.5,
    },
    text: {
      color: colors.onAccent,
      fontWeight: '600',
    },
  });
}
