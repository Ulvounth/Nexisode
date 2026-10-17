// The only file the rest of the app imports from the Supabase module.
// `getSupabase()` creates the client on first use and throws if the
// environment is wrong (see config.ts). Importing this file does neither.
// The auth functions fail with a `SupabaseAuthError`.

export { onUserChange, signIn, signOut, type UserState } from './auth';
export { getSupabase } from './client';
export { SupabaseAuthError, type SupabaseAuthErrorKind } from './errors';
