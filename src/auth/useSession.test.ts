import { SupabaseAuthError } from '@/supabase';

import { keepIfUnchanged, type SessionState } from './useSession';

const signedIn = (id: string, email: string | null): SessionState => ({
  status: 'signed-in',
  user: { id, email },
});

describe('keepIfUnchanged', () => {
  it('keeps the previous object when the same user is reported again', () => {
    const previous = signedIn('user-1', 'me@example.com');

    // A new object with equal content, like the one TOKEN_REFRESHED gives.
    const result = keepIfUnchanged(
      previous,
      signedIn('user-1', 'me@example.com'),
    );

    expect(result).toBe(previous);
  });

  it('takes the new state when another user signs in', () => {
    const next = signedIn('user-2', 'me@example.com');

    expect(keepIfUnchanged(signedIn('user-1', 'me@example.com'), next)).toBe(
      next,
    );
  });

  it('takes the new state when the e-mail changes', () => {
    const next = signedIn('user-1', 'new@example.com');

    expect(keepIfUnchanged(signedIn('user-1', 'me@example.com'), next)).toBe(
      next,
    );
  });

  it('keeps the previous object when signed out is reported again', () => {
    const previous: SessionState = { status: 'signed-out' };

    expect(keepIfUnchanged(previous, { status: 'signed-out' })).toBe(previous);
  });

  it.each<[string, SessionState, SessionState]>([
    ['loading to signed out', { status: 'loading' }, { status: 'signed-out' }],
    [
      'loading to signed in',
      { status: 'loading' },
      signedIn('user-1', 'me@example.com'),
    ],
    [
      'signed in to signed out',
      signedIn('user-1', 'me@example.com'),
      { status: 'signed-out' },
    ],
    [
      'signed out to signed in',
      { status: 'signed-out' },
      signedIn('user-1', 'me@example.com'),
    ],
    [
      'loading to error',
      { status: 'loading' },
      { status: 'error', error: new SupabaseAuthError('config', 'details') },
    ],
  ])('takes the new state on %s', (_name, previous, next) => {
    expect(keepIfUnchanged(previous, next)).toBe(next);
  });
});
