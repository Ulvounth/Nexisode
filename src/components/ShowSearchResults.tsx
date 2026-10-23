import { FlatList } from 'react-native';

import type { Show } from '@/domain/show';
import { t } from '@/i18n';
import { useShowSearch } from '@/query/useShowSearch';

import { CenteredMessage } from './CenteredMessage';
import { ErrorState } from './ErrorState';
import { RowSeparator } from './RowSeparator';
import { ShowListItem } from './ShowListItem';
import { Spinner } from './Spinner';

type Props = {
  /** The submitted search term. Blank means no search has been made yet. */
  query: string;
  onSelect: (show: Show) => void;
};

export function ShowSearchResults({ query, onSelect }: Props) {
  const { data, error, isError, fetchStatus, refetch } = useShowSearch(query);

  // Without data, the query is either failed, idle or loading. `data` is
  // checked before `isError`: when a cached search is refetched in the
  // background and that fails, the query is in the error state but still holds
  // the old results, which are better to show than a full-screen error.
  if (data === undefined) {
    if (isError) {
      return <ErrorState error={error} onRetry={() => void refetch()} />;
    }

    // A blank query is disabled, so it stays pending without fetching.
    if (fetchStatus === 'idle') {
      return <CenteredMessage text={t('search.prompt')} />;
    }

    return (
      <CenteredMessage text={t('search.searching')}>
        <Spinner />
      </CenteredMessage>
    );
  }

  if (data.length === 0) {
    return <CenteredMessage text={t('search.empty', { query })} />;
  }

  return (
    <FlatList
      data={data}
      keyExtractor={(show) => String(show.id)}
      renderItem={({ item }) => (
        <ShowListItem show={item} onPress={() => onSelect(item)} />
      )}
      ItemSeparatorComponent={RowSeparator}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
    />
  );
}
