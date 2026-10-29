import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { type SessionState, useSession } from '@/auth/useSession';
import { CenteredMessage } from '@/components/CenteredMessage';
import { ErrorState } from '@/components/ErrorState';
import { FollowedShowsList } from '@/components/FollowedShowsList';
import { SignedOutFlow } from '@/components/SignedOutFlow';
import { Spinner } from '@/components/Spinner';
import { t } from '@/i18n';
import type { Colors } from '@/theme';
import { useThemedStyles } from '@/useTheme';

function renderSession(
  session: SessionState,
  onSelectShow: (showId: number) => void,
) {
  switch (session.status) {
    case 'loading':
      return (
        <CenteredMessage text={t('session.loading')}>
          <Spinner />
        </CenteredMessage>
      );
    case 'error':
      // No retry: the error is a wrong `.env`, which needs a restart.
      return <ErrorState error={session.error} />;
    case 'signed-out':
      return <SignedOutFlow />;
    case 'signed-in':
      return (
        <FollowedShowsList userId={session.user.id} onSelect={onSelectShow} />
      );
  }
}

export default function MyShowsScreen() {
  const router = useRouter();
  const session = useSession();
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.container}>
      {renderSession(session, (showId) =>
        router.push({
          pathname: '/show/[id]',
          params: { id: String(showId) },
        }),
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
  });
}
