import { t } from '@/i18n';

/**
 * Text on the follow button. While a request runs, the text says what is
 * happening; `followed` is then still the state from before the request.
 */
export function followButtonTitle(followed: boolean, pending: boolean): string {
  if (pending) {
    return followed ? t('follow.unfollowing') : t('follow.following');
  }
  return followed ? t('follow.unfollow') : t('follow.follow');
}
