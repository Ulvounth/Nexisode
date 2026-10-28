import { setDeviceLocales } from '@/i18n';

import { legalPageUrl, SITE_URL } from './legal';

describe('legalPageUrl', () => {
  it('gives the page in the language of the phone', () => {
    setDeviceLocales(['nb-NO']);
    expect(legalPageUrl('privacy')).toBe(`${SITE_URL}/nb/privacy.html`);

    setDeviceLocales(['en-US']);
    expect(legalPageUrl('privacy')).toBe(`${SITE_URL}/en/privacy.html`);
  });

  it('uses English for a language the app has no texts for', () => {
    setDeviceLocales(['fr-FR']);

    expect(legalPageUrl('terms')).toBe(`${SITE_URL}/en/terms.html`);
  });

  it('names the page after its file in site/', () => {
    setDeviceLocales(['en-US']);

    expect(legalPageUrl('support')).toBe(`${SITE_URL}/en/support.html`);
    expect(legalPageUrl('licenses')).toBe(`${SITE_URL}/en/licenses.html`);

    setDeviceLocales(['nb-NO']);

    expect(legalPageUrl('licenses')).toBe(`${SITE_URL}/nb/licenses.html`);
  });
});
