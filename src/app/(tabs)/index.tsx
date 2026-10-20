import { useRouter } from 'expo-router';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { type SessionState, useSession } from '@/auth/useSession';
import { Button } from '@/components/Button';
import { CenteredMessage } from '@/components/CenteredMessage';
import { EpisodeOverview } from '@/components/EpisodeOverview';
import { ErrorState } from '@/components/ErrorState';
import { colors, spacing } from '@/theme';

function renderSession(
  session: SessionState,
  onSignIn: () => void,
  onSelectShow: (showId: number) => void,
) {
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
      return (
        <CenteredMessage text="Logg inn for å se hva som er nytt og hva som kommer av serier du følger.">
          <View style={styles.signIn}>
            <Button title="Gå til Mine serier" onPress={onSignIn} />
          </View>
        </CenteredMessage>
      );
    case 'signed-in':
      return (
        <EpisodeOverview userId={session.user.id} onSelect={onSelectShow} />
      );
  }
}

export default function OverviewScreen() {
  const router = useRouter();
  const session = useSession();

  return (
    <View style={styles.container}>
      {renderSession(
        session,
        () => router.navigate('/my-shows'),
        (showId) =>
          router.push({
            pathname: '/show/[id]',
            params: { id: String(showId) },
          }),
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  signIn: {
    marginTop: spacing.md,
  },
});
