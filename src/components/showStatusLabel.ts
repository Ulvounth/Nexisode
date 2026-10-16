import type { ShowStatus } from '@/domain/show';

/** User-facing text for a show's status. */
export function showStatusLabel(status: ShowStatus): string {
  // No default branch: adding a ShowStatus fails to compile until it gets a
  // text here.
  switch (status) {
    case 'running':
      return 'Pågår';
    case 'ended':
      return 'Avsluttet';
    case 'in-development':
      return 'Under utvikling';
    case 'to-be-determined':
      return 'Ikke avgjort';
    case 'unknown':
      return 'Ukjent';
  }
}
