import { StyleSheet, View } from 'react-native';

import { t } from '@/i18n';
import { spacing } from '@/theme';

import { Button } from './Button';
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
        <View style={styles.retry}>
          <Button title={t('common.retry')} onPress={onRetry} />
        </View>
      ) : null}
    </CenteredMessage>
  );
}

const styles = StyleSheet.create({
  retry: {
    marginTop: spacing.md,
  },
});
