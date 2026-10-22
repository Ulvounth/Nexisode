import { dataError, execute } from './dataRequest';

// Postgres' code for a primary key that already exists.
const UNIQUE_VIOLATION = '23505';

/**
 * The TVmaze IDs of the shows the signed-in user follows, the most recently
 * followed first. Row Level Security limits the rows to the user's own, so
 * nobody is named here. Rejects with a `SupabaseDataError`.
 *
 * Signed out, the database refuses the request (`not-signed-in`) rather than
 * answering with an empty list. (Supabase returns at most 1000 rows; a list
 * that long is not expected.)
 */
export async function listFollowedShowIds(): Promise<number[]> {
  const { data, error, status } = await execute((supabase) =>
    supabase
      .from('followed_shows')
      .select('tvmaze_show_id')
      .order('created_at', { ascending: false }),
  );
  if (error) {
    throw dataError(error, status);
  }
  return data.map((row) => row.tvmaze_show_id);
}

/**
 * Follows a show. Following a show that is already followed succeeds, since
 * the user ends up in the state they asked for. Only the show ID is sent: the
 * database fills in the user from the token, so the client cannot write a row
 * for someone else. Rejects with a `SupabaseDataError`.
 */
export async function followShow(showId: number): Promise<void> {
  const { error, status } = await execute((supabase) =>
    supabase.from('followed_shows').insert({ tvmaze_show_id: showId }),
  );
  if (error && error.code !== UNIQUE_VIOLATION) {
    throw dataError(error, status);
  }
}

/**
 * Stops following a show. Succeeds also when the show was not followed. Row
 * Level Security limits the delete to the user's own rows. Rejects with a
 * `SupabaseDataError`.
 */
export async function unfollowShow(showId: number): Promise<void> {
  const { error, status } = await execute((supabase) =>
    supabase.from('followed_shows').delete().eq('tvmaze_show_id', showId),
  );
  if (error) {
    throw dataError(error, status);
  }
}
