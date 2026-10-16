import { Pressable, StyleSheet, Text } from 'react-native';

import { colors, spacing } from '@/theme';

import { CenteredMessage } from './CenteredMessage';
import { errorMessage } from './errorMessage';

type Props = {
  error: unknown;
  /** Leave out when trying again cannot help, e.g. for a show that does not exist. */
  onRetry?: () => void;
};

export function ErrorState({ error, onRetry }: Props) {
  return (
    <CenteredMessage text={errorMessage(error)}>
      {onRetry ? (
        <Pressable
          accessibilityRole="button"
          onPress={onRetry}
          style={styles.button}
        >
          <Text style={styles.buttonText}>Prøv igjen</Text>
        </Pressable>
      ) : null}
    </CenteredMessage>
  );
}

const styles = StyleSheet.create({
  button: {
    marginTop: spacing.md,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: 8,
    backgroundColor: colors.primary,
  },
  buttonText: {
    color: colors.background,
    fontWeight: '600',
  },
});
