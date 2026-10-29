import { Pressable, StyleSheet, Text } from 'react-native';

import { type Colors } from '@/theme';
import { useThemedStyles } from '@/useTheme';

type Props = {
  title: string;
  onPress: () => void;
  /** Dims the text and ignores presses. */
  disabled?: boolean;
};

/** A quiet action next to a `Button`, e.g. to the other form. */
export function LinkButton({ title, onPress, disabled = false }: Props) {
  const styles = useThemedStyles(createStyles);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={styles.button}
    >
      <Text style={[styles.text, disabled && styles.disabled]}>{title}</Text>
    </Pressable>
  );
}

function createStyles(colors: Colors) {
  return StyleSheet.create({
    button: {
      // The same touch target as `Button`.
      minHeight: 48,
      alignItems: 'center',
      justifyContent: 'center',
    },
    text: {
      color: colors.accent,
      textAlign: 'center',
      textDecorationLine: 'underline',
    },
    disabled: {
      opacity: 0.5,
    },
  });
}
