import { SupabaseDataError, type SupabaseDataErrorKind } from './errors';
import { followShow, listFollowedShowIds, unfollowShow } from './followedShows';

// The client is replaced so the tests check only what we ask Supabase for and
// how we turn its answers into our own types. Each mock below is one link in
// the chain the real query builder offers; `mockOrder`, `mockInsert` and
// `mockEq` end the chain and give the response.
const mockGetSupabase = jest.fn();
const mockFrom = jest.fn();
const mockSelect = jest.fn();
const mockOrder = jest.fn();
const mockInsert = jest.fn();
const mockDelete = jest.fn();
const mockEq = jest.fn();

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
    insert: mockInsert,
    delete: mockDelete,
  });
  mockSelect.mockReturnValue({ order: mockOrder });
  mockDelete.mockReturnValue({ eq: mockEq });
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

describe('listFollowedShowIds', () => {
  it('asks for the show IDs, the most recently followed first', async () => {
    mockOrder.mockResolvedValue(ok([]));

    await listFollowedShowIds();

    expect(mockFrom).toHaveBeenCalledWith('followed_shows');
    expect(mockSelect).toHaveBeenCalledWith('tvmaze_show_id');
    expect(mockOrder).toHaveBeenCalledWith('created_at', { ascending: false });
  });

  it('returns the IDs in the order the database gave them', async () => {
    mockOrder.mockResolvedValue(
      ok([
        { tvmaze_show_id: 82 },
        { tvmaze_show_id: 1 },
        { tvmaze_show_id: 169 },
      ]),
    );

    await expect(listFollowedShowIds()).resolves.toEqual([82, 1, 169]);
  });

  it('returns an empty list when nothing is followed', async () => {
    mockOrder.mockResolvedValue(ok([]));

    await expect(listFollowedShowIds()).resolves.toEqual([]);
  });
});

describe('followShow', () => {
  it('sends only the show ID, never a user', async () => {
    mockInsert.mockResolvedValue(ok(null, 201));

    await followShow(603);

    expect(mockFrom).toHaveBeenCalledWith('followed_shows');
    // Equality is exact, so an extra field such as `user_id` would fail this.
    expect(mockInsert).toHaveBeenCalledWith({ tvmaze_show_id: 603 });
  });

  it('succeeds when the show is already followed', async () => {
    mockInsert.mockResolvedValue(
      failed(409, {
        code: '23505',
        message:
          'duplicate key value violates unique constraint "followed_shows_pkey"',
      }),
    );

    await expect(followShow(603)).resolves.toBeUndefined();
  });

  it('still fails on another constraint violation', async () => {
    // E.g. a foreign key violation: the user no longer exists.
    mockInsert.mockResolvedValue(
      failed(409, { code: '23503', message: 'violates foreign key' }),
    );

    const error = await errorFrom(followShow(603));

    expect(error.kind).toBe('unknown');
  });
});

describe('unfollowShow', () => {
  it('deletes by show ID, and leaves the choice of user to the database', async () => {
    mockEq.mockResolvedValue(ok(null, 204));

    await unfollowShow(603);

    expect(mockFrom).toHaveBeenCalledWith('followed_shows');
    expect(mockEq).toHaveBeenCalledWith('tvmaze_show_id', 603);
  });

  it('succeeds when no row was deleted', async () => {
    // Also what Row Level Security gives for another user's row: no error.
    mockEq.mockResolvedValue(ok(null, 204));

    await expect(unfollowShow(603)).resolves.toBeUndefined();
  });
});

// The same failures must give the same kinds from every function.
const operations: [string, () => Promise<unknown>, jest.Mock][] = [
  ['listFollowedShowIds', () => listFollowedShowIds(), mockOrder],
  ['followShow', () => followShow(603), mockInsert],
  ['unfollowShow', () => unfollowShow(603), mockEq],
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
        'a gateway error page that is not JSON',
        failed(502, { message: '<html>Bad gateway</html>' }),
        'unavailable',
      ],
      [
        'a database that cannot be reached',
        failed(503, { code: 'PGRST002', message: 'Could not connect' }),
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
          message: 'permission denied for table followed_shows',
        }),
        'not-signed-in',
      ],
      [
        'a refused request with the status 403',
        failed(403, {
          code: '42501',
          message: 'permission denied for table followed_shows',
        }),
        'not-signed-in',
      ],
      [
        'an expired token',
        failed(401, { code: 'PGRST301', message: 'JWT expired' }),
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

  it('logs the cause for the developer when the client cannot be created', async () => {
    mockGetSupabase.mockImplementation(() => {
      throw new Error('EXPO_PUBLIC_SUPABASE_URL is missing');
    });

    await errorFrom(call());

    expect(consoleError).toHaveBeenCalledWith(
      expect.stringContaining('EXPO_PUBLIC_SUPABASE_URL is missing'),
    );
  });
});
