import { useQueries } from '@tanstack/react-query';

import type { Episode } from '@/domain/episode';
import type { ShowEpisodes } from '@/domain/overview';
import type { Show } from '@/domain/show';

import { showOptions } from './useShow';
import { showEpisodesOptions } from './useShowEpisodes';

/** What the shows' info and episodes add up to (D-021). */
export interface FollowedEpisodes {
  /** The shows with both their info and their episodes, in the order of the IDs. */
  shows: ShowEpisodes[];
  /** One error for each show that failed and has nothing to show. */
  errors: Error[];
  /** The number of followed shows. Those still loading are `total` minus the rest. */
  total: number;
}

/**
 * What the combination reads from a query result, which `UseQueryResult` has.
 * Anything with these two fields will do, so the tests need no real queries.
 */
export interface QueryOutcome {
  /** The info of a show or its episodes, depending on the query. */
  data: Show | Episode[] | undefined;
  error: Error | null;
}

/**
 * The queries for the followed shows, two for each show, one after the other:
 * the show's info and its episodes. They are the same queries the show details
 * screen uses, so a show opened from the overview is already loaded, and the
 * other way round. The two of a show are adjacent, not all shows first, so the
 * first rows are complete early when the rate limiter queues the calls (D-021).
 * `combineFollowedEpisodes` relies on this order.
 */
export function followedEpisodesQueries(showIds: readonly number[]) {
  return showIds.flatMap((id) => [showOptions(id), showEpisodesOptions(id)]);
}

// The results of the two kinds of query share one type (a union), so each is
// narrowed by shape: only the episodes are an array. A result of the wrong
// shape means the order of the queries has changed without the pairing below.
// That is a programming error, and it throws: left alone, every show would be
// loading forever, with nothing to say why.
const WRONG_ORDER =
  'The queries are not in the order combineFollowedEpisodes expects';

function showOf({ data }: QueryOutcome): Show | undefined {
  if (Array.isArray(data)) {
    throw new Error(`${WRONG_ORDER}: got episodes where a show belongs`);
  }
  return data;
}

function episodesOf({ data }: QueryOutcome): Episode[] | undefined {
  if (data !== undefined && !Array.isArray(data)) {
    throw new Error(`${WRONG_ORDER}: got a show where episodes belong`);
  }
  return data;
}

/**
 * Pairs the results of `followedEpisodesQueries` up again, show by show. Throws
 * for a result that is not in the place `followedEpisodesQueries` gives it.
 *
 * `data` is checked before `error`, as on the other screens: a failed
 * background refetch keeps the old data, and a show that has it is not failed.
 * A show with one of the two missing and an error on it has failed; one with
 * nothing yet and no error is still loading. A show has one error: when both
 * parts failed, the show's wins, since a show that does not exist cannot be
 * listed whatever its episodes do.
 */
export function combineFollowedEpisodes(
  results: readonly QueryOutcome[],
): FollowedEpisodes {
  if (results.length % 2 !== 0) {
    throw new Error(
      `${WRONG_ORDER}: ${results.length} results is not in pairs`,
    );
  }
  const combined: FollowedEpisodes = { shows: [], errors: [], total: 0 };

  for (let i = 0; i < results.length; i += 2) {
    const showResult = results[i];
    const episodesResult = results[i + 1];
    if (showResult === undefined || episodesResult === undefined) {
      continue; // Cannot happen after the check above; the index type requires it.
    }
    combined.total += 1;

    const show = showOf(showResult);
    const episodes = episodesOf(episodesResult);
    if (show !== undefined && episodes !== undefined) {
      combined.shows.push({ show, episodes });
      continue;
    }

    const error =
      (show === undefined ? showResult.error : null) ??
      (episodes === undefined ? episodesResult.error : null);
    if (error !== null) {
      combined.errors.push(error);
    }
  }

  return combined;
}

/**
 * The info and episodes of every show in `showIds`, for the episode overview.
 * It does not wait for all of them: the shows that have arrived are in `shows`
 * while the others load, so the caller can show progress and partial failures.
 */
export function useFollowedEpisodes(
  showIds: readonly number[],
): FollowedEpisodes {
  return useQueries({
    queries: followedEpisodesQueries(showIds),
    // A function that stays the same between renders: Query only runs it again
    // when a result changes.
    combine: combineFollowedEpisodes,
  });
}
