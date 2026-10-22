import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { type SessionState, useSession } from '@/auth/useSession';
import { Button } from '@/components/Button';
import { CenteredMessage } from '@/components/CenteredMessage';
import { EpisodeOverview } from '@/components/EpisodeOverview';
import { ErrorState } from '@/components/ErrorState';
import { Spinner } from '@/components/Spinner';
import { spacing, type Colors } from '@/theme';
import { useThemedStyles } from '@/useTheme';

function renderSession(
  session: SessionState,
  onSignIn: () => void,
  onSelectShow: (showId: number) => void,
  styles: ReturnType<typeof createStyles>,
) {
  switch (session.status) {
    case 'loading':
      return (
        <CenteredMessage text="Henter innlogging …">
          <Spinner />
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
  const styles = useThemedStyles(createStyles);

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
        styles,
      )}
    </View>
  );
}

function createStyles(colors: Colors) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.bg,
    },
    signIn: {
      marginTop: spacing.md,
    },
  });
}
