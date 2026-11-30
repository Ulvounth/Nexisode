import { t } from '@/i18n';
import { SupabaseAuthError, SupabaseDataError } from '@/supabase';
import { TvmazeError } from '@/tvmaze';

/**
 * User-facing text for an error from a data fetch, from the user's own data,
 * or from signing in or out.
 */
export function errorMessage(error: unknown): string {
  if (error instanceof SupabaseAuthError) {
    return authErrorMessage(error);
  }
  if (error instanceof SupabaseDataError) {
    return dataErrorMessage(error);
  }
  if (!(error instanceof TvmazeError)) {
    return t('error.generic');
  }

  // No default branch: adding a TvmazeErrorKind fails to compile until it
  // gets a text here.
  switch (error.kind) {
    case 'not-found':
      return t('error.tvmaze.not-found');
    case 'rate-limited':
      return t('error.tvmaze.rate-limited');
    case 'timeout':
      return t('error.tvmaze.timeout');
    case 'network':
      return t('error.tvmaze.network');
    case 'server':
      return t('error.tvmaze.server');
    case 'invalid-response':
      return t('error.tvmaze.invalid-response');
    case 'aborted':
      return t('error.tvmaze.aborted');
  }
}

function dataErrorMessage(error: SupabaseDataError): string {
  // No default branch, as above.
  switch (error.kind) {
    case 'config':
      return t('error.data.config');
    case 'not-signed-in':
      return t('error.data.not-signed-in');
    case 'rate-limited':
      return t('error.data.rate-limited');
    case 'unavailable':
      return t('error.data.unavailable');
    case 'unknown':
      return t('error.generic');
  }
}

function authErrorMessage(error: SupabaseAuthError): string {
  // No default branch, as above.
  switch (error.kind) {
    case 'config':
      return t('error.auth.config');
    case 'invalid-credentials':
      return t('error.auth.invalid-credentials');
    case 'email-not-confirmed':
      return t('error.auth.email-not-confirmed');
    case 'invalid-email':
      return t('error.auth.invalid-email');
    case 'weak-password':
      return t('error.auth.weak-password');
    case 'same-password':
      return t('error.auth.same-password');
    case 'invalid-code':
      return t('error.auth.invalid-code');
    case 'session-lost':
      return t('error.auth.session-lost');
    case 'rate-limited':
      return t('error.auth.rate-limited');
    case 'unavailable':
      return t('error.auth.unavailable');
    case 'unknown':
      return t('error.generic');
  }
}
