import {
  AuthApiError,
  AuthWeakPasswordError,
  AuthRetryableFetchError,
  AuthSessionMissingError,
  AuthUnknownError,
} from '@supabase/supabase-js';

import {
  createPasswordReset,
  onUserChange,
  requestPasswordReset,
  resendSignupCode,
  signIn,
  signOut,
  signUp,
  verifySignupCode,
} from './auth';
import { SupabaseAuthError, type SupabaseAuthErrorKind } from './errors';

// The client is replaced so the tests check only what we ask Supabase for and
// how we turn its answers into our own types.
const mockGetSupabase = jest.fn();
const mockAuth = {
  onAuthStateChange: jest.fn(),
  signInWithPassword: jest.fn(),
  signUp: jest.fn(),
  verifyOtp: jest.fn(),
  resend: jest.fn(),
  resetPasswordForEmail: jest.fn(),
  signOut: jest.fn(),
};
// The separate client a forgotten password is chosen with (D-036).
const mockCreateRecoveryClient = jest.fn();
const mockRecoveryAuth = {
  verifyOtp: jest.fn(),
  updateUser: jest.fn(),
  signOut: jest.fn(),
};

// The import of './auth' above is evaluated before `mockGetSupabase` is set, so
// the mock looks it up on each call instead of capturing it here.
jest.mock('./client', () => ({
  getSupabase: () => mockGetSupabase() as unknown,
  createRecoveryClient: () => mockCreateRecoveryClient() as unknown,
}));

// Failing to create the client is logged for the developer. The spy keeps that
// out of the test output, and lets a test check what was logged.
let consoleError: jest.SpyInstance;

beforeEach(() => {
  jest.resetAllMocks();
  mockGetSupabase.mockReturnValue({ auth: mockAuth });
  mockCreateRecoveryClient.mockReturnValue({ auth: mockRecoveryAuth });
  consoleError = jest.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  consoleError.mockRestore();
});

async function errorFrom(call: Promise<unknown>): Promise<SupabaseAuthError> {
  try {
    await call;
  } catch (error) {
    if (error instanceof SupabaseAuthError) {
      return error;
    }
    throw error;
  }
  throw new Error('Expected a SupabaseAuthError, but nothing was thrown');
}

describe('onUserChange', () => {
  /** Registers a listener and returns Supabase's callback, to fire events by hand. */
  function listen(listener: jest.Mock) {
    const unsubscribe = jest.fn();
    mockAuth.onAuthStateChange.mockReturnValue({
      data: { subscription: { unsubscribe } },
    });
    const stop = onUserChange(listener);

    const callback: unknown = mockAuth.onAuthStateChange.mock.calls[0]?.[0];
    if (typeof callback !== 'function') {
      throw new Error('No auth callback was registered');
    }
    return { callback, stop, unsubscribe };
  }

  it('passes on only the id and e-mail, never the session tokens', () => {
    const listener = jest.fn();
    const { callback } = listen(listener);

    callback('SIGNED_IN', {
      access_token: 'secret-access-token',
      refresh_token: 'secret-refresh-token',
      user: { id: 'user-1', email: 'me@example.com', phone: '123' },
    });

    // Equality is exact, so an extra field such as a token would fail this.
    expect(listener).toHaveBeenCalledWith({
      status: 'signed-in',
      user: { id: 'user-1', email: 'me@example.com' },
    });
  });

  it('gives null as the e-mail when the user has none', () => {
    const listener = jest.fn();
    const { callback } = listen(listener);

    callback('INITIAL_SESSION', { user: { id: 'user-1' } });

    expect(listener).toHaveBeenCalledWith({
      status: 'signed-in',
      user: { id: 'user-1', email: null },
    });
  });

  it('reports signed out when there is no session', () => {
    const listener = jest.fn();
    const { callback } = listen(listener);

    callback('SIGNED_OUT', null);

    expect(listener).toHaveBeenCalledWith({ status: 'signed-out' });
  });

  it('stops listening when the returned function is called', () => {
    const { stop, unsubscribe } = listen(jest.fn());

    stop();

    expect(unsubscribe).toHaveBeenCalledTimes(1);
  });

  it('logs the cause for the developer when the client cannot be created', () => {
    mockGetSupabase.mockImplementation(() => {
      throw new Error('EXPO_PUBLIC_SUPABASE_URL is missing');
    });

    onUserChange(jest.fn());

    expect(consoleError).toHaveBeenCalledWith(
      expect.stringContaining('EXPO_PUBLIC_SUPABASE_URL is missing'),
    );
  });

  it('reports a config error to the listener, without throwing, when the client cannot be created', () => {
    mockGetSupabase.mockImplementation(() => {
      throw new Error('EXPO_PUBLIC_SUPABASE_URL is missing');
    });
    const listener = jest.fn();

    const stop = onUserChange(listener);

    expect(listener).toHaveBeenCalledTimes(1);
    expect(listener).toHaveBeenCalledWith({
      status: 'error',
      error: expect.objectContaining({
        kind: 'config',
        message: expect.stringContaining('EXPO_PUBLIC_SUPABASE_URL'),
      }),
    });
    const state: unknown = listener.mock.calls[0]?.[0];
    expect(state).toEqual({
      status: 'error',
      error: expect.any(SupabaseAuthError),
    });
    expect(mockAuth.onAuthStateChange).not.toHaveBeenCalled();
    expect(() => stop()).not.toThrow();
  });
});

describe('signIn', () => {
  it('sends the e-mail and password to Supabase', async () => {
    mockAuth.signInWithPassword.mockResolvedValue({ data: {}, error: null });

    await signIn('me@example.com', 'a long password');

    expect(mockAuth.signInWithPassword).toHaveBeenCalledWith({
      email: 'me@example.com',
      password: 'a long password',
    });
  });

  const failures: [string, unknown, SupabaseAuthErrorKind][] = [
    [
      'wrong e-mail or password',
      new AuthApiError('Invalid login credentials', 400, 'invalid_credentials'),
      'invalid-credentials',
    ],
    [
      'an unconfirmed e-mail',
      new AuthApiError('Email not confirmed', 400, 'email_not_confirmed'),
      'email-not-confirmed',
    ],
    [
      'the rate limit, by code',
      new AuthApiError('Too many requests', 429, 'over_request_rate_limit'),
      'rate-limited',
    ],
    [
      'the rate limit, by status alone',
      new AuthApiError('Too many requests', 429, undefined),
      'rate-limited',
    ],
    [
      'no connection',
      new AuthRetryableFetchError('Network request failed', 0),
      'unavailable',
    ],
    [
      'a server error',
      new AuthRetryableFetchError('Bad gateway', 502),
      'unavailable',
    ],
    [
      'another API error',
      new AuthApiError('Something else', 400, 'bad_json'),
      'unknown',
    ],
    [
      'an unreadable response',
      new AuthUnknownError('Not JSON', new Error('parse')),
      'unknown',
    ],
  ];

  it.each(failures)(
    'rejects with the right kind for %s',
    async (_name, supabaseError, kind) => {
      mockAuth.signInWithPassword.mockResolvedValue({
        data: { user: null, session: null },
        error: supabaseError,
      });

      const error = await errorFrom(signIn('me@example.com', 'wrong'));

      expect(error.kind).toBe(kind);
    },
  );

  it('rejects with an unknown error when Supabase throws instead of returning an error', async () => {
    // E.g. the secure storage refuses to save the new session.
    mockAuth.signInWithPassword.mockRejectedValue(new Error('storage failed'));

    const error = await errorFrom(signIn('me@example.com', 'a long password'));

    expect(error.kind).toBe('unknown');
    expect(error.message).toBe('storage failed');
  });

  it('rejects with a config error, and sends nothing, when the client cannot be created', async () => {
    mockGetSupabase.mockImplementation(() => {
      throw new Error('EXPO_PUBLIC_SUPABASE_URL is missing');
    });

    const error = await errorFrom(signIn('me@example.com', 'a long password'));

    expect(error.kind).toBe('config');
    expect(mockAuth.signInWithPassword).not.toHaveBeenCalled();
  });

  it('keeps the password out of the error message', async () => {
    mockAuth.signInWithPassword.mockResolvedValue({
      data: { user: null, session: null },
      error: new AuthApiError(
        'Invalid login credentials',
        400,
        'invalid_credentials',
      ),
    });

    const error = await errorFrom(signIn('me@example.com', 'hunter2-hunter2'));

    expect(error.message).not.toContain('hunter2');
  });
});

// The codes below are the ones the hosted project answered with (D-035,
// 2026-10-29). The status and the code are what the kind is chosen from. Each
// call has its own table, since only some failures can happen to each of them.
const rateLimit = new AuthApiError(
  'For security purposes, you can only request this after 58 seconds.',
  429,
  'over_email_send_rate_limit',
);
const noConnection = new AuthRetryableFetchError('Network request failed', 0);

const signUpFailures: [string, unknown, SupabaseAuthErrorKind][] = [
  [
    'a password that is too weak',
    // Not an `AuthApiError`: supabase-js turns `weak_password` into its own class.
    new AuthWeakPasswordError(
      'Password should be at least 6 characters.',
      422,
      ['length'],
    ),
    'weak-password',
  ],
  [
    'an e-mail address in the wrong format',
    new AuthApiError(
      'Unable to validate email address: invalid format',
      400,
      'validation_failed',
    ),
    'invalid-email',
  ],
  [
    'an e-mail address Supabase refuses',
    new AuthApiError('Email address is invalid', 400, 'email_address_invalid'),
    'invalid-email',
  ],
  [
    'a request Supabase cannot read, which is not about the address',
    new AuthApiError(
      'Unable to read the request body',
      400,
      'validation_failed',
    ),
    'unknown',
  ],
  ['too many e-mails to the same address', rateLimit, 'rate-limited'],
  ['no connection', noConnection, 'unavailable'],
];

const verifyFailures: [string, unknown, SupabaseAuthErrorKind][] = [
  [
    'a wrong or expired code',
    new AuthApiError('Token has expired or is invalid', 403, 'otp_expired'),
    'invalid-code',
  ],
  [
    'a request Supabase cannot read, which is not about the address',
    new AuthApiError('Unable to read the token', 400, 'validation_failed'),
    'unknown',
  ],
  ['no connection', noConnection, 'unavailable'],
];

describe('signUp', () => {
  it('sends the e-mail and password, and asks for no link back to the app', async () => {
    mockAuth.signUp.mockResolvedValue({ data: {}, error: null });

    await signUp('me@example.com', 'a long password');

    // Exact equality: an `options.emailRedirectTo` would make the e-mail a link.
    expect(mockAuth.signUp).toHaveBeenCalledWith({
      email: 'me@example.com',
      password: 'a long password',
    });
  });

  it('resolves for an address that already has an account', async () => {
    // Supabase answers like a new sign-up, with no identities and no error.
    mockAuth.signUp.mockResolvedValue({
      data: { user: { identities: [] }, session: null },
      error: null,
    });

    await expect(
      signUp('me@example.com', 'a long password'),
    ).resolves.toBeUndefined();
  });

  it.each(signUpFailures)(
    'rejects with the right kind for %s',
    async (_name, supabaseError, kind) => {
      mockAuth.signUp.mockResolvedValue({
        data: { user: null, session: null },
        error: supabaseError,
      });

      const error = await errorFrom(signUp('me@example.com', 'x'));

      expect(error.kind).toBe(kind);
    },
  );

  it('rejects with a config error, and sends nothing, when the client cannot be created', async () => {
    mockGetSupabase.mockImplementation(() => {
      throw new Error('EXPO_PUBLIC_SUPABASE_URL is missing');
    });

    const error = await errorFrom(signUp('me@example.com', 'a long password'));

    expect(error.kind).toBe('config');
    expect(mockAuth.signUp).not.toHaveBeenCalled();
  });

  it('trims the address, so a space from the keyboard does not reach Supabase', async () => {
    mockAuth.signUp.mockResolvedValue({ data: {}, error: null });

    await signUp('  me@example.com ', 'a long password');

    expect(mockAuth.signUp).toHaveBeenCalledWith({
      email: 'me@example.com',
      password: 'a long password',
    });
  });
});

describe('verifySignupCode', () => {
  it('verifies the code as a sign-up code for that address', async () => {
    mockAuth.verifyOtp.mockResolvedValue({ data: {}, error: null });

    await verifySignupCode('me@example.com', '123456');

    expect(mockAuth.verifyOtp).toHaveBeenCalledWith({
      email: 'me@example.com',
      token: '123456',
      type: 'signup',
    });
  });

  it('trims the address and removes spaces and line breaks from a pasted code', async () => {
    mockAuth.verifyOtp.mockResolvedValue({ data: {}, error: null });

    await verifySignupCode(' me@example.com  ', ' 123 456\n');

    expect(mockAuth.verifyOtp).toHaveBeenCalledWith({
      email: 'me@example.com',
      token: '123456',
      type: 'signup',
    });
  });

  it.each(verifyFailures)(
    'rejects with the right kind for %s',
    async (_name, supabaseError, kind) => {
      mockAuth.verifyOtp.mockResolvedValue({
        data: { user: null, session: null },
        error: supabaseError,
      });

      const error = await errorFrom(verifySignupCode('me@example.com', '1'));

      expect(error.kind).toBe(kind);
    },
  );

  it('rejects with an unknown error when Supabase throws, e.g. the storage refuses the session', async () => {
    mockAuth.verifyOtp.mockRejectedValue(new Error('storage failed'));

    const error = await errorFrom(verifySignupCode('me@example.com', '123456'));

    expect(error.kind).toBe('unknown');
  });
});

describe('resendSignupCode', () => {
  it('asks for a new sign-up code for that address', async () => {
    mockAuth.resend.mockResolvedValue({ data: {}, error: null });

    await resendSignupCode('me@example.com');

    expect(mockAuth.resend).toHaveBeenCalledWith({
      type: 'signup',
      email: 'me@example.com',
    });
  });

  it('trims the address', async () => {
    mockAuth.resend.mockResolvedValue({ data: {}, error: null });

    await resendSignupCode(' me@example.com ');

    expect(mockAuth.resend).toHaveBeenCalledWith({
      type: 'signup',
      email: 'me@example.com',
    });
  });

  it('rejects as rate-limited when the address asked a moment ago', async () => {
    mockAuth.resend.mockResolvedValue({
      data: { user: null, session: null },
      error: rateLimit,
    });

    const error = await errorFrom(resendSignupCode('me@example.com'));

    expect(error.kind).toBe('rate-limited');
  });
});

// The codes below are the ones the hosted project answered with (D-036,
// 2026-11-30), except `same_password`, which comes from supabase-js's list.
describe('requestPasswordReset', () => {
  it('asks for a code for the trimmed address, and for no link back to the app', async () => {
    mockAuth.resetPasswordForEmail.mockResolvedValue({ data: {}, error: null });

    await requestPasswordReset(' me@example.com ');

    // Exactly one argument: a `redirectTo` would be for a link.
    expect(mockAuth.resetPasswordForEmail.mock.calls).toEqual([
      ['me@example.com'],
    ]);
  });

  it('resolves when the address asked a moment ago, which only an account can', async () => {
    mockAuth.resetPasswordForEmail.mockResolvedValue({
      data: null,
      error: rateLimit,
    });

    await expect(
      requestPasswordReset('me@example.com'),
    ).resolves.toBeUndefined();
  });

  it.each<[string, unknown, SupabaseAuthErrorKind]>([
    [
      'too many requests from this network',
      new AuthApiError('Too many requests', 429, 'over_request_rate_limit'),
      'rate-limited',
    ],
    [
      'an e-mail address in the wrong format',
      new AuthApiError(
        'Unable to validate email address: invalid format',
        400,
        'validation_failed',
      ),
      'invalid-email',
    ],
    ['no connection', noConnection, 'unavailable'],
  ])(
    'rejects with the right kind for %s',
    async (_name, supabaseError, kind) => {
      mockAuth.resetPasswordForEmail.mockResolvedValue({
        data: null,
        error: supabaseError,
      });

      const error = await errorFrom(requestPasswordReset('me@example.com'));

      expect(error.kind).toBe(kind);
    },
  );
});

describe('createPasswordReset', () => {
  const ok = { data: {}, error: null };

  beforeEach(() => {
    mockRecoveryAuth.verifyOtp.mockResolvedValue(ok);
    mockRecoveryAuth.updateUser.mockResolvedValue(ok);
    mockRecoveryAuth.signOut.mockResolvedValue({ error: null });
    mockAuth.signInWithPassword.mockResolvedValue(ok);
  });

  it('verifies the code with the recovery client, never with the app’s own', async () => {
    await createPasswordReset(' me@example.com ').verifyCode(' 123 456\n');

    expect(mockRecoveryAuth.verifyOtp).toHaveBeenCalledWith({
      email: 'me@example.com',
      token: '123456',
      type: 'recovery',
    });
    // A code verified here would sign the app in before a password is chosen.
    expect(mockAuth.verifyOtp).not.toHaveBeenCalled();
    expect(mockAuth.signInWithPassword).not.toHaveBeenCalled();
  });

  it('rejects a wrong code as invalid-code', async () => {
    mockRecoveryAuth.verifyOtp.mockResolvedValue({
      data: { user: null, session: null },
      error: new AuthApiError(
        'Token has expired or is invalid',
        403,
        'otp_expired',
      ),
    });

    const error = await errorFrom(
      createPasswordReset('me@example.com').verifyCode('000000'),
    );

    expect(error.kind).toBe('invalid-code');
  });

  it('keeps the same recovery client from the code to the new password', async () => {
    const reset = createPasswordReset('me@example.com');

    await reset.verifyCode('123456');
    await reset.changePassword('a new password');

    expect(mockCreateRecoveryClient).toHaveBeenCalledTimes(1);
  });

  it('saves the password, ends the recovery session and signs the app in', async () => {
    const result =
      await createPasswordReset(' me@example.com ').changePassword(
        'a new password',
      );

    expect(result).toEqual({ signedIn: true });
    expect(mockRecoveryAuth.updateUser).toHaveBeenCalledWith({
      password: 'a new password',
    });
    expect(mockRecoveryAuth.signOut).toHaveBeenCalledWith({ scope: 'local' });
    expect(mockAuth.signInWithPassword).toHaveBeenCalledWith({
      email: 'me@example.com',
      password: 'a new password',
    });
  });

  it.each<[string, unknown, SupabaseAuthErrorKind]>([
    [
      'a password that is too weak',
      new AuthWeakPasswordError(
        'Password should be at least 6 characters.',
        422,
        ['length'],
      ),
      'weak-password',
    ],
    [
      'the password the account already has',
      new AuthApiError(
        'New password should be different from the old password.',
        422,
        'same_password',
      ),
      'same-password',
    ],
    ['no connection', noConnection, 'unavailable'],
    // What supabase-js makes of `session_not_found`.
    ['a session that is gone', new AuthSessionMissingError(), 'session-lost'],
    [
      'a refresh token that is gone',
      new AuthApiError(
        'Invalid Refresh Token: Refresh Token Not Found',
        400,
        'refresh_token_not_found',
      ),
      'session-lost',
    ],
    [
      'an expired session',
      new AuthApiError('Session expired', 400, 'session_expired'),
      'session-lost',
    ],
  ])(
    'rejects, and does not sign in, for %s',
    async (_name, supabaseError, kind) => {
      mockRecoveryAuth.updateUser.mockResolvedValue({
        data: { user: null },
        error: supabaseError,
      });

      const error = await errorFrom(
        createPasswordReset('me@example.com').changePassword('x'),
      );

      expect(error.kind).toBe(kind);
      // The session is kept, so the user can try another password.
      expect(mockRecoveryAuth.signOut).not.toHaveBeenCalled();
      expect(mockAuth.signInWithPassword).not.toHaveBeenCalled();
    },
  );

  const samePassword = {
    data: { user: null },
    error: new AuthApiError(
      'New password should be different from the old password.',
      422,
      'same_password',
    ),
  };
  const lostAnswer = { data: { user: null }, error: noConnection };

  it('counts the password as saved when an unanswered attempt with it turns out to have saved it', async () => {
    mockRecoveryAuth.updateUser
      .mockResolvedValueOnce(lostAnswer)
      .mockResolvedValueOnce(samePassword);
    const reset = createPasswordReset('me@example.com');
    await errorFrom(reset.changePassword('a new password'));

    const result = await reset.changePassword('a new password');

    expect(result).toEqual({ signedIn: true });
    expect(mockRecoveryAuth.signOut).toHaveBeenCalledWith({ scope: 'local' });
    expect(mockAuth.signInWithPassword).toHaveBeenCalledWith({
      email: 'me@example.com',
      password: 'a new password',
    });
  });

  it('still refuses the old password after another password got no answer', async () => {
    mockRecoveryAuth.updateUser
      .mockResolvedValueOnce(lostAnswer)
      .mockResolvedValueOnce(samePassword);
    const reset = createPasswordReset('me@example.com');
    await errorFrom(reset.changePassword('a new password'));

    const error = await errorFrom(reset.changePassword('the old password'));

    expect(error.kind).toBe('same-password');
    expect(mockAuth.signInWithPassword).not.toHaveBeenCalled();
  });

  it('signs the app in even if ending the recovery session fails', async () => {
    mockRecoveryAuth.signOut.mockResolvedValue({ error: noConnection });

    const result =
      await createPasswordReset('me@example.com').changePassword(
        'a new password',
      );

    expect(result).toEqual({ signedIn: true });
  });

  it('reports a saved password when only the sign-in fails', async () => {
    mockAuth.signInWithPassword.mockResolvedValue({
      data: { user: null, session: null },
      error: noConnection,
    });

    const result =
      await createPasswordReset('me@example.com').changePassword(
        'a new password',
      );

    expect(result).toEqual({ signedIn: false });
  });

  it('rejects with a config error when the client cannot be created, and tries again next time', async () => {
    mockCreateRecoveryClient.mockImplementationOnce(() => {
      throw new Error('EXPO_PUBLIC_SUPABASE_URL is missing');
    });
    const reset = createPasswordReset('me@example.com');

    const error = await errorFrom(reset.verifyCode('123456'));

    expect(error.kind).toBe('config');
    expect(mockRecoveryAuth.verifyOtp).not.toHaveBeenCalled();
    await expect(reset.verifyCode('123456')).resolves.toBeUndefined();
  });
});

describe('signOut', () => {
  it('signs out this device only', async () => {
    mockAuth.signOut.mockResolvedValue({ error: null });

    await signOut();

    expect(mockAuth.signOut).toHaveBeenCalledWith({ scope: 'local' });
  });

  it('rejects with the kind of the error Supabase reports', async () => {
    mockAuth.signOut.mockResolvedValue({
      error: new AuthRetryableFetchError('Network request failed', 0),
    });

    const error = await errorFrom(signOut());

    expect(error.kind).toBe('unavailable');
  });

  it('rejects with a config error when the client cannot be created', async () => {
    mockGetSupabase.mockImplementation(() => {
      throw new Error('EXPO_PUBLIC_SUPABASE_URL is missing');
    });

    const error = await errorFrom(signOut());

    expect(error.kind).toBe('config');
  });
});
