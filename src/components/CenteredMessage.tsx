import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors, spacing } from '@/theme';

type Props = {
  text: string;
  children?: ReactNode;
};

/** A message in the middle of the available space, for empty and error states. */
export function CenteredMessage({ text, children }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>{text}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  text: {
    color: colors.textMuted,
    textAlign: 'center',
  },
});
