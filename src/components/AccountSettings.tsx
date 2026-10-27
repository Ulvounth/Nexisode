import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { type SessionState, useSession } from '@/auth/useSession';
import { t } from '@/i18n';
import { fontSize, spacing, type Colors } from '@/theme';
import { useThemedStyles } from '@/useTheme';

import { AccountBar } from './AccountBar';
import { Button } from './Button';
import { DeleteAccountRow } from './DeleteAccountRow';
import { errorMessage } from './errorMessage';
import { SettingsRow } from './SettingsRow';
import { SettingsSection } from './SettingsSection';

type SignedOutProps = {
  onSignIn: () => void;
};

/** Where to sign in: the form is under My shows, next to the list it unlocks. */
function SignedOutAccount({ onSignIn }: SignedOutProps) {
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.signedOut}>
      <Text style={styles.text}>{t('settings.signed-out')}</Text>
      <Button title={t('settings.go-to-my-shows')} onPress={onSignIn} />
    </View>
  );
}

function renderRows(session: SessionState, onSignIn: () => void) {
  switch (session.status) {
    case 'loading':
      return <SettingsRow title={t('session.loading')} />;
    case 'error':
      // No retry: the error is a wrong `.env`, which needs a restart.
      return <SettingsRow title={errorMessage(session.error)} />;
    case 'signed-out':
      return <SignedOutAccount onSignIn={onSignIn} />;
    case 'signed-in':
      return [
        <AccountBar key="account" user={session.user} />,
        <DeleteAccountRow key="delete" />,
      ];
  }
}

/** The account section of the settings: who is signed in, or where to sign in. */
export function AccountSettings() {
  const router = useRouter();
  const session = useSession();

  return (
    <SettingsSection title={t('settings.account')}>
      {renderRows(session, () => router.navigate('/my-shows'))}
    </SettingsSection>
  );
}

function createStyles(colors: Colors) {
  return StyleSheet.create({
    signedOut: {
      padding: spacing.md,
      gap: spacing.md,
    },
    text: {
      color: colors.text,
      fontSize: fontSize.body,
    },
  });
}
