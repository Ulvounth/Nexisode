import { getLocales } from 'expo-localization';
import { useSyncExternalStore } from 'react';

export type Language = 'en' | 'nb';

/** The language of the texts, and the locale tag that `Intl` formats dates by. */
export interface LocaleChoice {
  language: Language;
  locale: string;
}

const FALLBACK: LocaleChoice = { language: 'en', locale: 'en' };

function supportedLanguage(tag: string): Language | undefined {
  const code = tag.split(/[-_]/)[0]?.toLowerCase();
  switch (code) {
    case 'en':
      return 'en';
    // Nynorsk and the old 'no' code get the bokmål texts: there are none of their own.
    case 'nb':
    case 'nn':
    case 'no':
      return 'nb';
    default:
      return undefined;
  }
}

/**
 * The first language in the phone's list that the app has texts for, with that
 * entry's tag (so 'nb-NO' formats dates the Norwegian way). English if none
 * match. The tag is the one of the matching entry, never a later one: a phone
 * with French first and Norwegian second gets Norwegian text and dates, not
 * Norwegian text with French dates.
 */
export function chooseLocale(tags: readonly string[]): LocaleChoice {
  for (const tag of tags) {
    const language = supportedLanguage(tag);
    if (language !== undefined) {
      return { language, locale: tag };
    }
  }
  return FALLBACK;
}

let current: LocaleChoice = chooseLocale(deviceTags());
const listeners = new Set<() => void>();

function deviceTags(): string[] {
  return getLocales().map((locale) => locale.languageTag);
}

export function getLanguage(): Language {
  return current.language;
}

export function getLocale(): string {
  return current.locale;
}

/**
 * Sets the phone's language list, which is where the language is read from.
 * Listeners are told only if the result differs. Tests call this directly,
 * since Jest has no phone.
 */
export function setDeviceLocales(tags: readonly string[]): void {
  const next = chooseLocale(tags);
  if (next.language === current.language && next.locale === current.locale) {
    return;
  }
  current = next;
  listeners.forEach((listener) => listener());
}

/**
 * Reads the phone's language list again. Android does not restart the app when
 * the language changes, so this runs when the app returns to the foreground
 * (D-027).
 */
export function refreshLanguage(): void {
  setDeviceLocales(deviceTags());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/**
 * The current locale tag, for a component that must be drawn again when it
 * changes. The texts and dates come from plain functions that read the current
 * language when they are called, so nothing redraws by itself.
 */
export function useLocale(): string {
  return useSyncExternalStore(subscribe, getLocale);
}
