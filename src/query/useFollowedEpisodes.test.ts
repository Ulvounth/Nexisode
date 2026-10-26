import type { QueryClient } from '@tanstack/react-query';

import { makeEpisode, makeShow } from '@/domain/fixtures';
import type { Show } from '@/domain/show';
import { TvmazeError } from '@/tvmaze/errors';

import { createQueryClient } from './queryClient';
import {
  combineFollowedEpisodes,
  followedEpisodesQueries,
  type QueryOutcome,
} from './useFollowedEpisodes';
import { showOptions } from './useShow';
import { showEpisodesOptions } from './useShowEpisodes';

// The TVmaze module is replaced so the tests check only what the queries ask
// for and what the combination makes of the results. The import above is
// evaluated before the mocks are set, so each one is looked up on every call.
const mockGetShow = jest.fn();
const mockGetShowEpisodes = jest.fn();

jest.mock('@/tvmaze', () => ({
  getShow: (...args: unknown[]) => mockGetShow(...args) as unknown,
  getShowEpisodes: (...args: unknown[]) =>
    mockGetShowEpisodes(...args) as unknown,
  // The correction of the episodes is real; it does no requests.
  correctWebAirstamps: jest.requireActual<
    typeof import('@/tvmaze/webAirstamps')
  >('@/tvmaze/webAirstamps').correctWebAirstamps,
}));

const pending: QueryOutcome = { data: undefined, error: null };

function loaded(data: QueryOutcome['data']): QueryOutcome {
  return { data, error: null };
}

function failed(error: Error): QueryOutcome {
  return { data: undefined, error };
}

describe('combineFollowedEpisodes', () => {
  const showA = makeShow(1);
  const showB = makeShow(2);
  const episodesA = [makeEpisode(11)];
  const episodesB = [makeEpisode(21), makeEpisode(22)];

  it('gives nothing for no shows', () => {
    expect(combineFollowedEpisodes([])).toEqual({
      shows: [],
      errors: [],
      total: 0,
    });
  });

  it('pairs each show with its own episodes, in the order given', () => {
    const result = combineFollowedEpisodes([
      loaded(showA),
      loaded(episodesA),
      loaded(showB),
      loaded(episodesB),
    ]);

    expect(result).toEqual({
      shows: [
        { show: showA, episodes: episodesA },
        { show: showB, episodes: episodesB },
      ],
      errors: [],
      total: 2,
    });
  });

  it('keeps a show with no episodes at all', () => {
    const result = combineFollowedEpisodes([loaded(showA), loaded([])]);

    expect(result.shows).toEqual([{ show: showA, episodes: [] }]);
  });

  it('counts a show as loading until both parts have arrived', () => {
    const noEpisodes = combineFollowedEpisodes([loaded(showA), pending]);
    const noShow = combineFollowedEpisodes([pending, loaded(episodesA)]);
    const neither = combineFollowedEpisodes([pending, pending]);

    for (const result of [noEpisodes, noShow, neither]) {
      expect(result).toEqual({ shows: [], errors: [], total: 1 });
    }
  });

  it('reports the error of a show that failed, and the error only once', () => {
    const showError = new TvmazeError('not-found', 'no show', 404);
    const episodesError = new TvmazeError('server', 'no episodes', 500);

    expect(
      combineFollowedEpisodes([failed(showError), loaded(episodesA)]),
    ).toEqual({ shows: [], errors: [showError], total: 1 });
    expect(
      combineFollowedEpisodes([loaded(showA), failed(episodesError)]),
    ).toEqual({ shows: [], errors: [episodesError], total: 1 });
    expect(
      combineFollowedEpisodes([failed(showError), failed(episodesError)]),
    ).toEqual({ shows: [], errors: [showError], total: 1 });
  });

  it('keeps the shows that arrived next to the one that failed', () => {
    const error = new TvmazeError('timeout', 'slow');

    const result = combineFollowedEpisodes([
      loaded(showA),
      loaded(episodesA),
      loaded(showB),
      failed(error),
      pending,
      pending,
    ]);

    expect(result).toEqual({
      shows: [{ show: showA, episodes: episodesA }],
      errors: [error],
      total: 3,
    });
  });

  it('keeps data when a background refetch failed', () => {
    const error = new TvmazeError('network', 'offline');

    const result = combineFollowedEpisodes([
      { data: showA, error },
      { data: episodesA, error },
    ]);

    expect(result).toEqual({
      shows: [{ show: showA, episodes: episodesA }],
      errors: [],
      total: 1,
    });
  });

  it('does not report the failed refetch of a part that still has data', () => {
    // The show has old data and an error from a refetch, the episodes are
    // still on their first fetch. The show is loading, not failed.
    const error = new TvmazeError('network', 'offline');

    const result = combineFollowedEpisodes([{ data: showA, error }, pending]);

    expect(result).toEqual({ shows: [], errors: [], total: 1 });
  });

  it('throws when the results are not in pairs', () => {
    expect(() =>
      combineFollowedEpisodes([
        loaded(showA),
        loaded(episodesA),
        loaded(showB),
      ]),
    ).toThrow('not in pairs');
  });

  it('throws, instead of loading for ever, when the results are in the wrong order', () => {
    // All shows first and then all episodes, the order a refactoring of
    // `followedEpisodesQueries` could slip into. It is caught once data has
    // arrived; before that, nothing in the results tells the order.
    expect(() =>
      combineFollowedEpisodes([
        loaded(showA),
        loaded(showB),
        loaded(episodesA),
        loaded(episodesB),
      ]),
    ).toThrow('got a show where episodes belong');
    expect(() =>
      combineFollowedEpisodes([loaded(episodesA), loaded(showA)]),
    ).toThrow('got episodes where a show belongs');
  });
});

describe('followedEpisodesQueries', () => {
  it('has the show and then its episodes for each show', () => {
    const keys = followedEpisodesQueries([7, 3]).map((query) => query.queryKey);

    expect(keys).toEqual([
      ['shows', 7],
      ['shows', 7, 'episodes'],
      ['shows', 3],
      ['shows', 3, 'episodes'],
    ]);
  });

  it('has no queries for no shows', () => {
    expect(followedEpisodesQueries([])).toEqual([]);
  });
});

describe('the queries and the combination together', () => {
  let client: QueryClient;

  beforeEach(() => {
    jest.resetAllMocks();
    mockGetShow.mockImplementation((id: number) =>
      Promise.resolve(makeShow(id)),
    );
    mockGetShowEpisodes.mockImplementation((id: number) =>
      Promise.resolve([makeEpisode(id * 10)]),
    );
    client = createQueryClient();
  });

  afterEach(() => {
    client.clear();
  });

  // Fetches the way the details of a single show do. It starts the fetches and
  // returns the promise; a test that wants them unfinished does not await it.
  function fetchAll(showIds: number[]) {
    return Promise.all(
      showIds.flatMap((id) => [
        client.prefetchQuery(showOptions(id)),
        client.prefetchQuery(showEpisodesOptions(id)),
      ]),
    );
  }

  // Reads the cache the way `useQueries` hands it to `combine`: one result per
  // query, in the order of `followedEpisodesQueries`.
  function combineFromCache(showIds: number[]) {
    const outcomes = followedEpisodesQueries(showIds).map(
      (query): QueryOutcome => {
        const state = client.getQueryState(query.queryKey);
        return { data: state?.data, error: state?.error ?? null };
      },
    );
    return combineFollowedEpisodes(outcomes);
  }

  async function fetchAndCombine(showIds: number[]) {
    await fetchAll(showIds);
    return combineFromCache(showIds);
  }

  it('gives each show its own info and episodes', async () => {
    const result = await fetchAndCombine([5, 6]);

    expect(result).toEqual({
      shows: [
        { show: makeShow(5), episodes: [makeEpisode(50)] },
        { show: makeShow(6), episodes: [makeEpisode(60)] },
      ],
      errors: [],
      total: 2,
    });
  });

  it('lets one show fail without taking the others with it', async () => {
    const error = new TvmazeError('server', 'down', 500);
    mockGetShowEpisodes.mockImplementation((id: number) =>
      id === 2
        ? Promise.reject(error)
        : Promise.resolve([makeEpisode(id * 10)]),
    );

    const result = await fetchAndCombine([1, 2, 3]);

    expect(result.shows.map(({ show }) => show.id)).toEqual([1, 3]);
    expect(result.errors).toEqual([error]);
    expect(result.total).toBe(3);
  });

  describe('the airstamps TVmaze has put a day late (D-029)', () => {
    // 03:00 in Oslo on 2026-10-23, with the airstamp a day late as TVmaze has it.
    const late = makeEpisode(31, {
      airdate: '2026-10-23',
      airtime: '03:00',
      airstamp: '2026-10-24T01:00:00+00:00',
    });
    const corrected = { ...late, airstamp: '2026-10-23T01:00:00.000Z' };
    const web: Show = {
      ...makeShow(3),
      originalPlatform: {
        kind: 'webChannel',
        name: 'TV 2 Play',
        countryCode: 'NO',
      },
    };
    const network: Show = {
      ...makeShow(4),
      originalPlatform: { kind: 'network', name: 'TV 2', countryCode: 'NO' },
    };

    beforeEach(() => {
      mockGetShow.mockImplementation((id: number) =>
        Promise.resolve(id === 3 ? web : id === 4 ? network : makeShow(id)),
      );
      mockGetShowEpisodes.mockImplementation(() => Promise.resolve([late]));
    });

    it('are corrected for a streaming show, and not for a network show', async () => {
      const result = await fetchAndCombine([3, 4]);

      expect(result.shows).toEqual([
        { show: web, episodes: [corrected] },
        { show: network, episodes: [late] },
      ]);
    });

    it('are corrected in the cache, so whoever reads it gets the corrected episodes', async () => {
      await fetchAll([3]);

      expect(client.getQueryData(showEpisodesOptions(3).queryKey)).toEqual([
        corrected,
      ]);
    });

    it('take the show from its own query, which is fetched once', async () => {
      await fetchAll([3]);

      expect(mockGetShow).toHaveBeenCalledTimes(1);
      expect(mockGetShowEpisodes).toHaveBeenCalledTimes(1);
    });

    it('use the show that is already in the cache', async () => {
      client.setQueryData(showOptions(3).queryKey, web);

      await client.prefetchQuery(showEpisodesOptions(3));

      expect(mockGetShow).not.toHaveBeenCalled();
      expect(client.getQueryData(showEpisodesOptions(3).queryKey)).toEqual([
        corrected,
      ]);
    });

    it('fail the episodes of a show that cannot be fetched, without taking the others', async () => {
      const error = new TvmazeError('server', 'no show', 500);
      mockGetShow.mockImplementation((id: number) =>
        id === 3 ? Promise.reject(error) : Promise.resolve(makeShow(id)),
      );

      const result = await fetchAndCombine([3, 5]);

      expect(client.getQueryState(showEpisodesOptions(3).queryKey)?.error).toBe(
        error,
      );
      expect(result.shows.map(({ show }) => show.id)).toEqual([5]);
      expect(result.errors).toEqual([error]);
    });
  });

  it('shares its cache with the details of a single show', async () => {
    // The show is already loaded, as after opening it from the list.
    client.setQueryData(showOptions(1).queryKey, makeShow(1));
    client.setQueryData(showEpisodesOptions(1).queryKey, [makeEpisode(10)]);

    const result = await fetchAndCombine([1, 2]);

    expect(mockGetShow).toHaveBeenCalledTimes(1);
    expect(mockGetShowEpisodes).toHaveBeenCalledTimes(1);
    expect(result.shows.map(({ show }) => show.id)).toEqual([1, 2]);
  });

  it('passes the abort signal on, as the hooks for a single show always did', async () => {
    await fetchAll([4]);

    // The signal lets Query abort the request, and the rate limiter drop it
    // from its queue, when a screen leaves.
    const options = { signal: expect.any(AbortSignal) as unknown };
    expect(mockGetShow).toHaveBeenCalledWith(4, options);
    expect(mockGetShowEpisodes).toHaveBeenCalledWith(4, options);
  });

  it('counts a show whose fetches have not finished as loading', async () => {
    // The fetches wait at a gate. They must be let through before the test
    // ends: a fetch that `client.clear()` cancels leaves a garbage collection
    // timer behind, and that keeps Jest from exiting.
    let openGate: () => void = () => undefined;
    const gate = new Promise<void>((resolve) => {
      openGate = resolve;
    });
    mockGetShow.mockImplementation(async (id: number) => {
      await gate;
      return makeShow(id);
    });
    mockGetShowEpisodes.mockImplementation(async (id: number) => {
      await gate;
      return [makeEpisode(id * 10)];
    });

    const fetching = fetchAll([1, 2]);

    expect(combineFromCache([1, 2])).toEqual({
      shows: [],
      errors: [],
      total: 2,
    });

    openGate();
    await fetching;

    expect(combineFromCache([1, 2]).shows).toHaveLength(2);
  });

  it('keeps a show whose background refetch failed', async () => {
    await fetchAll([1]);
    mockGetShow.mockRejectedValue(new TvmazeError('network', 'offline'));

    await client.refetchQueries({ queryKey: showOptions(1).queryKey });

    // What the combination relies on, from Query itself: the query is in an
    // error state, and it still has the data from before.
    const state = client.getQueryState(showOptions(1).queryKey);
    expect(state?.status).toBe('error');
    expect(state?.data).toEqual(makeShow(1));
    expect(combineFromCache([1])).toEqual({
      shows: [{ show: makeShow(1), episodes: [makeEpisode(10)] }],
      errors: [],
      total: 1,
    });
  });
});
