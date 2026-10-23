import { type ReactNode, useCallback, useMemo, useState } from 'react';
import { SectionList, StyleSheet, View } from 'react-native';

import type { Episode } from '@/domain/episode';
import { groupBySeason } from '@/domain/seasons';
import type { Show } from '@/domain/show';
import { t } from '@/i18n';
import { useShowEpisodes } from '@/query/useShowEpisodes';
import { spacing, type Colors } from '@/theme';
import { useThemedStyles } from '@/useTheme';

import { canRetry } from './canRetry';
import { CenteredMessage } from './CenteredMessage';
import { EpisodeRow } from './EpisodeRow';
import { ErrorState } from './ErrorState';
import { FollowButton } from './FollowButton';
import { NextAiring } from './NextAiring';
import { NextToWatch } from './NextToWatch';
import { ProgressPanel } from './ProgressPanel';
import { rowMarking } from './rowMarking';
import { SeasonHeader } from './SeasonHeader';
import { ShowInfo } from './ShowInfo';
import { Spinner } from './Spinner';
import { useNextAiring } from './useNextAiring';
import { useNextToWatch } from './useNextToWatch';
import { useOnAppActive } from './useOnAppActive';
import type { Watching } from './watching';
import { WatchingStatus } from './WatchingStatus';

type EpisodeSection = {
  key: string;
  season: number;
  episodeCount: number;
  expanded: boolean;
  /** Empty while the season is collapsed. */
  data: Episode[];
};

type Props = {
  show: Show;
  /** The user's progress in the show, and so which episodes can be marked. */
  watching: Watching;
};

/**
 * The show's info followed by its seasons and episodes in one list. The info
 * is the list header, not a ScrollView around the list: a list inside a
 * ScrollView loses virtualization, which long-running shows need (thousands
 * of episodes).
 */
export function ShowEpisodeList({ show, watching }: Props) {
  const styles = useThemedStyles(createStyles);
  const { data, error, isError, isPending, refetch } = useShowEpisodes(show.id);
  // Read on every render: whether an episode is out is what lets a row be marked,
  // and what is next to watch and next to air.
  const now = new Date();
  const nextToWatch = useNextToWatch(data, watching, now);
  const nextAiring = useNextAiring(data, now);
  // Rendering again is not enough when the app comes back after a while: the
  // list draws a row again only when `extraData` changes, so the rows would keep
  // what the clock said before (D-024). The header reads the clock on its own
  // render, so it follows when this component renders.
  const [returns, setReturns] = useState(0);
  useOnAppActive(useCallback(() => setReturns((count) => count + 1), []));
  // One object, so the rows are not drawn again by a render that changes neither.
  // The next episode to watch is in it because the ring of that row depends on
  // the other episodes, so a refetch that changes which one is next must draw the
  // rows again even when the row's own episode is unchanged.
  const nextId = nextToWatch?.id ?? null;
  const rowsData = useMemo(
    () => ({ watching, returns, nextId }),
    [watching, returns, nextId],
  );
  // Seasons the user has opened or closed. A season without an entry here is
  // open only if it is the newest.
  const [toggled, setToggled] = useState<Record<number, boolean>>({});

  // Depends on the episodes alone, so a long show is not regrouped (thousands
  // of episodes) every time a season is opened or closed. Newest season first,
  // so the open season is at the top however many seasons the show has.
  const seasons = useMemo(
    () => (data ? groupBySeason(data).reverse() : []),
    [data],
  );

  const sections = useMemo<EpisodeSection[]>(() => {
    const newest = seasons[0]?.number;

    return seasons.map((season) => {
      const expanded = toggled[season.number] ?? season.number === newest;
      return {
        key: String(season.number),
        season: season.number,
        episodeCount: season.episodes.length,
        expanded,
        data: expanded ? season.episodes : [],
      };
    });
  }, [seasons, toggled]);

  return (
    <SectionList
      sections={sections}
      keyExtractor={(episode) => String(episode.id)}
      renderItem={({ item }) => (
        <EpisodeRow
          episode={item}
          marking={rowMarking(item, data ?? [], watching, now)}
        />
      )}
      // The rows are drawn from `watching` and the clock, which are not items of
      // the list.
      extraData={rowsData}
      renderSectionHeader={({ section }) => (
        <SeasonHeader
          season={section.season}
          episodeCount={section.episodeCount}
          expanded={section.expanded}
          onToggle={() =>
            setToggled((current) => ({
              ...current,
              [section.season]: !section.expanded,
            }))
          }
        />
      )}
      // Sticky headers are on by default on iOS only; off keeps both the same.
      stickySectionHeadersEnabled={false}
      ItemSeparatorComponent={RowSeparator}
      ListHeaderComponent={
        <ShowInfo show={show}>
          <FollowButton showId={show.id} />
          {nextToWatch || nextAiring ? (
            <ProgressPanel>
              {nextToWatch ? <NextToWatch episode={nextToWatch} /> : null}
              {nextAiring ? <NextAiring next={nextAiring} now={now} /> : null}
            </ProgressPanel>
          ) : null}
          <WatchingStatus watching={watching} next={nextToWatch} />
        </ShowInfo>
      }
      ListEmptyComponent={
        <EpisodesStatus
          isPending={isPending}
          // A failed background refetch keeps the old episodes (see ShowDetails),
          // so only an error without data counts as failed.
          isError={isError && data === undefined}
          error={error}
          onRetry={() => void refetch()}
        />
      }
      style={styles.list}
    />
  );
}

type EpisodesStatusProps = {
  isPending: boolean;
  isError: boolean;
  error: unknown;
  onRetry: () => void;
};

/** Shown where the seasons would be: loading, error, or no episodes. */
function EpisodesStatus({
  isPending,
  isError,
  error,
  onRetry,
}: EpisodesStatusProps) {
  const styles = useThemedStyles(createStyles);
  let content: ReactNode;
  if (isError) {
    content = (
      <ErrorState
        error={error}
        onRetry={canRetry(error) ? onRetry : undefined}
      />
    );
  } else if (isPending) {
    content = (
      <CenteredMessage text={t('episodes.loading')}>
        <Spinner />
      </CenteredMessage>
    );
  } else {
    content = <CenteredMessage text={t('episodes.empty')} />;
  }

  // CenteredMessage fills the space it is given; in a list there is none, so
  // it gets a minimum height here. It is a minimum, not a fixed height, so a
  // long message with large system fonts grows the box instead of being cut off.
  return <View style={styles.status}>{content}</View>;
}

/** A hairline between the episodes of a season, inset like the rows. */
function RowSeparator() {
  const styles = useThemedStyles(createStyles);

  return <View style={styles.separator} />;
}

function createStyles(colors: Colors) {
  return StyleSheet.create({
    list: {
      backgroundColor: colors.bg,
    },
    status: {
      minHeight: 160,
    },
    separator: {
      height: StyleSheet.hairlineWidth,
      marginHorizontal: spacing.md,
      backgroundColor: colors.line,
    },
  });
}
