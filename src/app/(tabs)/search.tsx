import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { ShowSearchResults } from '@/components/ShowSearchResults';
import { colors, spacing } from '@/theme';

export default function SearchScreen() {
  const router = useRouter();
  const [text, setText] = useState('');
  // Only the submitted term is searched; typing alone makes no calls.
  const [submitted, setSubmitted] = useState('');

  return (
    <View style={styles.container}>
      <TextInput
        value={text}
        onChangeText={setText}
        onSubmitEditing={() => setSubmitted(text.trim())}
        placeholder="Søk etter serie"
        placeholderTextColor={colors.textMuted}
        accessibilityLabel="Søk etter serie"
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  input: {
    margin: spacing.md,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    // The edge is all that shows where the field is, so it needs 3:1 contrast.
    borderColor: colors.textMuted,
    borderRadius: 8,
    color: colors.text,
  },
});
