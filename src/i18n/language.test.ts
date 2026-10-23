import {
  chooseLocale,
  getLanguage,
  getLocale,
  refreshLanguage,
  setDeviceLocales,
} from './language';

describe('chooseLocale', () => {
  it('takes the first language in the list that the app has texts for', () => {
    expect(chooseLocale(['nb-NO', 'en-US'])).toEqual({
      language: 'nb',
      locale: 'nb-NO',
    });
    expect(chooseLocale(['en-GB', 'nb-NO'])).toEqual({
      language: 'en',
      locale: 'en-GB',
    });
  });

  it('skips languages the app has no texts for', () => {
    // Norwegian text with Norwegian dates, not with French ones.
    expect(chooseLocale(['fr-FR', 'nb-NO'])).toEqual({
      language: 'nb',
      locale: 'nb-NO',
    });
  });

  it.each(['nb', 'nb-NO', 'nn-NO', 'no', 'no-NO', 'NB-no', 'nb_NO'])(
    'gives Norwegian for %s',
    (tag) => {
      expect(chooseLocale([tag]).language).toBe('nb');
    },
  );

  it('falls back to English when no language matches or the list is empty', () => {
    const english = { language: 'en', locale: 'en' };

    expect(chooseLocale(['fr-FR', 'de-DE'])).toEqual(english);
    expect(chooseLocale([])).toEqual(english);
    expect(chooseLocale([''])).toEqual(english);
  });
});

describe('the language of the phone', () => {
  it('reads from the list set by setDeviceLocales', () => {
    setDeviceLocales(['nb-NO']);
    expect(getLanguage()).toBe('nb');
    expect(getLocale()).toBe('nb-NO');

    setDeviceLocales(['en-US']);
    expect(getLanguage()).toBe('en');
    expect(getLocale()).toBe('en-US');
  });

  it('is read from the phone again by refreshLanguage', () => {
    // The mock of expo-localization says en-US.
    setDeviceLocales(['nb-NO']);

    refreshLanguage();

    expect(getLocale()).toBe('en-US');
  });
});
