import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import type { Episode } from '@/domain/episode';
import { nextToWatch } from '@/domain/watched';
import { spacing, type Colors } from '@/theme';
import { useThemedStyles } from '@/useTheme';

import { Button } from './Button';
import { errorMessage } from './errorMessage';
import { formatEpisode } from './formatEpisodes';
import type { Watching, WatchingReady } from './watching';

type Props = {
  /** Undefined while the episodes are loading or have failed. */
  episodes: readonly Episode[] | undefined;
  watching: Watching;
};

/**
 * The user's progress in the show (D-023): the first published episode they have
 * not marked, and the state of marking (signed out, loading, failed, saving). A
 * change that fails is reported in a dialog (`WatchingEpisodeList`), not here.
 * Shows nothing when there is nothing to say, like `NextAiring`.
 */
export function NextToWatch({ episodes, watching }: Props) {
  const styles = useThemedStyles(createStyles);

  switch (watching.status) {
    case 'unavailable':
      return null;
    case 'signed-out':
      return (
        <Text style={styles.hint}>
          Logg inn for å markere episoder som sett.
        </Text>
      );
    case 'loading':
      return <Text style={styles.hint}>Henter hva du har sett …</Text>;
    case 'error':
      return (
        <View style={styles.status}>
          <ErrorText error={watching.error} />
          {watching.onRetry ? (
            <Button title="Prøv igjen" onPress={watching.onRetry} />
          ) : null}
        </View>
      );
    case 'ready':
      return <ReadyNextToWatch episodes={episodes} watching={watching} />;
  }
}

/** For asking `nextToWatch` over a list that has the watched episodes taken out. */
const NO_WATCHED_IDS: ReadonlySet<number> = new Set();

type ReadyProps = {
  episodes: readonly Episode[] | undefined;
  watching: WatchingReady;
};

/** Split out so the hook runs only when the list of watched episodes is there. */
function ReadyNextToWatch({ episodes, watching }: ReadyProps) {
  const styles = useThemedStyles(createStyles);
  // A long show has thousands of episodes, and the parent renders again each time
  // a season is opened or closed, so the ones not watched are picked out only
  // when the episodes or the watched ones change. What is left starts with the
  // next one to watch, or has only episodes that are not out, so asking on every
  // render is cheap, and the clock is read on every render like in the rows. Like
  // `NextAiring`, it does not render by itself when time passes.
  const unwatched = useMemo(
    () =>
      episodes === undefined
        ? []
        : episodes.filter((episode) => !watching.watchedIds.has(episode.id)),
    [episodes, watching.watchedIds],
  );
  const next = nextToWatch(unwatched, NO_WATCHED_IDS, new Date());

  if (next === null && !watching.saving) {
    return null;
  }

  return (
    <View style={styles.status}>
      {next ? (
        <View style={styles.card}>
          <Text style={styles.label}>Neste å se</Text>
          <Text style={styles.episode} numberOfLines={2}>
            {formatEpisode(next)}
          </Text>
          {watching.watchedIds.size === 0 ? (
            <Text style={styles.hint}>
              Trykk på sirkelen for å markere en episode som sett. Hold inne på
              en episode for å markere alle til og med den.
            </Text>
          ) : null}
        </View>
      ) : null}
      {watching.saving ? <Text style={styles.hint}>Lagrer …</Text> : null}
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
    status: {
      gap: spacing.sm,
    },
    card: {
      gap: 2,
      padding: spacing.md,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: colors.line,
      borderRadius: 8,
    },
    label: {
      color: colors.muted,
      fontSize: 13,
    },
    episode: {
      color: colors.text,
      fontSize: 16,
      fontWeight: '600',
    },
    hint: {
      color: colors.muted,
      fontSize: 13,
    },
    error: {
      color: colors.error,
    },
  });
}
