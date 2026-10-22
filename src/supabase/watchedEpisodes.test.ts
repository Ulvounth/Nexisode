import { SupabaseDataError, type SupabaseDataErrorKind } from './errors';
import {
  listWatchedEpisodeIds,
  markEpisodesWatched,
  markEpisodeUnwatched,
} from './watchedEpisodes';

// The client is replaced so the tests check only what we ask Supabase for and
// how we turn its answers into our own types. Each mock below is one link in
// the chain the real query builder offers. `mockLimit`, `mockUpsert` and
// `mockDeleteEq` end a chain and give the response. The read goes
// select -> eq -> gt -> order -> limit; the delete goes delete -> eq.
const mockGetSupabase = jest.fn();
const mockFrom = jest.fn();
const mockSelect = jest.fn();
const mockEq = jest.fn();
const mockGt = jest.fn();
const mockOrder = jest.fn();
const mockLimit = jest.fn();
const mockUpsert = jest.fn();
const mockDelete = jest.fn();
const mockDeleteEq = jest.fn();

// The import above is evaluated before `mockGetSupabase` is set, so the mock
// looks it up on each call instead of capturing it here.
jest.mock('./client', () => ({
  getSupabase: () => mockGetSupabase() as unknown,
}));

// Failing to create the client is logged for the developer. The spy keeps that
// out of the test output, and lets a test check what was logged.
let consoleError: jest.SpyInstance;

beforeEach(() => {
  jest.resetAllMocks();
  mockGetSupabase.mockReturnValue({ from: mockFrom });
  mockFrom.mockReturnValue({
    select: mockSelect,
    upsert: mockUpsert,
    delete: mockDelete,
  });
  mockSelect.mockReturnValue({ eq: mockEq });
  mockEq.mockReturnValue({ gt: mockGt });
  mockGt.mockReturnValue({ order: mockOrder });
  mockOrder.mockReturnValue({ limit: mockLimit });
  mockDelete.mockReturnValue({ eq: mockDeleteEq });
  consoleError = jest.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  consoleError.mockRestore();
});

function ok<T>(data: T, status = 200) {
  return { success: true, data, error: null, count: null, status };
}

function failed(status: number, error: { message: string; code?: string }) {
  return { success: false, data: null, error, count: null, status };
}

/** `count` rows with the episode IDs `from`, `from + 1`, and so on. */
function rows(from: number, count: number) {
  return Array.from({ length: count }, (_, i) => ({
    tvmaze_episode_id: from + i,
  }));
}

function idsFrom(first: number, count: number): number[] {
  return Array.from({ length: count }, (_, i) => first + i);
}

async function errorFrom(call: Promise<unknown>): Promise<SupabaseDataError> {
  try {
    await call;
  } catch (error) {
    if (error instanceof SupabaseDataError) {
      return error;
    }
    throw error;
  }
  throw new Error('Expected a SupabaseDataError, but nothing was thrown');
}

describe('listWatchedEpisodeIds', () => {
  it("asks for one show's episode IDs, from the start, in ascending order", async () => {
    mockLimit.mockResolvedValue(ok([]));

    await listWatchedEpisodeIds(603);

    expect(mockFrom).toHaveBeenCalledWith('watched_episodes');
    expect(mockSelect).toHaveBeenCalledWith('tvmaze_episode_id');
    expect(mockEq).toHaveBeenCalledWith('tvmaze_show_id', 603);
    expect(mockGt).toHaveBeenCalledWith('tvmaze_episode_id', 0);
    expect(mockOrder).toHaveBeenCalledWith('tvmaze_episode_id', {
      ascending: true,
    });
    expect(mockLimit).toHaveBeenCalledWith(1000);
  });

  it('returns the IDs in the order the database gave them', async () => {
    mockLimit.mockResolvedValue(
      ok([
        { tvmaze_episode_id: 4 },
        { tvmaze_episode_id: 9 },
        { tvmaze_episode_id: 77 },
      ]),
    );

    await expect(listWatchedEpisodeIds(603)).resolves.toEqual([4, 9, 77]);
  });

  it('returns an empty list, from one request, when nothing is marked', async () => {
    mockLimit.mockResolvedValue(ok([]));

    await expect(listWatchedEpisodeIds(603)).resolves.toEqual([]);
    expect(mockLimit).toHaveBeenCalledTimes(1);
  });

  it('stops at a page that is not full, without asking again', async () => {
    mockLimit.mockResolvedValue(ok(rows(1, 999)));

    await expect(listWatchedEpisodeIds(603)).resolves.toEqual(idsFrom(1, 999));
    expect(mockLimit).toHaveBeenCalledTimes(1);
  });

  it('asks for the IDs after the last one seen when a page is full', async () => {
    mockLimit
      .mockResolvedValueOnce(ok(rows(1, 1000)))
      .mockResolvedValueOnce(ok(rows(1001, 3)));

    await expect(listWatchedEpisodeIds(603)).resolves.toEqual(idsFrom(1, 1003));

    expect(mockLimit).toHaveBeenCalledTimes(2);
    // The second request starts after the last ID of the first page, so the
    // pages cannot skip or repeat a row.
    expect(mockGt).toHaveBeenNthCalledWith(1, 'tvmaze_episode_id', 0);
    expect(mockGt).toHaveBeenNthCalledWith(2, 'tvmaze_episode_id', 1000);
  });

  it('asks once more when the last page was exactly full, and stops at the empty page', async () => {
    mockLimit
      .mockResolvedValueOnce(ok(rows(1, 1000)))
      .mockResolvedValueOnce(ok(rows(1001, 1000)))
      .mockResolvedValueOnce(ok([]));

    await expect(listWatchedEpisodeIds(603)).resolves.toEqual(idsFrom(1, 2000));

    expect(mockLimit).toHaveBeenCalledTimes(3);
    expect(mockGt).toHaveBeenNthCalledWith(3, 'tvmaze_episode_id', 2000);
  });

  it('rejects when a later page fails, rather than returning the first pages', async () => {
    mockLimit
      .mockResolvedValueOnce(ok(rows(1, 1000)))
      .mockResolvedValueOnce(failed(503, { message: 'Could not connect' }));

    const error = await errorFrom(listWatchedEpisodeIds(603));

    expect(error.kind).toBe('unavailable');
  });
});

describe('markEpisodesWatched', () => {
  it('sends the episode and show IDs, never a user, and skips what is already marked', async () => {
    mockUpsert.mockResolvedValue(ok(null, 201));

    await markEpisodesWatched(603, [101, 102, 103]);

    expect(mockFrom).toHaveBeenCalledWith('watched_episodes');
    // Equality is exact, so an extra field such as `user_id` would fail this.
    expect(mockUpsert).toHaveBeenCalledWith(
      [
        { tvmaze_episode_id: 101, tvmaze_show_id: 603 },
        { tvmaze_episode_id: 102, tvmaze_show_id: 603 },
        { tvmaze_episode_id: 103, tvmaze_show_id: 603 },
      ],
      // Both columns of the primary key, though `user_id` is not sent. The
      // database accepts exactly this form (checked 2026-10-21, see
      // ARCHITECTURE.md).
      { onConflict: 'user_id,tvmaze_episode_id', ignoreDuplicates: true },
    );
  });

  it('sends all the episodes in one request', async () => {
    mockUpsert.mockResolvedValue(ok(null, 201));

    await markEpisodesWatched(603, idsFrom(1, 2500));

    expect(mockUpsert).toHaveBeenCalledTimes(1);
  });

  it('sends nothing for an empty list', async () => {
    await expect(markEpisodesWatched(603, [])).resolves.toBeUndefined();

    expect(mockGetSupabase).not.toHaveBeenCalled();
    expect(mockFrom).not.toHaveBeenCalled();
  });
});

describe('markEpisodeUnwatched', () => {
  it('deletes by episode ID, and leaves the choice of user to the database', async () => {
    mockDeleteEq.mockResolvedValue(ok(null, 204));

    await markEpisodeUnwatched(5001);

    expect(mockFrom).toHaveBeenCalledWith('watched_episodes');
    expect(mockDeleteEq).toHaveBeenCalledWith('tvmaze_episode_id', 5001);
  });

  it('succeeds when no row was deleted', async () => {
    // Also what Row Level Security gives for another user's row: no error.
    mockDeleteEq.mockResolvedValue(ok(null, 204));

    await expect(markEpisodeUnwatched(5001)).resolves.toBeUndefined();
  });
});

// The same failures must give the same kinds from every function. The whole
// mapping is tested in `followedShows.test.ts`; this is the part that shows
// each function here goes through it.
const operations: [string, () => Promise<unknown>, jest.Mock][] = [
  ['listWatchedEpisodeIds', () => listWatchedEpisodeIds(603), mockLimit],
  ['markEpisodesWatched', () => markEpisodesWatched(603, [101]), mockUpsert],
  ['markEpisodeUnwatched', () => markEpisodeUnwatched(5001), mockDeleteEq],
];

describe.each(operations)('%s failures', (_name, call, lastLink) => {
  const failures: [string, ReturnType<typeof failed>, SupabaseDataErrorKind][] =
    [
      [
        'no connection',
        failed(0, { code: '', message: 'TypeError: Network request failed' }),
        'unavailable',
      ],
      [
        'the rate limit',
        failed(429, { message: 'Too many requests' }),
        'rate-limited',
      ],
      [
        'no grant for anon (signed out)',
        failed(401, {
          code: '42501',
          message: 'permission denied for table watched_episodes',
        }),
        'not-signed-in',
      ],
      [
        'another error from the database',
        failed(400, { code: '22P02', message: 'invalid input syntax' }),
        'unknown',
      ],
    ];

  it.each(failures)(
    'rejects with the right kind for %s',
    async (_case, response, kind) => {
      lastLink.mockResolvedValue(response);

      const error = await errorFrom(call());

      expect(error.kind).toBe(kind);
      expect(error.message).toBe(response.error.message);
    },
  );

  it('rejects with an unknown error when Supabase throws instead of returning an error', async () => {
    // E.g. the secure storage fails to read the session.
    lastLink.mockRejectedValue(new Error('storage failed'));

    const error = await errorFrom(call());

    expect(error.kind).toBe('unknown');
    expect(error.message).toBe('storage failed');
  });

  it('rejects with a config error, and sends nothing, when the client cannot be created', async () => {
    mockGetSupabase.mockImplementation(() => {
      throw new Error('EXPO_PUBLIC_SUPABASE_URL is missing');
    });

    const error = await errorFrom(call());

    expect(error.kind).toBe('config');
    expect(error.message).toContain('EXPO_PUBLIC_SUPABASE_URL');
    expect(mockFrom).not.toHaveBeenCalled();
  });
});
