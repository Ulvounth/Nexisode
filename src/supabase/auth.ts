import {
  isAuthApiError,
  isAuthRetryableFetchError,
  type SupabaseClient,
} from '@supabase/supabase-js';

import type { User } from '@/domain/user';

import { getSupabase } from './client';
import { SupabaseAuthError, type SupabaseAuthErrorKind } from './errors';

type AuthClient = SupabaseClient['auth'];

export type UserState =
  | { status: 'signed-out' }
  | { status: 'signed-in'; user: User }
  /** The client could not be created, e.g. a wrong `.env` (kind `config`). */
  | { status: 'error'; error: SupabaseAuthError };

/**
 * Calls `listener` with who is signed in. Supabase calls it once soon after
 * this function returns, with the session read from storage
 * (`INITIAL_SESSION`), and again on every change.
 *
 * If the client cannot be created, `listener` is called at once with an
 * `error` state and nothing more happens. Returns a function that stops the
 * listening.
 */
export function onUserChange(listener: (state: UserState) => void): () => void {
  const auth = authClient();
  if (auth instanceof SupabaseAuthError) {
    listener({ status: 'error', error: auth });
    return () => {};
  }

  const { data } = auth.onAuthStateChange((_event, session) => {
    // Only id and email leave this module; the session holds the tokens.
    listener(
      session
        ? {
            status: 'signed-in',
            user: { id: session.user.id, email: session.user.email ?? null },
          }
        : { status: 'signed-out' },
    );
  });
  return () => data.subscription.unsubscribe();
}

/**
 * Signs in with e-mail and password. Success is reported through
 * `onUserChange`. Rejects with a `SupabaseAuthError`.
 */
export async function signIn(email: string, password: string): Promise<void> {
  await run((auth) => auth.signInWithPassword({ email, password }));
}

/**
 * Signs out this device only. Supabase's default is `global`, which would also
 * sign the user out on every other device. Rejects with a `SupabaseAuthError`.
 *
 * If the request to revoke the session fails (e.g. offline), Supabase still
 * removes the session from this device before it reports the error.
 */
export async function signOut(): Promise<void> {
  await run((auth) => auth.signOut({ scope: 'local' }));
}

/**
 * Everything that goes wrong while creating the client is a `config` error.
 * The text the user sees is generic, so the cause, e.g. which variable is
 * missing, is logged here for the developer. The messages never hold a key
 * (see config.ts).
 */
function authClient(): AuthClient | SupabaseAuthError {
  try {
    return getSupabase().auth;
  } catch (cause) {
    const message = messageOf(cause);
    console.error(`Could not create the Supabase client: ${message}`);
    return new SupabaseAuthError('config', message);
  }
}

async function run(
  operation: (auth: AuthClient) => Promise<{ error: unknown }>,
): Promise<void> {
  const auth = authClient();
  if (auth instanceof SupabaseAuthError) {
    throw auth;
  }

  let error: unknown;
  try {
    ({ error } = await operation(auth));
  } catch (thrown) {
    // Supabase returns its own errors but throws everything else, e.g. a
    // failed write to the secure storage.
    error = thrown;
  }

  if (error) {
    throw new SupabaseAuthError(kindOf(error), messageOf(error));
  }
}

function kindOf(error: unknown): SupabaseAuthErrorKind {
  if (isAuthRetryableFetchError(error)) {
    return 'unavailable';
  }
  if (isAuthApiError(error)) {
    if (error.code === 'invalid_credentials') {
      return 'invalid-credentials';
    }
    if (error.code === 'email_not_confirmed') {
      return 'email-not-confirmed';
    }
    if (error.status === 429 || error.code === 'over_request_rate_limit') {
      return 'rate-limited';
    }
  }
  return 'unknown';
}

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : 'Unknown error';
}
