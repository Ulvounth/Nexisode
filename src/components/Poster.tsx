import { Image, StyleSheet, View } from 'react-native';

import { radius, type Colors } from '@/theme';
import { useThemedStyles } from '@/useTheme';

type Props = {
  /** Null shows the grey box, e.g. for a show with no image or one still loading. */
  imageUrl: string | null;
};

/**
 * A show's poster in a list row. Every list of shows uses this one, so a
 * placeholder row has the size of the row it stands in for.
 */
export function Poster({ imageUrl }: Props) {
  const styles = useThemedStyles(createStyles);

  return imageUrl ? (
    <Image source={{ uri: imageUrl }} style={styles.poster} />
  ) : (
    <View style={styles.poster} />
  );
}

function createStyles(colors: Colors) {
  return StyleSheet.create({
    // Also the placeholder when there is no image.
    poster: {
      width: 52,
      height: 74,
      borderRadius: radius.md,
      backgroundColor: colors.line,
    },
  });
}
