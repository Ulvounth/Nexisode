import { ActivityIndicator, FlatList } from 'react-native';

import { useFollowedShowIds } from '@/query/useFollowedShowIds';
import { colors } from '@/theme';

import { canRetry } from './canRetry';
import { CenteredMessage } from './CenteredMessage';
import { ErrorState } from './ErrorState';
import { FollowedShowRow } from './FollowedShowRow';

type Props = {
  userId: string;
  onSelect: (showId: number) => void;
};

/** The shows the signed-in user follows, most recently followed first. */
export function FollowedShowsList({ userId, onSelect }: Props) {
  const { data, error, isError, refetch } = useFollowedShowIds(userId);

  // `data` is checked before `isError`: when the list is refetched in the
  // background and that fails, the old list is better than a full-screen error.
  if (data === undefined) {
    if (isError) {
      return (
        <ErrorState
          error={error}
          onRetry={canRetry(error) ? () => void refetch() : undefined}
        />
      );
    }
    return (
      <CenteredMessage text="Henter serier du følger …">
        <ActivityIndicator color={colors.primary} />
      </CenteredMessage>
    );
  }

  if (data.length === 0) {
    return (
      <CenteredMessage text="Du følger ingen serier ennå. Finn en serie under Søk og trykk «Følg»." />
    );
  }

  return (
    <FlatList
      data={data}
      keyExtractor={(showId) => String(showId)}
      renderItem={({ item }) => (
        <FollowedShowRow showId={item} onPress={() => onSelect(item)} />
      )}
      // Every row calls TVmaze. The TVmaze module queues the calls to stay
      // under the rate limit (D-021), so a row can wait a few seconds for its
      // turn. A row only exists while it is near the screen, so a small window
      // also keeps the queue short: a row that leaves the window is unmounted,
      // and its call leaves the queue, or is aborted if it is already running
      // (TVmaze has counted it then). A show that did arrive stays in the cache
      // for five minutes (Query's gcTime) and is then fetched again. The price
      // of the small window is that rows can stand empty for a moment when
      // scrolling fast.
      initialNumToRender={8}
      windowSize={2}
    />
  );
}
