import { type ReactElement, useMemo } from 'react';

import { buildOverview } from '@/domain/overview';
import { useFollowedEpisodes } from '@/query/useFollowedEpisodes';
import { useRefreshFollowedEpisodes } from '@/query/useRefreshFollowedEpisodes';

import { canRetry } from './canRetry';
import { CenteredMessage } from './CenteredMessage';
import { ErrorState } from './ErrorState';
import { OverviewList } from './OverviewList';
import { overviewSections } from './overviewSections';
import { OverviewStatus } from './OverviewStatus';
import { useNowOnFocus } from './useNowOnFocus';

type Props = {
  /** The shows the user follows. At least one. */
  showIds: readonly number[];
  onSelect: (showId: number) => void;
};

/**
 * The episode overview for a list of shows. It does not wait for all of them:
 * what has arrived is listed while the rest loads, and a show that failed is
 * reported without hiding the others (D-021).
 */
export function FollowedOverview({ showIds, onSelect }: Props) {
  const { shows, errors, total } = useFollowedEpisodes(showIds);
  const { refresh, retry, refreshing, refreshError } =
    useRefreshFollowedEpisodes(showIds);
  // A show that has neither arrived nor failed is still loading.
  const loading = total - shows.length - errors.length;

  // The sections and the rows are built for one `now`, so a row never says 'I dag'
  // in another section than the one it was sorted into. It is read again when the
  // screen gets focus and when the day has changed (see `useNowOnFocus`).
  const now = useNowOnFocus();
  const sections = useMemo(
    () => overviewSections(buildOverview(shows, now)),
    [shows, now],
  );

  // "Prøv igjen" fetches again what failed, and only that. It is left out when
  // no error can pass, e.g. shows that do not exist.
  const failures = refreshError === null ? errors : [...errors, refreshError];
  const onRetry = failures.some(canRetry) ? () => void retry() : undefined;

  // Every show failed: one text stands for all of them, and the status would
  // only say the same again.
  const allFailed = loading <= 0 && shows.length === 0 && errors.length > 0;

  // The states with nothing to list are inside the list, so it can be pulled
  // down to refresh then too. While shows are loading, the status says so.
  let empty: ReactElement | undefined;
  if (allFailed) {
    empty = <ErrorState error={errors[0]} onRetry={onRetry} />;
  } else if (loading <= 0 && sections.length === 0) {
    empty = (
      <CenteredMessage text="Ingen episoder de siste eller neste 7 dagene for serier du følger." />
    );
  }

  return (
    <OverviewList
      sections={sections}
      now={now}
      header={
        allFailed ? undefined : (
          <OverviewStatus
            total={total}
            loaded={shows.length}
            errors={errors}
            refreshError={refreshError}
            onRetry={onRetry}
          />
        )
      }
      empty={empty}
      onSelect={onSelect}
      refreshing={refreshing}
      onRefresh={() => void refresh()}
    />
  );
}
