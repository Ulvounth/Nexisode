import { signOut } from './auth';
import { dataError, execute } from './dataRequest';

/**
 * Deletes the signed-in user's account and everything stored with it: the
 * followed shows and the watched episodes. It cannot be undone. The database
 * does it (`delete_own_account`, see its migration): the app has no key that
 * may delete a user, and the function can only delete the user the token names.
 * Rejects with a `SupabaseDataError`. That means the deletion is not
 * confirmed, not that it did not happen: if the answer is lost on the way back
 * (the connection drops), the account may be gone. A new attempt then succeeds
 * and does nothing while the token is valid (up to an hour), and ends in
 * `not-signed-in` after that.
 *
 * On success the session is removed from this device, so `onUserChange` reports
 * the user as signed out. `signOut()` removes the session even when its request
 * to the server fails, so a failure is rare: the session could not be read or
 * the storage failed. It is not reported, since it would tell the user that the
 * deletion failed, when it did not. The session then stays until its access
 * token has expired and a refresh fails (Supabase keeps a session whose access
 * token is still valid), but the caller can call this again: the second call
 * deletes nothing and signs out.
 */
export async function deleteAccount(): Promise<void> {
  const { error, status } = await execute((supabase) =>
    supabase.rpc('delete_own_account'),
  );
  if (error) {
    throw dataError(error, status);
  }

  try {
    await signOut();
  } catch {
    // Explained above.
  }
}
