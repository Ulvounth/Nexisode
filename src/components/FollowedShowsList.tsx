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
      // Every row calls TVmaze, which allows 20 calls per 10 seconds (D-020). A
      // row only exists while it is near the screen, so a small window keeps
      // the first load at around a dozen calls. A row that leaves the window
      // is unmounted: its call is aborted if it is still running (TVmaze has
      // already counted it), and a show that did arrive stays in the cache for
      // five minutes (Query's gcTime) and is then fetched again. This limits
      // the calls but does not guarantee a limit: scrolling up and down a long
      // list can still hit the rate limit, and a row that fails shows
      // "Prøv igjen". A real limiter is a decision for F5.
      initialNumToRender={8}
      windowSize={2}
    />
  );
}
