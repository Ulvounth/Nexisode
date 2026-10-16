import { Alert, Linking, Pressable, StyleSheet, Text } from 'react-native';

import { colors } from '@/theme';

type Props = {
  /** The show's page at TVmaze. */
  url: string;
};

/** The attribution TVmaze's license requires (D-003). */
export function TvmazeCredit({ url }: Props) {
  return (
    <Pressable
      accessibilityRole="link"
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
