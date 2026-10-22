import { darkColors, lightColors, spacing, type Colors } from '@/theme';

// WCAG relative luminance and contrast ratio of two `#RRGGBB` colors.
function luminance(hex: string): number {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((start) => {
    const value = parseInt(hex.slice(start, start + 2), 16) / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [lighter = 0, darker = 0] = [luminance(a), luminance(b)].sort(
    (x, y) => y - x,
  );
  return (lighter + 0.05) / (darker + 0.05);
}

describe('theme', () => {
  it('has an ascending spacing scale', () => {
    expect(spacing.sm).toBeLessThan(spacing.md);
    expect(spacing.md).toBeLessThan(spacing.lg);
  });
});

// The text pairs the app uses; each needs 4.5:1 (AA for normal text). `line` is
// left out on purpose: it is decoration only (D-026).
const textPairs: [keyof Colors, keyof Colors][] = [
  ['text', 'bg'],
  ['text', 'surface'],
  ['muted', 'bg'],
  ['muted', 'surface'],
  ['muted', 'soft'],
  ['accent', 'bg'],
  ['accent', 'surface'],
  ['accent', 'soft'],
  ['onAccent', 'accent'],
  ['error', 'bg'],
  ['error', 'surface'],
];

describe.each([
  ['light', lightColors],
  ['dark', darkColors],
])('%s palette', (_name, palette) => {
  it.each(textPairs)(
    '%s on %s has at least 4.5:1',
    (foreground, background) => {
      expect(
        contrast(palette[foreground], palette[background]),
      ).toBeGreaterThanOrEqual(4.5);
    },
  );

  it('has an input border (muted on bg) of at least 3:1', () => {
    expect(contrast(palette.muted, palette.bg)).toBeGreaterThanOrEqual(3);
  });
});
