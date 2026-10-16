import { TvmazeError } from '@/tvmaze';

/**
 * Whether "Prøv igjen" can help after this error. A show that does not exist
 * at TVmaze will not appear by asking again; every other failure can pass.
 */
export function canRetry(error: unknown): boolean {
  return !(error instanceof TvmazeError && error.kind === 'not-found');
}
