// The only file the rest of the app imports from the Supabase module.
// `getSupabase()` creates the client on first use and throws if the
// environment is wrong (see config.ts). Importing this file does neither.
// The auth functions fail with a `SupabaseAuthError`, the functions for
// followed shows, watched episodes and deleting the account with a
// `SupabaseDataError`.

export { deleteAccount } from './account';
export {
  createPasswordReset,
  onUserChange,
  type PasswordReset,
  requestPasswordReset,
  resendSignupCode,
  signIn,
  signOut,
  signUp,
  type UserState,
  verifySignupCode,
} from './auth';
export { getSupabase } from './client';
export {
  SupabaseAuthError,
  type SupabaseAuthErrorKind,
  SupabaseDataError,
  type SupabaseDataErrorKind,
} from './errors';
export { followShow, listFollowedShowIds, unfollowShow } from './followedShows';
export {
  listWatchedEpisodeIds,
  markEpisodesWatched,
  markEpisodeUnwatched,
} from './watchedEpisodes';
