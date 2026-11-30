import { SupabaseAuthError, type SupabaseAuthErrorKind } from '@/supabase';

import {
  canResend,
  isCodeComplete,
  isCodeSentRecently,
  isRecoverySessionLost,
  isUnconfirmedAccount,
  secondsUntil,
} from './codeRules';

describe('isCodeComplete', () => {
  it.each(['123456', '1234567890', '  123456  ', '123 456', '123\n456'])(
    'accepts %j',
    (input) => {
      expect(isCodeComplete(input)).toBe(true);
    },
  );

  it.each([
    '',
    '12345',
    '12345678901',
    '12345a',
    'abcdef',
    '12-3456',
    '１２３４５６',
  ])('rejects %j', (input) => {
    expect(isCodeComplete(input)).toBe(false);
  });
});

describe('secondsUntil', () => {
  it('counts whole seconds, rounded up', () => {
    expect(secondsUntil(60_000, 0)).toBe(60);
    expect(secondsUntil(60_000, 1)).toBe(60);
    expect(secondsUntil(60_000, 999)).toBe(60);
    expect(secondsUntil(60_000, 1000)).toBe(59);
    expect(secondsUntil(1000, 999)).toBe(1);
  });

  it('is 0 at the moment and after', () => {
    expect(secondsUntil(1000, 1000)).toBe(0);
    expect(secondsUntil(1000, 5000)).toBe(0);
  });
});

describe('canResend', () => {
  it('is false while the wait runs', () => {
    expect(canResend(1, false)).toBe(false);
    expect(canResend(60, false)).toBe(false);
  });

  it('is true when the wait is over and nothing is running', () => {
    expect(canResend(0, false)).toBe(true);
  });

  it('is false while a request runs, even after the wait', () => {
    expect(canResend(0, true)).toBe(false);
  });
});

describe('isUnconfirmedAccount', () => {
  it('is true for email-not-confirmed', () => {
    expect(
      isUnconfirmedAccount(new SupabaseAuthError('email-not-confirmed', 'x')),
    ).toBe(true);
  });

  const otherKinds: SupabaseAuthErrorKind[] = [
    'config',
    'invalid-credentials',
    'invalid-email',
    'weak-password',
    'same-password',
    'invalid-code',
    'session-lost',
    'rate-limited',
    'unavailable',
    'unknown',
  ];

  it.each(otherKinds)('is false for %s', (kind) => {
    expect(isUnconfirmedAccount(new SupabaseAuthError(kind, 'x'))).toBe(false);
  });

  it('is false for other errors', () => {
    expect(isUnconfirmedAccount(new Error('x'))).toBe(false);
    expect(isUnconfirmedAccount(undefined)).toBe(false);
  });
});

describe('isRecoverySessionLost', () => {
  it('is true for session-lost', () => {
    expect(
      isRecoverySessionLost(new SupabaseAuthError('session-lost', 'x')),
    ).toBe(true);
  });

  it('is false for errors another attempt may get past, and other errors', () => {
    expect(
      isRecoverySessionLost(new SupabaseAuthError('weak-password', 'x')),
    ).toBe(false);
    expect(
      isRecoverySessionLost(new SupabaseAuthError('unavailable', 'x')),
    ).toBe(false);
    expect(isRecoverySessionLost(new Error('x'))).toBe(false);
  });
});

describe('isCodeSentRecently', () => {
  it('is true for rate-limited', () => {
    expect(isCodeSentRecently(new SupabaseAuthError('rate-limited', 'x'))).toBe(
      true,
    );
  });

  it('is false for other kinds and other errors', () => {
    expect(isCodeSentRecently(new SupabaseAuthError('unavailable', 'x'))).toBe(
      false,
    );
    expect(isCodeSentRecently(new Error('x'))).toBe(false);
  });
});
