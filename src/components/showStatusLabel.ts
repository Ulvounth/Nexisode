import type { ShowStatus } from '@/domain/show';
import { t } from '@/i18n';

/** User-facing text for a show's status. */
export function showStatusLabel(status: ShowStatus): string {
  // No default branch: adding a ShowStatus fails to compile until it gets a
  // text here.
  switch (status) {
    case 'running':
      return t('status.running');
    case 'ended':
      return t('status.ended');
    case 'in-development':
      return t('status.in-development');
    case 'to-be-determined':
      return t('status.to-be-determined');
    case 'unknown':
      return t('status.unknown');
  }
}
