export type SupabaseAuthErrorKind =
  /** The client could not be created, usually because of a missing or wrong `.env`. */
  | 'config'
  | 'invalid-credentials'
  | 'email-not-confirmed'
  | 'rate-limited'
  /** No connection, a timeout, or a 5xx from Supabase. */
  | 'unavailable'
  | 'unknown';

/**
 * A failed sign-in, sign-out or session subscription. Not Supabase's own
 * `AuthError`: UI picks a text from `kind` and never sees Supabase's types.
 */
export class SupabaseAuthError extends Error {
  readonly kind: SupabaseAuthErrorKind;

  constructor(kind: SupabaseAuthErrorKind, message: string) {
    super(message);
    this.name = 'SupabaseAuthError';
    this.kind = kind;
  }
}
