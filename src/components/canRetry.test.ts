import { SupabaseDataError, type SupabaseDataErrorKind } from '@/supabase';
import { TvmazeError, type TvmazeErrorKind } from '@/tvmaze';

import { canRetry } from './canRetry';

const retryableKinds: TvmazeErrorKind[] = [
  'rate-limited',
  'timeout',
  'network',
  'server',
  'invalid-response',
  'aborted',
];

describe('canRetry', () => {
  it('is false when the show does not exist', () => {
    expect(canRetry(new TvmazeError('not-found', 'details', 404))).toBe(false);
  });

  it.each(retryableKinds)('is true for %s', (kind) => {
    expect(canRetry(new TvmazeError(kind, 'details'))).toBe(true);
  });

  it('is false when the Supabase client cannot be created', () => {
    expect(canRetry(new SupabaseDataError('config', 'details'))).toBe(false);
  });

  const retryableDataKinds: SupabaseDataErrorKind[] = [
    'not-signed-in',
    'rate-limited',
    'unavailable',
    'unknown',
  ];

  it.each(retryableDataKinds)('is true for the data error %s', (kind) => {
    expect(canRetry(new SupabaseDataError(kind, 'details'))).toBe(true);
  });

  it('is true for other errors', () => {
    expect(canRetry(new Error('boom'))).toBe(true);
    expect(canRetry('not even an error')).toBe(true);
  });
});
