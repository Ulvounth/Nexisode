export type SupabaseAuthErrorKind =
  /** The client could not be created, usually because of a missing or wrong `.env`. */
  | 'config'
  | 'invalid-credentials'
  | 'email-not-confirmed'
  /** Sign-up: the e-mail address is not valid (`validation_failed`, `email_address_invalid`). */
  | 'invalid-email'
  /** Sign-up and a new password: the password is too weak (`weak_password`). */
  | 'weak-password'
  /** A new password that is the one the account already has (`same_password`). */
  | 'same-password'
  /**
   * Sign-up and a forgotten password: the code is wrong or expired. Supabase
   * answers `otp_expired` for both, so they cannot be told apart.
   */
  | 'invalid-code'
  /**
   * A new password: the session the code gave is gone, e.g. because the password
   * was changed elsewhere. Only a new code helps.
   */
  | 'session-lost'
  | 'rate-limited'
  /** No connection, a timeout, or a 5xx from Supabase. */
  | 'unavailable'
  | 'unknown';

/**
 * A failed sign-in, sign-up, password reset, sign-out or session subscription.
 * Not Supabase's own `AuthError`: UI picks a text from `kind` and never sees
 * Supabase's types.
 */
export class SupabaseAuthError extends Error {
  readonly kind: SupabaseAuthErrorKind;

  constructor(kind: SupabaseAuthErrorKind, message: string) {
    super(message);
    this.name = 'SupabaseAuthError';
    this.kind = kind;
  }
}

export type SupabaseDataErrorKind =
  /** The client could not be created, usually because of a missing or wrong `.env`. */
  | 'config'
  /**
   * The database refused the request because there is no valid session: not
   * signed in (`anon` has no grants), or the token is expired or invalid. Our
   * own requests never ask for another user's rows, so this is the only way
   * Row Level Security can turn one of them down.
   */
  | 'not-signed-in'
  | 'rate-limited'
  /** No connection, a timeout, or a 5xx from Supabase. */
  | 'unavailable'
  | 'unknown';

/**
 * A failed read or write of the user's own data. Not Supabase's own
 * `PostgrestError`: UI picks a text from `kind` and never sees Supabase's types.
 */
export class SupabaseDataError extends Error {
  readonly kind: SupabaseDataErrorKind;

  constructor(kind: SupabaseDataErrorKind, message: string) {
    super(message);
    this.name = 'SupabaseDataError';
    this.kind = kind;
  }
}
