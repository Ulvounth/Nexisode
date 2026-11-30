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

/**
 * A new client for choosing a forgotten password (D-036). A recovery code signs
 * in the client that verifies it, so it is verified in this one: the session
 * stays in memory, nothing is stored, and the app's own client never sees it.
 * Throws like `getSupabase` if the environment is wrong.
 */
export function createRecoveryClient(): SupabaseClient<Database> {
  const config = readConfig();
  return createClient<Database>(config.url, config.publishableKey, {
    auth: {
      // Its own name, so it shares nothing with the app's client.
      storageKey: 'nexisode-password-recovery',
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}

function readConfig() {
  // Expo only inlines EXPO_PUBLIC_* variables written as `process.env.NAME`, so
  // they cannot be read through a variable name.
  return readSupabaseConfig({
    url: process.env.EXPO_PUBLIC_SUPABASE_URL,
    publishableKey: process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  });
}

function createSupabaseClient(): SupabaseClient<Database> {
  const config = readConfig();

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
