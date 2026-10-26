import { type QueryClient, QueryObserver } from '@tanstack/react-query';

import { makeEpisode, makeShow } from '@/domain/fixtures';
import { TvmazeError } from '@/tvmaze/errors';

import { createQueryClient } from './queryClient';
import {
  refreshFollowedEpisodes,
  retryFollowedEpisodes,
} from './useRefreshFollowedEpisodes';
import { showOptions } from './useShow';
import { showEpisodesOptions } from './useShowEpisodes';

// As in `useFollowedEpisodes.test.ts`: TVmaze is replaced, so the tests check
// which requests are sent. Fake timers move the clock, which is what makes data
// old and lets the tests wait for Query's timers.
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

const MINUTE_MS = 60 * 1000;

describe('refreshFollowedEpisodes', () => {
  let client: QueryClient;
  let stopWatching: () => void;

  beforeEach(() => {
    jest.useFakeTimers();
    jest.resetAllMocks();
    mockGetShow.mockImplementation((id: number) =>
      Promise.resolve(makeShow(id)),
    );
    mockGetShowEpisodes.mockImplementation((id: number) =>
      Promise.resolve([makeEpisode(id * 10)]),
    );
    client = createQueryClient();
    stopWatching = () => undefined;
  });

  afterEach(() => {
    stopWatching();
    client.clear();
    jest.useRealTimers();
  });

  // Watches the shows with observers, as the overview does. Staleness is
  // measured through them, and they fetch what is not there yet.
  async function watch(showIds: number[]) {
    const stops = showIds.flatMap((id) => [
      new QueryObserver(client, showOptions(id)).subscribe(() => undefined),
      new QueryObserver(client, showEpisodesOptions(id)).subscribe(
        () => undefined,
      ),
    ]);
    stopWatching = () => stops.forEach((stop) => stop());
    await jest.advanceTimersByTimeAsync(0);
  }

  it('fetches a show that failed again, and leaves the loaded ones', async () => {
    mockGetShowEpisodes.mockImplementation((id: number) =>
      id === 2
        ? Promise.reject(new TvmazeError('server', 'down', 500))
        : Promise.resolve([makeEpisode(id * 10)]),
    );
    await watch([1, 2]);
    expect(client.getQueryState(showEpisodesOptions(2).queryKey)?.status).toBe(
      'error',
    );

    mockGetShowEpisodes.mockImplementation((id: number) =>
      Promise.resolve([makeEpisode(id * 10)]),
    );
    await refreshFollowedEpisodes(client, [1, 2]);

    // One request for each at the start, and one more for the episodes of show 2.
    expect(mockGetShow).toHaveBeenCalledTimes(2);
    expect(mockGetShowEpisodes).toHaveBeenCalledTimes(3);
    expect(mockGetShowEpisodes).toHaveBeenLastCalledWith(2, expect.anything());
    expect(client.getQueryState(showEpisodesOptions(2).queryKey)?.status).toBe(
      'success',
    );
  });

  it('does not ask again for data that is under an hour old', async () => {
    await watch([1]);
    await jest.advanceTimersByTimeAsync(59 * MINUTE_MS);

    await refreshFollowedEpisodes(client, [1]);

    expect(mockGetShow).toHaveBeenCalledTimes(1);
    expect(mockGetShowEpisodes).toHaveBeenCalledTimes(1);
  });

  it('asks again for data that is over an hour old', async () => {
    await watch([1]);
    await jest.advanceTimersByTimeAsync(61 * MINUTE_MS);

    await refreshFollowedEpisodes(client, [1]);

    expect(mockGetShow).toHaveBeenCalledTimes(2);
    expect(mockGetShowEpisodes).toHaveBeenCalledTimes(2);
  });

  it('does not touch the shows it was not asked about', async () => {
    await watch([1, 2]);
    await jest.advanceTimersByTimeAsync(61 * MINUTE_MS);

    await refreshFollowedEpisodes(client, [2]);

    expect(mockGetShow).toHaveBeenCalledTimes(3);
    expect(mockGetShow).toHaveBeenLastCalledWith(2, expect.anything());
  });

  it('does not start a fetch over that is already running', async () => {
    await watch([1]);
    await jest.advanceTimersByTimeAsync(61 * MINUTE_MS);
    // The refetch waits at a gate, so a second refresh finds it still running.
    // The gate is opened before the test ends: a fetch that `client.clear()`
    // cancels leaves a garbage collection timer behind.
    let openGate: () => void = () => undefined;
    const gate = new Promise<void>((resolve) => {
      openGate = resolve;
    });
    mockGetShow.mockImplementation(async (id: number) => {
      await gate;
      return makeShow(id);
    });

    const first = refreshFollowedEpisodes(client, [1]);
    await jest.advanceTimersByTimeAsync(0);
    const second = refreshFollowedEpisodes(client, [1]);
    await jest.advanceTimersByTimeAsync(0);

    // Once at the start and once for the refresh. Cancelling the first fetch to
    // start another would make it three.
    expect(mockGetShow).toHaveBeenCalledTimes(2);

    openGate();
    await Promise.all([first, second]);
  });

  it('does not reject when a show fails again, and leaves the error to the hook', async () => {
    mockGetShow.mockRejectedValue(new TvmazeError('network', 'offline'));
    await watch([1]);

    // The show has no data, so `useFollowedEpisodes` reports it. Nothing is
    // returned here, or the overview would say it twice.
    await expect(refreshFollowedEpisodes(client, [1])).resolves.toEqual([]);

    expect(client.getQueryState(showOptions(1).queryKey)?.status).toBe('error');
  });

  it('returns the error when a show that had data fails to refresh', async () => {
    // `useFollowedEpisodes` keeps the old data and reports no error for such a
    // show (data before error), so without this a refresh that failed would look
    // as if it had worked.
    await watch([1]);
    await jest.advanceTimersByTimeAsync(61 * MINUTE_MS);
    const error = new TvmazeError('network', 'offline');
    mockGetShow.mockRejectedValue(error);

    await expect(refreshFollowedEpisodes(client, [1])).resolves.toEqual([
      error,
    ]);

    const state = client.getQueryState(showOptions(1).queryKey);
    expect(state?.status).toBe('error');
    expect(state?.data).toEqual(makeShow(1));
  });

  it('does nothing for no shows', async () => {
    await expect(refreshFollowedEpisodes(client, [])).resolves.toEqual([]);
    expect(mockGetShow).not.toHaveBeenCalled();
  });

  it('asks for the queries of all the shows in one go', async () => {
    await watch([1, 2, 3]);
    await jest.advanceTimersByTimeAsync(61 * MINUTE_MS);

    await refreshFollowedEpisodes(client, [1, 3]);

    expect(mockGetShow).toHaveBeenCalledTimes(5);
    expect(mockGetShowEpisodes).toHaveBeenCalledTimes(5);
    expect(mockGetShow).not.toHaveBeenLastCalledWith(2, expect.anything());
  });
});

describe('retryFollowedEpisodes', () => {
  let client: QueryClient;
  let stopWatching: () => void;

  beforeEach(() => {
    jest.useFakeTimers();
    jest.resetAllMocks();
    mockGetShow.mockImplementation((id: number) =>
      Promise.resolve(makeShow(id)),
    );
    mockGetShowEpisodes.mockImplementation((id: number) =>
      Promise.resolve([makeEpisode(id * 10)]),
    );
    client = createQueryClient();
    stopWatching = () => undefined;
  });

  afterEach(() => {
    stopWatching();
    client.clear();
    jest.useRealTimers();
  });

  async function watch(showIds: number[]) {
    const stops = showIds.flatMap((id) => [
      new QueryObserver(client, showOptions(id)).subscribe(() => undefined),
      new QueryObserver(client, showEpisodesOptions(id)).subscribe(
        () => undefined,
      ),
    ]);
    stopWatching = () => stops.forEach((stop) => stop());
    await jest.advanceTimersByTimeAsync(0);
  }

  it('fetches again only what failed, not what is merely old', async () => {
    mockGetShowEpisodes.mockImplementation((id: number) =>
      id === 2
        ? Promise.reject(new TvmazeError('server', 'down', 500))
        : Promise.resolve([makeEpisode(id * 10)]),
    );
    await watch([1, 2]);
    // Everything is over an hour old now, the failed episodes of show 2 too.
    await jest.advanceTimersByTimeAsync(61 * MINUTE_MS);
    mockGetShowEpisodes.mockImplementation((id: number) =>
      Promise.resolve([makeEpisode(id * 10)]),
    );

    await expect(retryFollowedEpisodes(client, [1, 2])).resolves.toEqual([]);

    // Neither show was fetched again, and the episodes of show 1 were not
    // either: one at the start for each, and one more for the failed episodes.
    expect(mockGetShow).toHaveBeenCalledTimes(2);
    expect(mockGetShowEpisodes).toHaveBeenCalledTimes(3);
    expect(mockGetShowEpisodes).toHaveBeenLastCalledWith(2, expect.anything());
    expect(client.getQueryState(showEpisodesOptions(2).queryKey)?.status).toBe(
      'success',
    );
  });

  it('also fetches again a show that had data and failed to refresh', async () => {
    await watch([1]);
    await jest.advanceTimersByTimeAsync(61 * MINUTE_MS);
    mockGetShow.mockRejectedValueOnce(new TvmazeError('network', 'offline'));
    await refreshFollowedEpisodes(client, [1]);
    expect(client.getQueryState(showOptions(1).queryKey)?.status).toBe('error');

    await expect(retryFollowedEpisodes(client, [1])).resolves.toEqual([]);

    expect(client.getQueryState(showOptions(1).queryKey)?.status).toBe(
      'success',
    );
  });

  it('does nothing when nothing failed', async () => {
    await watch([1]);
    await jest.advanceTimersByTimeAsync(61 * MINUTE_MS);

    await expect(retryFollowedEpisodes(client, [1])).resolves.toEqual([]);

    expect(mockGetShow).toHaveBeenCalledTimes(1);
    expect(mockGetShowEpisodes).toHaveBeenCalledTimes(1);
  });
});
