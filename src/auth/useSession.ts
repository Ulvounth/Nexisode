import { createContext, useContext } from 'react';

import type { UserState } from '@/supabase';

export type SessionState = { status: 'loading' } | UserState;

/**
 * Holds who is signed in. `SessionProvider` fills it in; it is `null` outside
 * the provider. Use `useSession` to read it.
 */
export const SessionContext = createContext<SessionState | null>(null);

/**
 * Who is signed in. Starts as `loading` until the session has been read from
 * storage. A wrong `.env` ends up as an `error` state. It is inlined at build
 * time, so trying again cannot help.
 *
 * The state comes from the one listener in `SessionProvider`, so every screen
 * sees the same answer at once, and none of them starts in `loading` again.
 * Throws outside the provider, which is a mistake in the code, not something a
 * screen can recover from.
 */
export function useSession(): SessionState {
  const state = useContext(SessionContext);
  if (state === null) {
    throw new Error('useSession must be used inside a SessionProvider');
  }
  return state;
}

/**
 * The previous state when nothing a screen can see has changed. Supabase
 * repeats events for an unchanged user (`TOKEN_REFRESHED` about once an hour,
 * and `SIGNED_IN` can fire again), each with a new object. Without this, every
 * screen would render again, and anything that depends on `user` would run
 * again.
 */
export function keepIfUnchanged(
  previous: SessionState,
  next: SessionState,
): SessionState {
  if (previous.status === 'signed-out' && next.status === 'signed-out') {
    return previous;
  }
  if (
    previous.status === 'signed-in' &&
    next.status === 'signed-in' &&
    previous.user.id === next.user.id &&
    previous.user.email === next.user.email
  ) {
    return previous;
  }
  return next;
}
