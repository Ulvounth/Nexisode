import { SupabaseDataError } from '@/supabase';
import { TvmazeError } from '@/tvmaze';

/**
 * Whether "Prøv igjen" can help after this error. A show that does not exist
 * at TVmaze will not appear by asking again, and a client that could not be
 * created (a wrong `.env`) stays broken until the app is restarted. Every other
 * failure can pass.
 */
export function canRetry(error: unknown): boolean {
  if (error instanceof TvmazeError) {
    return error.kind !== 'not-found';
  }
  if (error instanceof SupabaseDataError) {
    return error.kind !== 'config';
  }
  return true;
}
