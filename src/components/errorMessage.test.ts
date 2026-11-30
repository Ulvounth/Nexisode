import {
  SupabaseAuthError,
  type SupabaseAuthErrorKind,
  SupabaseDataError,
  type SupabaseDataErrorKind,
} from '@/supabase';
import { setDeviceLocales } from '@/i18n';
import { TvmazeError, type TvmazeErrorKind } from '@/tvmaze';

import { errorMessage } from './errorMessage';

// The checks below do not depend on the language, except where they name a
// text, so they run in Norwegian. One test at the end checks English.
beforeEach(() => setDeviceLocales(['nb-NO']));

// The switch in errorMessage guarantees at compile time that every kind has a
// text; this list lets the test check that the texts differ.
const kinds: TvmazeErrorKind[] = [
  'not-found',
  'rate-limited',
  'timeout',
  'network',
  'server',
  'invalid-response',
  'aborted',
];

describe('errorMessage', () => {
  it('gives every TvmazeError kind its own text', () => {
    const messages = kinds.map((kind) =>
      errorMessage(new TvmazeError(kind, 'details')),
    );

    expect(messages.every((message) => message.length > 0)).toBe(true);
    expect(new Set(messages).size).toBe(messages.length);
  });

  it('does not expose the technical message to the user', () => {
    const message = errorMessage(new TvmazeError('server', 'HTTP 503 at /x'));

    expect(message).not.toContain('503');
  });

  it('falls back to a generic text for errors that are not TvmazeError', () => {
    const generic = errorMessage(new Error('boom'));

    expect(generic).toBe('Noe gikk galt. Prøv igjen.');
    expect(errorMessage('not even an error')).toBe(generic);
  });
});

describe('errorMessage for sign-in errors', () => {
  const kinds: SupabaseAuthErrorKind[] = [
    'config',
    'invalid-credentials',
    'email-not-confirmed',
    'invalid-email',
    'weak-password',
    'same-password',
    'invalid-code',
    'session-lost',
    'rate-limited',
    'unavailable',
    'unknown',
  ];

  it('gives every SupabaseAuthError kind its own text', () => {
    const messages = kinds.map((kind) =>
      errorMessage(new SupabaseAuthError(kind, 'details')),
    );

    expect(messages.every((message) => message.length > 0)).toBe(true);
    expect(new Set(messages).size).toBe(messages.length);
  });

  it('does not expose the technical message to the user', () => {
    const message = errorMessage(
      new SupabaseAuthError('config', 'EXPO_PUBLIC_SUPABASE_URL is missing'),
    );

    expect(message).not.toContain('EXPO_PUBLIC_SUPABASE_URL');
  });

  it('gives the user nothing that only a developer can act on', () => {
    const message = errorMessage(new SupabaseAuthError('config', 'details'));

    expect(message).not.toContain('.env');
    expect(message).not.toContain('utviklingsserver');
  });
});

describe('errorMessage in English', () => {
  beforeEach(() => setDeviceLocales(['en-US']));

  it('gives every kind of error a text in English too', () => {
    const errors = [
      ...kinds.map((kind) => new TvmazeError(kind, 'details')),
      new SupabaseAuthError('invalid-credentials', 'details'),
      new SupabaseAuthError('config', 'details'),
      new SupabaseAuthError('invalid-email', 'details'),
      new SupabaseAuthError('weak-password', 'details'),
      new SupabaseAuthError('same-password', 'details'),
      new SupabaseAuthError('invalid-code', 'details'),
      new SupabaseAuthError('session-lost', 'details'),
      new SupabaseDataError('not-signed-in', 'details'),
      new SupabaseDataError('unavailable', 'details'),
    ];

    expect(errorMessage(new Error('boom'))).toBe(
      'Something went wrong. Try again.',
    );
    for (const error of errors) {
      const message = errorMessage(error);
      expect(message).toMatch(/^[A-Z]/);
      expect(message).not.toContain('{');
    }
    expect(errorMessage(new SupabaseAuthError('invalid-credentials', ''))).toBe(
      'Wrong email or password.',
    );
  });
});

describe('errorMessage for errors from the user’s own data', () => {
  const kinds: SupabaseDataErrorKind[] = [
    'config',
    'not-signed-in',
    'rate-limited',
    'unavailable',
    'unknown',
  ];

  it('gives every SupabaseDataError kind its own text', () => {
    const messages = kinds.map((kind) =>
      errorMessage(new SupabaseDataError(kind, 'details')),
    );

    expect(messages.every((message) => message.length > 0)).toBe(true);
    expect(new Set(messages).size).toBe(messages.length);
  });

  it('does not expose the technical message to the user', () => {
    const message = errorMessage(
      new SupabaseDataError(
        'unknown',
        'permission denied for table followed_shows',
      ),
    );

    expect(message).not.toContain('followed_shows');
  });

  it('gives the user nothing that only a developer can act on', () => {
    const message = errorMessage(new SupabaseDataError('config', 'details'));

    expect(message).not.toContain('.env');
    expect(message).not.toContain('utviklingsserver');
  });
});
