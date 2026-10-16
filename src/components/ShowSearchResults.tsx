import { ActivityIndicator, FlatList } from 'react-native';

import type { Show } from '@/domain/show';
import { useShowSearch } from '@/query/useShowSearch';
import { colors } from '@/theme';

import { CenteredMessage } from './CenteredMessage';
import { ErrorState } from './ErrorState';
import { ShowListItem } from './ShowListItem';

type Props = {
  /** The submitted search term. Blank means no search has been made yet. */
  query: string;
  onSelect: (show: Show) => void;
};

export function ShowSearchResults({ query, onSelect }: Props) {
  const { data, error, isError, isPending, fetchStatus, refetch } =
    useShowSearch(query);

  if (isError) {
    return <ErrorState error={error} onRetry={() => void refetch()} />;
  }

  // A blank query is disabled, so it stays pending without fetching.
  if (isPending && fetchStatus === 'idle') {
    return <CenteredMessage text="Søk etter en serie på navn." />;
  }

  if (isPending) {
    return (
      <CenteredMessage text="Søker …">
        <ActivityIndicator color={colors.primary} />
      </CenteredMessage>
    );
  }

  if (data.length === 0) {
    return <CenteredMessage text={`Ingen serier funnet for «${query}».`} />;
  }

  return (
    <FlatList
      data={data}
      keyExtractor={(show) => String(show.id)}
      renderItem={({ item }) => (
        <ShowListItem show={item} onPress={() => onSelect(item)} />
      )}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
    />
  );
}
