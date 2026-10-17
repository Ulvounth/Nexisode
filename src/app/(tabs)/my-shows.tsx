import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { type SessionState, useSession } from '@/auth/useSession';
import { AccountBar } from '@/components/AccountBar';
import { CenteredMessage } from '@/components/CenteredMessage';
import { ErrorState } from '@/components/ErrorState';
import { SignInForm } from '@/components/SignInForm';
import { colors } from '@/theme';

function renderSession(session: SessionState) {
  switch (session.status) {
    case 'loading':
      return (
        <CenteredMessage text="Henter innlogging …">
          <ActivityIndicator color={colors.primary} />
        </CenteredMessage>
      );
    case 'error':
      // No retry: the error is a wrong `.env`, which needs a restart.
      return <ErrorState error={session.error} />;
    case 'signed-out':
      return <SignInForm />;
    case 'signed-in':
      return (
        <>
          <AccountBar user={session.user} />
          <CenteredMessage text="Her kommer listen over serier du følger." />
        </>
      );
  }
}

export default function MyShowsScreen() {
  const session = useSession();

  return <View style={styles.container}>{renderSession(session)}</View>;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
});
