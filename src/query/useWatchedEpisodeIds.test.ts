import { createQueryClient } from './queryClient';
import {
  watchedEpisodesKey,
  watchedEpisodesOptions,
} from './useWatchedEpisodeIds';

// The data layer is replaced; importing the hook would otherwise load the
// Supabase client module.
const mockListWatchedEpisodeIds = jest.fn();

jest.mock('@/supabase', () => ({
  listWatchedEpisodeIds: (...args: unknown[]) =>
    mockListWatchedEpisodeIds(...args) as unknown,
}));

beforeEach(() => {
  jest.resetAllMocks();
});

describe('watchedEpisodesKey', () => {
  it('holds the user ID, so one user never reads the cached list of another', () => {
    expect(watchedEpisodesKey('user-1', 10)).toContain('user-1');
    expect(watchedEpisodesKey('user-1', 10)).not.toEqual(
      watchedEpisodesKey('user-2', 10),
    );
  });

  it('holds the show ID, so the lists of two shows are kept apart', () => {
    expect(watchedEpisodesKey('user-1', 10)).toContain(10);
    expect(watchedEpisodesKey('user-1', 10)).not.toEqual(
      watchedEpisodesKey('user-1', 20),
    );
  });
});

describe('watchedEpisodesOptions', () => {
  it('reads the watched episodes of that show only, into the cache under its key', async () => {
    mockListWatchedEpisodeIds.mockResolvedValue([1, 5]);
    const client = createQueryClient();

    const ids = await client.fetchQuery(watchedEpisodesOptions('user-1', 10));

    expect(mockListWatchedEpisodeIds).toHaveBeenCalledWith(10);
    expect(ids).toEqual([1, 5]);
    expect(client.getQueryData(watchedEpisodesKey('user-1', 10))).toEqual([
      1, 5,
    ]);
    client.clear();
  });
});
