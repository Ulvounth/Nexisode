import type { SupabaseClient } from '@supabase/supabase-js';

import { getSupabase } from './client';
import type { Database } from './database.types';
import { SupabaseDataError, type SupabaseDataErrorKind } from './errors';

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

/**
 * Runs one request against the client. Supabase returns the errors the
 * database or the network cause but throws everything else, e.g. a failed read
 * of the session from the secure storage. Both leave here as a
 * `SupabaseDataError`: the first from the caller (see `dataError`), the second
 * from this function.
 *
 * If the client cannot be created, the cause is logged for the developer, and
 * the error holds the same text. The messages never hold a key (see config.ts).
 */
async function execute<R>(
  operation: (supabase: SupabaseClient<Database>) => PromiseLike<R>,
): Promise<R> {
  let supabase: SupabaseClient<Database>;
  try {
    supabase = getSupabase();
  } catch (cause) {
    const message = messageOf(cause);
    console.error(`Could not create the Supabase client: ${message}`);
    throw new SupabaseDataError('config', message);
  }

  try {
    return await operation(supabase);
  } catch (thrown) {
    throw new SupabaseDataError('unknown', messageOf(thrown));
  }
}

/**
 * What Supabase gives back when a request fails. At runtime `code` is missing
 * when the answer was not JSON from PostgREST, e.g. an HTML error page from a
 * gateway, so it is optional here even though `PostgrestError` always has it.
 */
interface RequestError {
  code?: string | undefined;
  message: string;
}

function dataError(error: RequestError, status: number): SupabaseDataError {
  return new SupabaseDataError(kindOf(error, status), error.message);
}

function kindOf(error: RequestError, status: number): SupabaseDataErrorKind {
  // `status` 0 means the request never got an answer: no connection, or a
  // timeout.
  if (status === 0 || status >= 500) {
    return 'unavailable';
  }
  if (status === 429) {
    return 'rate-limited';
  }
  // 42501: no grant, which is what `anon` gets. Otherwise a 401 from PostgREST
  // (e.g. PGRST301, an expired token).
  if (error.code === '42501' || status === 401) {
    return 'not-signed-in';
  }
  return 'unknown';
}

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : 'Unknown error';
}
