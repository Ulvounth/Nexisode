import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { AppState } from 'react-native';

import { readSupabaseConfig } from './config';
import type { Database } from './database.types';
import { secureSessionStorage } from './secureStorage';

let client: SupabaseClient<Database> | undefined;

/**
 * The Supabase client, created on first use.
 *
 * It is not created when the module is imported. A wrong or missing `.env`
 * throws here, where a screen can catch it and show an error state, instead of
 * failing while the whole app loads. Nothing is remembered after a failure, so
 * the next call checks the environment again.
 */
export function getSupabase(): SupabaseClient<Database> {
  client ??= createSupabaseClient();
  return client;
}

function createSupabaseClient(): SupabaseClient<Database> {
  // Expo only inlines EXPO_PUBLIC_* variables written as `process.env.NAME`, so
  // they cannot be read through a variable name.
  const config = readSupabaseConfig({
    url: process.env.EXPO_PUBLIC_SUPABASE_URL,
    publishableKey: process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  });

  const supabase = createClient<Database>(config.url, config.publishableKey, {
    auth: {
      storage: secureSessionStorage,
      autoRefreshToken: true,
      persistSession: true,
      // A native app has no URL to read a session from.
      detectSessionInUrl: false,
    },
  });

  // Supabase recommends refreshing the token only while the app is in the
  // foreground. The listener is added once, together with the client. (After a
  // Fast Refresh of this file in development, a second client and listener
  // appear. That does not happen in a built app.)
  AppState.addEventListener('change', (state) => {
    if (state === 'active') {
      void supabase.auth.startAutoRefresh();
    } else {
      void supabase.auth.stopAutoRefresh();
    }
  });
  // `autoRefreshToken` has already started refreshing. Only 'background' is
  // checked, because the state can be 'unknown' at startup.
  if (AppState.currentState === 'background') {
    void supabase.auth.stopAutoRefresh();
  }

  return supabase;
}
