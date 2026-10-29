import {
  isAuthApiError,
  isAuthRetryableFetchError,
  isAuthWeakPasswordError,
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
 * Starts a sign-up: Supabase sends a code to the address, and `verifySignupCode`
 * finishes it. Rejects with a `SupabaseAuthError`.
 *
 * With "Confirm email" on in the project (D-035), this resolves without telling
 * whether the address is new: for an address that already has a confirmed
 * account Supabase also answers without an error and sends nothing, so that
 * nobody can use sign-up to find out who has one. With it off, a session is
 * returned at once and `onUserChange` reports it, so there is no code step.
 */
export async function signUp(email: string, password: string): Promise<void> {
  // No `emailRedirectTo`: the e-mail holds a code, not a link (D-035).
  await run((auth) => auth.signUp({ email: address(email), password }));
}

/**
 * Finishes a sign-up with the code from the e-mail. Success is reported through
 * `onUserChange`. Rejects with a `SupabaseAuthError`, kind `invalid-code` for a
 * wrong or expired code. A new code makes the previous one invalid, so a code
 * from an older e-mail fails the same way.
 */
export async function verifySignupCode(
  email: string,
  code: string,
): Promise<void> {
  // Whitespace goes: a code pasted from the e-mail may have a space or a line break.
  const token = code.replace(/\s/g, '');
  await run((auth) =>
    auth.verifyOtp({ email: address(email), token, type: 'signup' }),
  );
}

/**
 * Asks for a new sign-up code. Supabase allows one per address per minute
 * (`rate-limited` otherwise). Rejects with a `SupabaseAuthError`.
 */
export async function resendSignupCode(email: string): Promise<void> {
  await run((auth) => auth.resend({ type: 'signup', email: address(email) }));
}

/**
 * The address as the three sign-up calls send it. The same trimmed value goes to
 * all of them, so a space from the keyboard's autocomplete cannot make the code
 * step ask about another address than the sign-up did.
 */
function address(email: string): string {
  return email.trim();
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
  // Not an `AuthApiError`: supabase-js turns a `weak_password` answer into its
  // own class, so it is checked before the block below.
  if (isAuthWeakPasswordError(error)) {
    return 'weak-password';
  }
  if (isAuthApiError(error)) {
    if (error.code === 'invalid_credentials') {
      return 'invalid-credentials';
    }
    if (error.code === 'email_not_confirmed') {
      return 'email-not-confirmed';
    }
    if (error.code === 'otp_expired') {
      return 'invalid-code';
    }
    // `validation_failed` is Supabase's general code for a request it cannot
    // read, so it only means a bad address when the message says so.
    if (
      error.code === 'email_address_invalid' ||
      (error.code === 'validation_failed' && /email/i.test(error.message))
    ) {
      return 'invalid-email';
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
