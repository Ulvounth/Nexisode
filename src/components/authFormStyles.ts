import { StyleSheet } from 'react-native';

import { fontSize, radius, spacing, type Colors } from '@/theme';

/** The layout the sign-in form, the sign-up form and the code step share. */
export function createAuthFormStyles(colors: Colors) {
  return StyleSheet.create({
    content: {
      flexGrow: 1,
      justifyContent: 'center',
      padding: spacing.lg,
      gap: spacing.md,
    },
    intro: {
      color: colors.text,
      fontSize: fontSize.body,
      textAlign: 'center',
    },
    input: {
      // As tall as a `Button`.
      minHeight: 48,
      paddingVertical: spacing.sm,
      paddingHorizontal: spacing.md,
      borderWidth: 1,
      // The edge is all that shows where the field is, so it needs 3:1 contrast.
      borderColor: colors.muted,
      borderRadius: radius.md,
      color: colors.text,
      fontSize: fontSize.body,
    },
    hint: {
      color: colors.muted,
      fontSize: fontSize.secondary,
    },
    error: {
      color: colors.error,
    },
  });
}
