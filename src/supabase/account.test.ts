import { deleteAccount } from './account';
import { SupabaseAuthError, SupabaseDataError } from './errors';

// The client and the sign-out are replaced so the tests check what we ask
// Supabase for, in which order, and how we turn its answers into our own types.
// The whole mapping from status and code to a kind is tested in
// `followedShows.test.ts`; here is the part that shows deleting goes through it.
const mockGetSupabase = jest.fn();
const mockRpc = jest.fn();
const mockSignOut = jest.fn();

// The import above is evaluated before the mocks are set, so they are looked up
// on each call instead of captured here.
jest.mock('./client', () => ({
  getSupabase: () => mockGetSupabase() as unknown,
}));
jest.mock('./auth', () => ({
  signOut: () => mockSignOut() as unknown,
}));

let consoleError: jest.SpyInstance;

beforeEach(() => {
  jest.resetAllMocks();
  mockGetSupabase.mockReturnValue({ rpc: mockRpc });
  mockSignOut.mockResolvedValue(undefined);
  consoleError = jest.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  consoleError.mockRestore();
});

function ok() {
  return { success: true, data: null, error: null, count: null, status: 204 };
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

describe('deleteAccount', () => {
  it('calls the database function with no argument, so there is no way to name another user', async () => {
    mockRpc.mockResolvedValue(ok());

    await deleteAccount();

    expect(mockRpc).toHaveBeenCalledTimes(1);
    expect(mockRpc).toHaveBeenCalledWith('delete_own_account');
  });

  it('signs out of this device after the account is deleted, not before', async () => {
    mockRpc.mockImplementation(() => {
      expect(mockSignOut).not.toHaveBeenCalled();
      return Promise.resolve(ok());
    });

    await deleteAccount();

    expect(mockSignOut).toHaveBeenCalledTimes(1);
  });

  it('succeeds when the sign-out fails, since the account is gone either way', async () => {
    mockRpc.mockResolvedValue(ok());
    mockSignOut.mockRejectedValue(new SupabaseAuthError('unknown', 'storage'));

    await expect(deleteAccount()).resolves.toBeUndefined();
  });

  it('rejects, and stays signed in, when the database refuses', async () => {
    mockRpc.mockResolvedValue(
      failed(401, { code: '42501', message: 'permission denied' }),
    );

    const error = await errorFrom(deleteAccount());

    expect(error.kind).toBe('not-signed-in');
    expect(error.message).toBe('permission denied');
    expect(mockSignOut).not.toHaveBeenCalled();
  });

  it('rejects, and stays signed in, when there is no connection', async () => {
    mockRpc.mockResolvedValue(
      failed(0, { code: '', message: 'TypeError: Network request failed' }),
    );

    const error = await errorFrom(deleteAccount());

    expect(error.kind).toBe('unavailable');
    expect(mockSignOut).not.toHaveBeenCalled();
  });

  it('rejects with an unknown error when Supabase throws instead of returning an error', async () => {
    // E.g. the secure storage fails to read the session.
    mockRpc.mockRejectedValue(new Error('storage failed'));

    const error = await errorFrom(deleteAccount());

    expect(error.kind).toBe('unknown');
    expect(error.message).toBe('storage failed');
    expect(mockSignOut).not.toHaveBeenCalled();
  });

  it('rejects with a config error, and sends nothing, when the client cannot be created', async () => {
    mockGetSupabase.mockImplementation(() => {
      throw new Error('EXPO_PUBLIC_SUPABASE_URL is missing');
    });

    const error = await errorFrom(deleteAccount());

    expect(error.kind).toBe('config');
    expect(mockRpc).not.toHaveBeenCalled();
    expect(mockSignOut).not.toHaveBeenCalled();
  });
});
