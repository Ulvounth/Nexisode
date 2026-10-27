import { Pressable, StyleSheet, Text, View } from 'react-native';

import { fontSize, spacing, type Colors } from '@/theme';
import { useThemedStyles } from '@/useTheme';

type Props = {
  title: string;
  /** Muted text at the end of the row: a value, or a note such as "Coming soon". */
  value?: string;
  /** Leave out for a row that only shows information. */
  onPress?: () => void;
  /** What a press does: `link` opens a web page, `button` is everything else. */
  role?: 'button' | 'link';
};

/** One row in a settings section. */
export function SettingsRow({ title, value, onPress, role = 'button' }: Props) {
  const styles = useThemedStyles(createStyles);

  const content = (
    <>
      <Text style={styles.title}>{title}</Text>
      {value ? <Text style={styles.value}>{value}</Text> : null}
    </>
  );

  if (!onPress) {
    // One focus for the screen reader, so it reads title and value together.
    return (
      <View accessible style={styles.row}>
        {content}
      </View>
    );
  }

  return (
    <Pressable
      accessibilityRole={role}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      {content}
    </Pressable>
  );
}

function createStyles(colors: Colors) {
  return StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      // The touch target Android recommends, as in `Button`.
      minHeight: 48,
      paddingVertical: spacing.sm,
      paddingHorizontal: spacing.md,
    },
    pressed: {
      opacity: 0.6,
    },
    title: {
      flex: 1,
      color: colors.text,
      fontSize: fontSize.body,
    },
    value: {
      flexShrink: 1,
      color: colors.muted,
      fontSize: fontSize.body,
      textAlign: 'right',
    },
  });
}
