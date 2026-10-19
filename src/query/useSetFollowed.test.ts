import { MutationObserver, type QueryClient } from '@tanstack/react-query';

import { createQueryClient } from './queryClient';
import { followedShowsKey } from './useFollowedShowIds';
import { type FollowChange, setFollowedOptions } from './useSetFollowed';

// The data layer is replaced so the tests check only what the mutation asks
// for and what it does with the cached list. The mutation runs through a
// MutationObserver, the same class `useMutation` uses, so no renderer is needed.
const mockFollowShow = jest.fn();
const mockUnfollowShow = jest.fn();

// The import above is evaluated before the mocks are set, so each one is looked
// up on every call instead of being captured here.
jest.mock('@/supabase', () => ({
  followShow: (...args: unknown[]) => mockFollowShow(...args) as unknown,
  unfollowShow: (...args: unknown[]) => mockUnfollowShow(...args) as unknown,
  listFollowedShowIds: jest.fn(),
}));

const KEY = followedShowsKey('user-1');

let client: QueryClient;

beforeEach(() => {
  jest.resetAllMocks();
  mockFollowShow.mockResolvedValue(undefined);
  mockUnfollowShow.mockResolvedValue(undefined);
  client = createQueryClient();
});

afterEach(() => {
  client.clear();
});

function run(change: FollowChange, userId = 'user-1') {
  return new MutationObserver(
    client,
    setFollowedOptions(client, userId),
  ).mutate(change);
}

describe('setFollowedOptions', () => {
  it('follows the show and puts it first in the cached list', async () => {
    client.setQueryData(KEY, [5, 7]);

    await run({ showId: 9, followed: true });

    expect(mockFollowShow).toHaveBeenCalledWith(9);
    expect(mockUnfollowShow).not.toHaveBeenCalled();
    expect(client.getQueryData(KEY)).toEqual([9, 5, 7]);
  });

  it('unfollows the show and takes it out of the cached list', async () => {
    client.setQueryData(KEY, [5, 9, 7]);

    await run({ showId: 9, followed: false });

    expect(mockUnfollowShow).toHaveBeenCalledWith(9);
    expect(mockFollowShow).not.toHaveBeenCalled();
    expect(client.getQueryData(KEY)).toEqual([5, 7]);
  });

  it('rejects and leaves the cached list alone when the request fails', async () => {
    mockFollowShow.mockRejectedValue(new Error('offline'));
    client.setQueryData(KEY, [5, 7]);

    await expect(run({ showId: 9, followed: true })).rejects.toThrow('offline');

    expect(client.getQueryData(KEY)).toEqual([5, 7]);
  });

  it('changes only the list of the user who made the change', async () => {
    client.setQueryData(KEY, [5, 7]);
    client.setQueryData(followedShowsKey('user-2'), [1]);

    await run({ showId: 9, followed: true });

    expect(client.getQueryData(followedShowsKey('user-2'))).toEqual([1]);
  });

  it('asks the database for the list when none is cached', async () => {
    const invalidate = jest.spyOn(client, 'invalidateQueries');

    await run({ showId: 9, followed: true });

    expect(invalidate).toHaveBeenCalledWith({ queryKey: KEY });
    // No list was invented from the one change.
    expect(client.getQueryData(KEY)).toBeUndefined();
  });

  it('does not wait for the list to be fetched again when none is cached', async () => {
    // A fetch that never ends: if the mutation waited for it, this would hang.
    jest
      .spyOn(client, 'invalidateQueries')
      .mockReturnValue(new Promise<void>(() => undefined));

    await expect(run({ showId: 9, followed: true })).resolves.toBeUndefined();
  });

  it('is not undone by a fetch of the list that started before the change', async () => {
    client.setQueryData(KEY, [5, 7]);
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

    await run({ showId: 9, followed: true });
    // The database answers with the list as it was before the change.
    finishFetch([5, 7]);
    await fetching;

    expect(client.getQueryData(KEY)).toEqual([9, 5, 7]);
  });
});
