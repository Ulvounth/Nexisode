import { DefaultTheme } from 'expo-router';

import { fontSize, type Colors } from '@/theme';
import type { ColorScheme } from '@/useTheme';

/**
 * The look of the headers (D-026): no line under them, and a larger title. The
 * colors come from the navigation theme.
 */
export const headerOptions = {
  headerShadowVisible: false,
  headerTitleStyle: { fontSize: fontSize.title, fontWeight: '600' },
} as const;

/** Gives the navigators (headers, tab bar, screen background) the app's palette. */
export function createNavigationTheme(scheme: ColorScheme, colors: Colors) {
  return {
    ...DefaultTheme,
    dark: scheme === 'dark',
    colors: {
      primary: colors.accent,
      background: colors.bg,
      card: colors.bg,
      text: colors.text,
      border: colors.line,
      notification: colors.error,
    },
  };
}
