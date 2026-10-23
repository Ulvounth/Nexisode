import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { ShowSearchResults } from '@/components/ShowSearchResults';
import { t } from '@/i18n';
import { fontSize, radius, spacing, type Colors } from '@/theme';
import { useTheme, useThemedStyles } from '@/useTheme';

export default function SearchScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [text, setText] = useState('');
  // Only the submitted term is searched; typing alone makes no calls.
  const [submitted, setSubmitted] = useState('');

  return (
    <View style={styles.container}>
      <TextInput
        value={text}
        onChangeText={setText}
        onSubmitEditing={() => setSubmitted(text.trim())}
        placeholder={t('search.placeholder')}
        placeholderTextColor={colors.muted}
        accessibilityLabel={t('search.placeholder')}
        returnKeyType="search"
        autoCorrect={false}
        clearButtonMode="while-editing"
        style={styles.input}
      />
      <ShowSearchResults
        query={submitted}
        onSelect={(show) =>
          router.push({
            pathname: '/show/[id]',
            params: { id: String(show.id) },
          })
        }
      />
    </View>
  );
}

function createStyles(colors: Colors) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.bg,
    },
    input: {
      margin: spacing.md,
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
  });
}
