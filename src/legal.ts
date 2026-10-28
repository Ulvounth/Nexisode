import { getLanguage } from '@/i18n';

/** Where the pages in `site/` are served (D-034). */
export const SITE_URL = 'https://nexisode.andreasulvund.no';

/**
 * The pages the app links to, as their file names in `site/<language>/` without
 * `.html`. The deletion page is not here: the app deletes the account itself, and
 * the page is for people without the app.
 */
export type LegalPage = 'privacy' | 'terms' | 'support' | 'licenses';

/** The address of a page, in the language the app is shown in. */
export function legalPageUrl(page: LegalPage): string {
  return `${SITE_URL}/${getLanguage()}/${page}.html`;
}
