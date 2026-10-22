import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { spacing, type Colors } from '@/theme';
import { useThemedStyles } from '@/useTheme';

type Props = {
  text: string;
  children?: ReactNode;
};

/** A message in the middle of the available space, for empty and error states. */
export function CenteredMessage({ text, children }: Props) {
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.container}>
      <Text style={styles.text}>{text}</Text>
      {children}
    </View>
  );
}

function createStyles(colors: Colors) {
  return StyleSheet.create({
    container: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: spacing.lg,
    },
    text: {
      color: colors.muted,
      textAlign: 'center',
    },
  });
}
