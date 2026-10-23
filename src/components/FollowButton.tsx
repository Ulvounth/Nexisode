import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { useSession } from '@/auth/useSession';
import { t } from '@/i18n';
import { useFollowedShowIds } from '@/query/useFollowedShowIds';
import { useSetFollowed } from '@/query/useSetFollowed';
import { spacing, type Colors } from '@/theme';
import { useThemedStyles } from '@/useTheme';

import { Button } from './Button';
import { canRetry } from './canRetry';
import { errorMessage } from './errorMessage';
import { followButtonTitle } from './followButtonTitle';

const doNothing = () => {};

type Props = {
  showId: number;
};

/**
 * Follows or unfollows a show. Browsing needs no sign-in, but following does
 * (PRODUCT.md), so a signed-out user is sent to Mine serier to sign in.
 */
export function FollowButton({ showId }: Props) {
  const session = useSession();
  const router = useRouter();

  switch (session.status) {
    case 'loading':
      return (
        <Button title={t('common.loading')} disabled onPress={doNothing} />
      );
    case 'error':
      return <ErrorText error={session.error} />;
    case 'signed-out':
      return (
        <Button
          title={t('follow.sign-in')}
          // `navigate` goes back to the tabs already on the stack instead of
          // putting a second set of tabs on top of this screen.
          onPress={() => router.navigate('/my-shows')}
        />
      );
    case 'signed-in':
      return <SignedInFollowButton showId={showId} userId={session.user.id} />;
  }
}

type SignedInProps = {
  showId: number;
  userId: string;
};

/** Split out so the hooks run only for a signed-in user. */
function SignedInFollowButton({ showId, userId }: SignedInProps) {
  const styles = useThemedStyles(createStyles);
  const followed = useFollowedShowIds(userId);
  const setFollowed = useSetFollowed(userId);

  // `data` is checked before `isError`: when the list is refetched in the
  // background and that fails, the old list is better than an error.
  if (followed.data === undefined) {
    if (followed.isError) {
      return (
        <View style={styles.container}>
          <ErrorText error={followed.error} />
          {canRetry(followed.error) ? (
            <Button
              title={t('common.retry')}
              onPress={() => void followed.refetch()}
            />
          ) : null}
        </View>
      );
    }
    return <Button title={t('common.loading')} disabled onPress={doNothing} />;
  }

  const isFollowed = followed.data.includes(showId);

  return (
    <View style={styles.container}>
      <Button
        title={followButtonTitle(isFollowed, setFollowed.isPending)}
        // Also keeps a second tap from sending a second request.
        disabled={setFollowed.isPending}
        onPress={() => setFollowed.mutate({ showId, followed: !isFollowed })}
      />
      {setFollowed.isError ? <ErrorText error={setFollowed.error} /> : null}
    </View>
  );
}

function ErrorText({ error }: { error: unknown }) {
  const styles = useThemedStyles(createStyles);

  return (
    <Text accessibilityRole="alert" style={styles.error}>
      {errorMessage(error)}
    </Text>
  );
}

function createStyles(colors: Colors) {
  return StyleSheet.create({
    container: {
      gap: spacing.sm,
    },
    error: {
      color: colors.error,
    },
  });
}
