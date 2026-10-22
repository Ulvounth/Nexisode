import { MutationObserver, type QueryClient } from '@tanstack/react-query';

import { createQueryClient } from './queryClient';
import { setWatchedOptions, type WatchedChange } from './useSetWatched';
import { watchedEpisodesKey } from './useWatchedEpisodeIds';

// The data layer is replaced so the tests check only what the mutation asks
// for and what it does with the cached list. The mutation runs through a
// MutationObserver, the same class `useMutation` uses, so no renderer is needed.
const mockMarkEpisodesWatched = jest.fn();
const mockMarkEpisodeUnwatched = jest.fn();

// The import above is evaluated before the mocks are set, so each one is looked
// up on every call instead of being captured here.
jest.mock('@/supabase', () => ({
  markEpisodesWatched: (...args: unknown[]) =>
    mockMarkEpisodesWatched(...args) as unknown,
  markEpisodeUnwatched: (...args: unknown[]) =>
    mockMarkEpisodeUnwatched(...args) as unknown,
  listWatchedEpisodeIds: jest.fn(),
}));

const KEY = watchedEpisodesKey('user-1', 10);

let client: QueryClient;

beforeEach(() => {
  jest.resetAllMocks();
  mockMarkEpisodesWatched.mockResolvedValue(undefined);
  mockMarkEpisodeUnwatched.mockResolvedValue(undefined);
  client = createQueryClient();
});

afterEach(() => {
  client.clear();
});

function run(change: WatchedChange, userId = 'user-1') {
  return new MutationObserver(client, setWatchedOptions(client, userId)).mutate(
    change,
  );
}

function mark(episodeIds: number[], showId = 10): WatchedChange {
  return { kind: 'mark', showId, episodeIds };
}

function unmark(episodeId: number, showId = 10): WatchedChange {
  return { kind: 'unmark', showId, episodeId };
}

describe('setWatchedOptions', () => {
  it('marks the episodes in one request and adds them to the cached list', async () => {
    client.setQueryData(KEY, [1, 5]);

    await run(mark([4, 3]));

    expect(mockMarkEpisodesWatched).toHaveBeenCalledTimes(1);
    expect(mockMarkEpisodesWatched).toHaveBeenCalledWith(10, [4, 3]);
    expect(mockMarkEpisodeUnwatched).not.toHaveBeenCalled();
    expect(client.getQueryData(KEY)).toEqual([1, 3, 4, 5]);
  });

  it('unmarks the episode and takes it out of the cached list', async () => {
    client.setQueryData(KEY, [1, 3, 5]);

    await run(unmark(3));

    expect(mockMarkEpisodeUnwatched).toHaveBeenCalledWith(3);
    expect(mockMarkEpisodesWatched).not.toHaveBeenCalled();
    expect(client.getQueryData(KEY)).toEqual([1, 5]);
  });

  it('does not repeat an episode that was already in the cached list', async () => {
    client.setQueryData(KEY, [1, 3, 5]);

    await run(mark([1, 2, 3]));

    expect(client.getQueryData(KEY)).toEqual([1, 2, 3, 5]);
  });

  it('rejects and leaves the cached list alone when marking fails', async () => {
    mockMarkEpisodesWatched.mockRejectedValue(new Error('offline'));
    client.setQueryData(KEY, [1, 5]);

    await expect(run(mark([3]))).rejects.toThrow('offline');

    expect(client.getQueryData(KEY)).toEqual([1, 5]);
  });

  it('rejects and leaves the cached list alone when unmarking fails', async () => {
    mockMarkEpisodeUnwatched.mockRejectedValue(new Error('offline'));
    client.setQueryData(KEY, [1, 5]);

    await expect(run(unmark(5))).rejects.toThrow('offline');

    expect(client.getQueryData(KEY)).toEqual([1, 5]);
  });

  it('changes only the list of the show that was changed', async () => {
    client.setQueryData(KEY, [1, 5]);
    client.setQueryData(watchedEpisodesKey('user-1', 20), [2]);

    await run(mark([3]));

    expect(client.getQueryData(watchedEpisodesKey('user-1', 20))).toEqual([2]);
  });

  it('changes only the list of the user who made the change', async () => {
    client.setQueryData(KEY, [1, 5]);
    client.setQueryData(watchedEpisodesKey('user-2', 10), [2]);

    await run(mark([3]));

    expect(client.getQueryData(watchedEpisodesKey('user-2', 10))).toEqual([2]);
  });

  it('leaves the cached list as it was when no episodes are marked', async () => {
    client.setQueryData(KEY, [1, 5]);

    await run(mark([]));

    expect(client.getQueryData(KEY)).toEqual([1, 5]);
  });

  it('asks the database for the list when none is cached', async () => {
    const invalidate = jest.spyOn(client, 'invalidateQueries');

    await run(mark([3]));

    expect(invalidate).toHaveBeenCalledWith({ queryKey: KEY });
    // No list was invented from the one change.
    expect(client.getQueryData(KEY)).toBeUndefined();
  });

  it('does not wait for the list to be fetched again when none is cached', async () => {
    // A fetch that never ends: if the mutation waited for it, this would hang.
    jest
      .spyOn(client, 'invalidateQueries')
      .mockReturnValue(new Promise<void>(() => undefined));

    await expect(run(unmark(3))).resolves.toBeUndefined();
  });

  it('is not undone by a fetch of the list that started before the change', async () => {
    client.setQueryData(KEY, [1, 5]);
    let finishFetch: (ids: number[]) => void = () => undefined;
    const fetching = client
      .fetchQuery({
        queryKey: KEY,
        staleTime: 0,
        queryFn: () =>
          new Promise<number[]>((resolve) => {
            finishFetch = resolve;
          }),
      })
      .catch(() => undefined);

    await run(mark([3]));
    // The database answers with the list as it was before the change.
    finishFetch([1, 5]);
    await fetching;

    expect(client.getQueryData(KEY)).toEqual([1, 3, 5]);
  });
});
