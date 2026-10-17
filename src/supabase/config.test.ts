import { readSupabaseConfig } from './config';

const URL_VALUE = 'https://abcdefgh.supabase.co';
const KEY_VALUE = 'sb_publishable_exampleexampleexample';

describe('readSupabaseConfig', () => {
  it('accepts an https URL and a publishable key', () => {
    expect(
      readSupabaseConfig({ url: URL_VALUE, publishableKey: KEY_VALUE }),
    ).toEqual({ url: URL_VALUE, publishableKey: KEY_VALUE });
  });

  it('trims whitespace around the values', () => {
    expect(
      readSupabaseConfig({
        url: ` ${URL_VALUE}\n`,
        publishableKey: `  ${KEY_VALUE} `,
      }),
    ).toEqual({ url: URL_VALUE, publishableKey: KEY_VALUE });
  });

  it.each([
    ['missing', undefined],
    ['empty', ''],
    ['blank', '   '],
  ])('rejects a %s URL', (_label, url) => {
    expect(() =>
      readSupabaseConfig({ url, publishableKey: KEY_VALUE }),
    ).toThrow('EXPO_PUBLIC_SUPABASE_URL is missing');
  });

  it.each([
    ['not a URL', 'abcdefgh.supabase.co'],
    ['plain http', 'http://abcdefgh.supabase.co'],
    ['another scheme', 'ftp://abcdefgh.supabase.co'],
  ])('rejects a URL that is %s', (_label, url) => {
    expect(() =>
      readSupabaseConfig({ url, publishableKey: KEY_VALUE }),
    ).toThrow('must be an https URL');
  });

  it.each([
    ['missing', undefined],
    ['empty', ''],
    ['blank', '   '],
  ])('rejects a %s key', (_label, publishableKey) => {
    expect(() =>
      readSupabaseConfig({ url: URL_VALUE, publishableKey }),
    ).toThrow('EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY is missing');
  });

  it('rejects a secret key and does not repeat it in the message', () => {
    const secret = 'sb_secret_doNotLeakThisValue';
    expect(() =>
      readSupabaseConfig({ url: URL_VALUE, publishableKey: secret }),
    ).toThrow('holds a secret key');
    expect(() =>
      readSupabaseConfig({ url: URL_VALUE, publishableKey: secret }),
    ).not.toThrow(secret);
  });

  it('rejects a legacy JWT key (anon or service_role) and does not repeat it', () => {
    const legacy = 'eyJhbGciOiJIUzI1NiJ9.doNotLeakThisValue.signature';
    expect(() =>
      readSupabaseConfig({ url: URL_VALUE, publishableKey: legacy }),
    ).toThrow('is not a publishable key');
    expect(() =>
      readSupabaseConfig({ url: URL_VALUE, publishableKey: legacy }),
    ).not.toThrow(legacy);
  });
});
