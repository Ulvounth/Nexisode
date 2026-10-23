import { Alert, Linking, Pressable, StyleSheet, Text } from 'react-native';

import { t } from '@/i18n';
import { type Colors, spacing } from '@/theme';
import { useThemedStyles } from '@/useTheme';

type Props = {
  /** The show's page at TVmaze. */
  url: string;
};

/** The attribution TVmaze's license requires (D-003). */
export function TvmazeCredit({ url }: Props) {
  const styles = useThemedStyles(createStyles);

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
          Alert.alert(t('show.credit-failed'));
        });
      }}
    >
      <Text style={styles.link}>{t('show.credit')}</Text>
    </Pressable>
  );
}

function createStyles(colors: Colors) {
  return StyleSheet.create({
    link: {
      color: colors.accent,
      textDecorationLine: 'underline',
    },
  });
}
