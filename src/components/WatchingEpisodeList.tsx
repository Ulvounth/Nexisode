import { useMemo } from 'react';
import { Alert } from 'react-native';

import { useSession } from '@/auth/useSession';
import type { Show } from '@/domain/show';
import { t } from '@/i18n';
import { useSetWatched } from '@/query/useSetWatched';
import { useWatchedEpisodeIds } from '@/query/useWatchedEpisodeIds';

import { canRetry } from './canRetry';
import { errorMessage } from './errorMessage';
import { ShowEpisodeList } from './ShowEpisodeList';
import type { Watching } from './watching';

type Props = {
  show: Show;
};

/**
 * The episode list of a show, with the signed-in user's progress (D-023).
 * Marking needs a sign-in, not that the user follows the show.
 */
export function WatchingEpisodeList({ show }: Props) {
  const session = useSession();

  switch (session.status) {
    case 'signed-in':
      return <SignedInEpisodeList show={show} userId={session.user.id} />;
    case 'signed-out':
      return (
        <ShowEpisodeList show={show} watching={{ status: 'signed-out' }} />
      );
    case 'loading':
    case 'error':
      return (
        <ShowEpisodeList show={show} watching={{ status: 'unavailable' }} />
      );
  }
}

type SignedInProps = {
  show: Show;
  userId: string;
};

/**
 * A dialog, not text in the header: the list can be scrolled far from the top
 * when a change fails, and the header is out of sight there.
 */
function reportSaveFailure(error: Error) {
  Alert.alert(t('watching.save-failed'), errorMessage(error));
}

/** Split out so the hooks run only for a signed-in user. */
function SignedInEpisodeList({ show, userId }: SignedInProps) {
  const { data, error, isError, refetch } = useWatchedEpisodeIds(
    userId,
    show.id,
  );
  const { mutate, isPending } = useSetWatched(userId);
  const showId = show.id;

  // Memoized because the list redraws every row when this object changes
  // (`extraData`), and this component renders for reasons that leave it alone.
  const watching = useMemo<Watching>(() => {
    // `data` is checked before `isError`: when the list is refetched in the
    // background and that fails, the old list is better than an error.
    if (data !== undefined) {
      return {
        status: 'ready',
        watchedIds: data,
        saving: isPending,
        mark: (episodeIds) =>
          mutate(
            { kind: 'mark', showId, episodeIds },
            { onError: reportSaveFailure },
          ),
        unmark: (episodeId) =>
          mutate(
            { kind: 'unmark', showId, episodeId },
            { onError: reportSaveFailure },
          ),
      };
    }
    if (isError) {
      return {
        status: 'error',
        error,
        onRetry: canRetry(error) ? () => void refetch() : undefined,
      };
    }
    return { status: 'loading' };
  }, [data, error, isError, isPending, mutate, refetch, showId]);

  return <ShowEpisodeList show={show} watching={watching} />;
}
