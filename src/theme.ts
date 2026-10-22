/**
 * The colors of one color scheme. Both schemes have the same keys. The values and
 * their contrast are in D-026.
 */
export type Colors = {
  /** The screen background. */
  bg: string;
  /** Panels and fields on the background. */
  surface: string;
  text: string;
  /** Secondary text. Also the border of input fields, which needs 3:1. */
  muted: string;
  /** Dividers and placeholders. Decoration only, too faint to carry meaning. */
  line: string;
  accent: string;
  /** Text and icons on `accent`. */
  onAccent: string;
  /** A tint of `accent` for highlighted panels. */
  soft: string;
  error: string;
};

export const lightColors: Colors = {
  bg: '#FFFFFF',
  surface: '#F2F5F5',
  text: '#0F1B1A',
  muted: '#52645F',
  line: '#E3E9E8',
  accent: '#0F766E',
  onAccent: '#FFFFFF',
  soft: '#DDF1EE',
  error: '#B91C1C',
};

export const darkColors: Colors = {
  bg: '#0B1211',
  surface: '#131C1B',
  text: '#E8F1EF',
  muted: '#93A8A5',
  line: '#1F2B29',
  accent: '#5EEAD4',
  onAccent: '#0B1211',
  soft: '#12332F',
  error: '#F87171',
};

export const spacing = {
  sm: 8,
  md: 16,
  lg: 24,
} as const;
