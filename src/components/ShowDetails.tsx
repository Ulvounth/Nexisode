import { Stack } from 'expo-router';
import { ActivityIndicator } from 'react-native';

import { useShow } from '@/query/useShow';
import { colors } from '@/theme';

import { canRetry } from './canRetry';
import { CenteredMessage } from './CenteredMessage';
import { ErrorState } from './ErrorState';
import { WatchingEpisodeList } from './WatchingEpisodeList';

type Props = {
  showId: number;
};

/** A show's detail screen: loads the show, then hands over to the episode list. */
export function ShowDetails({ showId }: Props) {
  const { data, error, isError, refetch } = useShow(showId);

  // `data` is checked before `isError`: when a cached show is refetched in the
  // background and that fails, the query is in the error state but still holds
  // the old data, which is better to show than a full-screen error.
  if (data) {
    return (
      <>
        <Stack.Screen options={{ title: data.name }} />
        {/* The key resets which seasons are open when the screen shows another show. */}
        <WatchingEpisodeList key={data.id} show={data} />
      </>
    );
  }

  if (isError) {
    return (
      <ErrorState
        error={error}
        onRetry={canRetry(error) ? () => void refetch() : undefined}
      />
    );
  }

  return (
    <CenteredMessage text="Henter serie …">
      <ActivityIndicator color={colors.primary} />
    </CenteredMessage>
  );
}
