const PUBLISHABLE_KEY_PREFIX = 'sb_publishable_';
const SECRET_KEY_PREFIX = 'sb_secret_';

export type SupabaseConfig = {
  url: string;
  publishableKey: string;
};

export type RawSupabaseConfig = {
  url: string | undefined;
  publishableKey: string | undefined;
};

/**
 * Validates the public Supabase settings read from the environment.
 *
 * Throws an Error that says what is wrong and how to fix it. It is meant for
 * the developer and is never shown to users. The messages never contain the
 * key itself.
 *
 * Only publishable keys are accepted. Secret keys and the legacy `service_role`
 * key bypass Row Level Security and must never be in the app bundle. Legacy
 * `anon` keys are rejected too: they cannot be told apart from `service_role`
 * without decoding them, and Supabase is phasing them out.
 */
export function readSupabaseConfig(raw: RawSupabaseConfig): SupabaseConfig {
  const url = raw.url?.trim();
  const publishableKey = raw.publishableKey?.trim();

  if (!url) {
    throw new Error(
      'EXPO_PUBLIC_SUPABASE_URL is missing. Copy .env.example to .env, fill in the values and restart the dev server.',
    );
  }
  if (!isHttpsUrl(url)) {
    throw new Error(
      'EXPO_PUBLIC_SUPABASE_URL must be an https URL such as https://<project>.supabase.co.',
    );
  }

  if (!publishableKey) {
    throw new Error(
      'EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY is missing. Copy .env.example to .env, fill in the values and restart the dev server.',
    );
  }
  if (publishableKey.startsWith(SECRET_KEY_PREFIX)) {
    throw new Error(
      'EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY holds a secret key. Secret keys bypass Row Level Security and must never be in the app. Use the publishable key (sb_publishable_...) from Settings > API Keys.',
    );
  }
  if (!publishableKey.startsWith(PUBLISHABLE_KEY_PREFIX)) {
    throw new Error(
      'EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY is not a publishable key. Expected sb_publishable_...; legacy anon and service_role keys are not accepted.',
    );
  }

  return { url, publishableKey };
}

function isHttpsUrl(value: string): boolean {
  try {
    return new URL(value).protocol === 'https:';
  } catch {
    return false;
  }
}
