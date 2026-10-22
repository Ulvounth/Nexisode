import { Alert, Linking, Pressable, StyleSheet, Text } from 'react-native';

import { colors, spacing } from '@/theme';

type Props = {
  /** The show's page at TVmaze. */
  url: string;
};

/** The attribution TVmaze's license requires (D-003). */
export function TvmazeCredit({ url }: Props) {
  return (
    <Pressable
      accessibilityRole="link"
      // The link is one line of text, and the finger is bigger. 16 stays inside
      // the padding of `ShowInfo`, so it does not reach the pressables around it.
      hitSlop={spacing.md}
      onPress={() => {
        // `url` comes from TVmaze and is not checked beyond being non-empty, so
        // opening it can fail (no app can handle it). Tell the user.
        Linking.openURL(url).catch(() => {
          Alert.alert('Kunne ikke åpne lenken');
        });
      }}
    >
      <Text style={styles.link}>Data fra TVmaze</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  link: {
    color: colors.primary,
    textDecorationLine: 'underline',
  },
});
