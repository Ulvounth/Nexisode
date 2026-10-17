import { useEffect, useState } from 'react';

import { onUserChange, type UserState } from '@/supabase';

export type SessionState = { status: 'loading' } | UserState;

/**
 * Who is signed in. Starts as `loading` until the session has been read from
 * storage. A wrong `.env` ends up as an `error` state. It is inlined at build
 * time, so trying again cannot help.
 *
 * Every screen that calls this has its own listener, and Supabase answers each
 * new listener by reading the session from the secure storage again (a few
 * reads) and starts it in `loading`. That is fine for one screen. If several
 * screens need the session in F4, move it into a context in the root layout.
 */
export function useSession(): SessionState {
  const [state, setState] = useState<SessionState>({ status: 'loading' });

  useEffect(
    () =>
      onUserChange((next) =>
        setState((previous) => keepIfUnchanged(previous, next)),
      ),
    [],
  );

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
