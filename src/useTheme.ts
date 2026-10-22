import { useMemo } from 'react';
import { useColorScheme } from 'react-native';

import { darkColors, lightColors, type Colors } from '@/theme';

export type ColorScheme = 'light' | 'dark';

/** The palette for the phone's current appearance. Light when it has none. */
export function useTheme(): { scheme: ColorScheme; colors: Colors } {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  return { scheme, colors: scheme === 'dark' ? darkColors : lightColors };
}

/**
 * Styles built from the current palette. `create` must be defined at module
 * level, so the styles are rebuilt only when the appearance changes.
 */
export function useThemedStyles<T>(create: (colors: Colors) => T): T {
  const { colors } = useTheme();
  return useMemo(() => create(colors), [create, colors]);
}
