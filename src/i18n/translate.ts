import { type MessageKey, en } from './en';
import { getLanguage, getLocale, type Language } from './language';
import { nb } from './nb';

const dictionaries: Record<Language, Readonly<Record<string, string>>> = {
  en,
  nb,
};

type PluralBase = {
  [K in MessageKey]: K extends `${infer Base}.other` ? Base : never;
}[MessageKey];

/** Keys of texts that are always the same, as opposed to the forms of a plural. */
export type PlainKey = Exclude<MessageKey, `${PluralBase}.${'one' | 'other'}`>;

export type Values = Readonly<Record<string, string | number>>;

/**
 * The text in the current language, or in English if that language lacks it
 * (the types make that impossible for the dictionaries as they are, so this is
 * a net for a text added in the wrong place). Undefined if neither has it.
 */
function lookup(key: string): string | undefined {
  return dictionaries[getLanguage()][key] ?? dictionaries.en[key];
}

function fill(text: string, values: Values | undefined): string {
  if (values === undefined) {
    return text;
  }
  // A placeholder without a value stays as written, so the gap is visible.
  return text.replace(/\{(\w+)\}/g, (placeholder, name: string) => {
    const value = values[name];
    return value === undefined ? placeholder : String(value);
  });
}

/** The text for `key` in the current language, with `{name}`s filled in. */
export function t(key: PlainKey, values?: Values): string {
  return fill(lookup(key) ?? key, values);
}

const pluralRulesByLocale = new Map<string, (count: number) => string>();

/**
 * Picks the plural form of `count` ('one', 'other', …) for `locale`. Builds the
 * `Intl.PluralRules` once per locale. Where the runtime has none, or cannot use
 * the tag, it falls back to English and Norwegian's rule: one for 1, other for
 * the rest. Hermes is not known to have `Intl.PluralRules` (D-027).
 */
function pluralCategory(locale: string, count: number): string {
  let select = pluralRulesByLocale.get(locale);
  if (select === undefined) {
    try {
      const rules = new Intl.PluralRules(locale);
      select = (n) => rules.select(n);
    } catch {
      select = (n) => (n === 1 ? 'one' : 'other');
    }
    pluralRulesByLocale.set(locale, select);
  }
  return select(count);
}

/**
 * The plural form of `key` that fits `count` in the current language, with
 * `{count}` and any other `{name}`s filled in. A form the language has no text
 * for falls back to `.other`.
 */
export function tCount(
  key: PluralBase,
  count: number,
  values?: Values,
): string {
  const category = pluralCategory(getLocale(), count);
  const text = lookup(`${key}.${category}`) ?? lookup(`${key}.other`) ?? key;
  return fill(text, { ...values, count });
}
