import { type ReactNode, useEffect, useState } from 'react';

import { onUserChange } from '@/supabase';

import {
  keepIfUnchanged,
  SessionContext,
  type SessionState,
} from './useSession';

/**
 * Listens for who is signed in, once, and hands the answer to every screen
 * below it through `useSession`. Mounted in the root layout, so it lives as
 * long as the app does. Supabase answers a new listener by reading the session
 * from the secure storage (a few reads), which is why there is only one.
 */
export function SessionProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<SessionState>({ status: 'loading' });

  useEffect(
    () =>
      onUserChange((next) =>
        setState((previous) => keepIfUnchanged(previous, next)),
      ),
    [],
  );

  return <SessionContext value={state}>{children}</SessionContext>;
}
