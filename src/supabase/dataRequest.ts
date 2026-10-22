import type { SupabaseClient } from '@supabase/supabase-js';

import { getSupabase } from './client';
import type { Database } from './database.types';
import { SupabaseDataError, type SupabaseDataErrorKind } from './errors';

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
export async function execute<R>(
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

export function dataError(
  error: RequestError,
  status: number,
): SupabaseDataError {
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
