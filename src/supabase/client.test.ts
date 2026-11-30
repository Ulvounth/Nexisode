// The collaborators are replaced so the test checks only when and how the
// client is created. The factories return the same objects every time, so
// they survive `jest.resetModules()`.
const mockAppState = { currentState: 'active', addEventListener: jest.fn() };
const mockAuth = { startAutoRefresh: jest.fn(), stopAutoRefresh: jest.fn() };
const mockCreateClient = jest.fn();
const mockReadConfig = jest.fn();
const mockStorage = { name: 'secure session storage' };

jest.mock('react-native', () => ({ AppState: mockAppState }));
jest.mock('@supabase/supabase-js', () => ({ createClient: mockCreateClient }));
jest.mock('./config', () => ({ readSupabaseConfig: mockReadConfig }));
jest.mock('./secureStorage', () => ({ secureSessionStorage: mockStorage }));

const CONFIG = {
  url: 'https://abcdefgh.supabase.co',
  publishableKey: 'sb_publishable_example',
};

// `getSupabase` remembers the client in module state, so every test loads a
// fresh copy of the module.
function loadClientModule() {
  jest.resetModules();
  return jest.requireActual<typeof import('./client')>('./client');
}

function loadGetSupabase() {
  return loadClientModule().getSupabase;
}

beforeEach(() => {
  jest.clearAllMocks();
  mockAppState.currentState = 'active';
  mockReadConfig.mockReset().mockReturnValue(CONFIG);
  mockCreateClient.mockReset().mockImplementation(() => ({ auth: mockAuth }));
});

describe('getSupabase', () => {
  it('does nothing when the module is imported', () => {
    loadGetSupabase();

    expect(mockReadConfig).not.toHaveBeenCalled();
    expect(mockCreateClient).not.toHaveBeenCalled();
    expect(mockAppState.addEventListener).not.toHaveBeenCalled();
  });

  it('creates the client once and reuses it', () => {
    const getSupabase = loadGetSupabase();

    const first = getSupabase();
    const second = getSupabase();

    expect(second).toBe(first);
    expect(mockCreateClient).toHaveBeenCalledTimes(1);
    expect(mockAppState.addEventListener).toHaveBeenCalledTimes(1);
  });

  it('gives Supabase the validated config and the secure session storage', () => {
    const getSupabase = loadGetSupabase();

    getSupabase();

    expect(mockCreateClient).toHaveBeenCalledWith(
      CONFIG.url,
      CONFIG.publishableKey,
      {
        auth: {
          storage: mockStorage,
          autoRefreshToken: true,
          persistSession: true,
          detectSessionInUrl: false,
        },
      },
    );
  });

  it('throws the config error on use, creates nothing, and checks again on the next call', () => {
    const getSupabase = loadGetSupabase();
    mockReadConfig.mockImplementationOnce(() => {
      throw new Error('EXPO_PUBLIC_SUPABASE_URL is missing');
    });

    expect(() => getSupabase()).toThrow('EXPO_PUBLIC_SUPABASE_URL is missing');
    expect(mockCreateClient).not.toHaveBeenCalled();
    expect(mockAppState.addEventListener).not.toHaveBeenCalled();

    expect(() => getSupabase()).not.toThrow();
    expect(mockCreateClient).toHaveBeenCalledTimes(1);
  });

  it('refreshes the token only while the app is in the foreground', () => {
    const getSupabase = loadGetSupabase();
    getSupabase();

    const listener: unknown = mockAppState.addEventListener.mock.calls[0]?.[1];
    if (typeof listener !== 'function') {
      throw new Error('No AppState listener was added');
    }

    listener('background');
    expect(mockAuth.stopAutoRefresh).toHaveBeenCalledTimes(1);
    expect(mockAuth.startAutoRefresh).not.toHaveBeenCalled();

    listener('active');
    expect(mockAuth.startAutoRefresh).toHaveBeenCalledTimes(1);
  });

  it('leaves the refresh running when the app starts in the foreground', () => {
    const getSupabase = loadGetSupabase();

    getSupabase();

    expect(mockAuth.stopAutoRefresh).not.toHaveBeenCalled();
  });

  it('stops the refresh at once when the app starts in the background', () => {
    mockAppState.currentState = 'background';
    const getSupabase = loadGetSupabase();

    getSupabase();

    expect(mockAuth.stopAutoRefresh).toHaveBeenCalledTimes(1);
  });

  it('does not stop the refresh when the state is still unknown at startup', () => {
    mockAppState.currentState = 'unknown';
    const getSupabase = loadGetSupabase();

    getSupabase();

    expect(mockAuth.stopAutoRefresh).not.toHaveBeenCalled();
  });
});

describe('createRecoveryClient', () => {
  it('creates a client that stores and refreshes nothing (D-036)', () => {
    const { createRecoveryClient } = loadClientModule();

    createRecoveryClient();

    // Exact equality: a `storage` or `persistSession: true` here would save the
    // session of a code before a new password is chosen.
    expect(mockCreateClient).toHaveBeenCalledWith(
      CONFIG.url,
      CONFIG.publishableKey,
      {
        auth: {
          storageKey: 'nexisode-password-recovery',
          persistSession: false,
          autoRefreshToken: false,
          detectSessionInUrl: false,
        },
      },
    );
    expect(mockAppState.addEventListener).not.toHaveBeenCalled();
  });

  it('gives a new client every time', () => {
    const { createRecoveryClient } = loadClientModule();

    expect(createRecoveryClient()).not.toBe(createRecoveryClient());
  });
});
