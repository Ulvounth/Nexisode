import { ActivityIndicator } from 'react-native';

import { useFollowedShowIds } from '@/query/useFollowedShowIds';
import { colors } from '@/theme';

import { canRetry } from './canRetry';
import { CenteredMessage } from './CenteredMessage';
import { ErrorState } from './ErrorState';
import { FollowedOverview } from './FollowedOverview';

type Props = {
  userId: string;
  onSelect: (showId: number) => void;
};

/**
 * What is new and what is coming for the signed-in user's followed shows. This
 * gets the list of shows; `FollowedOverview` gets their episodes.
 */
export function EpisodeOverview({ userId, onSelect }: Props) {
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

  return <FollowedOverview showIds={data} onSelect={onSelect} />;
}
