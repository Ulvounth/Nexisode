import { DefaultTheme } from 'expo-router';

import type { Colors } from '@/theme';
import type { ColorScheme } from '@/useTheme';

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
