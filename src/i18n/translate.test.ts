import { en } from './en';
import { setDeviceLocales } from './language';
import { nb } from './nb';
import { t, tCount } from './translate';

function placeholders(text: string): string[] {
  return (text.match(/\{\w+\}/g) ?? []).sort();
}

describe('the dictionaries', () => {
  // A missing key in nb fails to compile; this checks what the compiler cannot:
  // that a translation keeps the same placeholders as the English text.
  it.each(Object.entries(en))('keeps the placeholders of %s', (key, text) => {
    const translated: Record<string, string> = nb;

    expect(placeholders(translated[key] ?? '')).toEqual(placeholders(text));
  });

  it('has no empty texts', () => {
    for (const text of [...Object.values(en), ...Object.values(nb)]) {
      expect(text.trim()).not.toBe('');
    }
  });

  it('has both plural forms wherever it has one', () => {
    for (const dictionary of [en, nb]) {
      const keys: string[] = Object.keys(dictionary);
      for (const key of keys.filter((k) => k.endsWith('.one'))) {
        expect(keys).toContain(key.replace(/\.one$/, '.other'));
      }
      for (const key of keys.filter((k) => k.endsWith('.other'))) {
        expect(keys).toContain(key.replace(/\.other$/, '.one'));
      }
    }
  });
});

describe('t', () => {
  it('gives the text in the language of the phone', () => {
    setDeviceLocales(['nb-NO']);
    expect(t('airing.tomorrow')).toBe('I morgen');

    setDeviceLocales(['en-US']);
    expect(t('airing.tomorrow')).toBe('Tomorrow');
  });

  it('fills in values, numbers as well as text', () => {
    setDeviceLocales(['en-US']);

    expect(t('episode.numbers', { season: 2, number: 5 })).toBe(
      'Season 2, episode 5',
    );
    expect(t('airing.at', { day: 'Today', time: '20:00' })).toBe(
      'Today at 20:00',
    );
  });

  it('leaves a placeholder without a value as written', () => {
    setDeviceLocales(['en-US']);

    expect(t('season.label')).toBe('Season {season}');
    expect(t('season.label', { other: 1 })).toBe('Season {season}');
  });

  it('does not treat a value as a placeholder', () => {
    setDeviceLocales(['en-US']);

    expect(t('season.label', { season: '{x}' })).toBe('Season {x}');
  });
});

describe('tCount', () => {
  it('picks the singular for one and the plural for the rest', () => {
    setDeviceLocales(['en-US']);

    expect(tCount('episode.count', 1)).toBe('1 episode');
    expect(tCount('episode.count', 0)).toBe('0 episodes');
    expect(tCount('episode.count', 2)).toBe('2 episodes');
  });

  it('follows the language', () => {
    setDeviceLocales(['nb-NO']);

    expect(tCount('episode.count', 1)).toBe('1 episode');
    expect(tCount('episode.count', 3)).toBe('3 episoder');
  });

  it('still works with a tag that Intl.PluralRules cannot use', () => {
    setDeviceLocales(['nb-!!']);

    expect(tCount('episode.count', 1)).toBe('1 episode');
    expect(tCount('episode.count', 2)).toBe('2 episoder');
  });

  it('still works in a runtime without Intl.PluralRules', () => {
    // Hermes is not known to have it. A locale not used elsewhere in this file,
    // since the rules are kept per locale.
    const original = Intl.PluralRules;
    Object.defineProperty(Intl, 'PluralRules', {
      value: undefined,
      configurable: true,
    });
    try {
      setDeviceLocales(['en-AU']);

      expect(tCount('episode.count', 1)).toBe('1 episode');
      expect(tCount('episode.count', 0)).toBe('0 episodes');
      expect(tCount('episode.count', 5)).toBe('5 episodes');
    } finally {
      Object.defineProperty(Intl, 'PluralRules', {
        value: original,
        configurable: true,
      });
    }
  });
});

describe('a text a language lacks', () => {
  it('is shown in English, not as its key', () => {
    const mutable: Record<string, string | undefined> = nb;
    const saved = mutable['airing.today'];
    delete mutable['airing.today'];
    try {
      setDeviceLocales(['nb-NO']);

      expect(t('airing.today')).toBe('Today');
    } finally {
      mutable['airing.today'] = saved;
    }
  });
});
