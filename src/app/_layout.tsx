import { QueryClientProvider } from '@tanstack/react-query';
import { Stack, ThemeProvider } from 'expo-router';
import { useLocales } from 'expo-localization';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo } from 'react';

import { SessionProvider } from '@/auth/SessionProvider';
import { useOnAppActive } from '@/components/useOnAppActive';
import { refreshLanguage, t, useLocale } from '@/i18n';
import { createNavigationTheme, headerOptions } from '@/navigationTheme';
import { createQueryClient } from '@/query/queryClient';
import { useTheme } from '@/useTheme';

const queryClient = createQueryClient();

export default function RootLayout() {
  const { scheme, colors } = useTheme();
  const navigationTheme = useMemo(
    () => createNavigationTheme(scheme, colors),
    [scheme, colors],
  );

  // The texts come from plain functions that read the language when they are
  // called, so a new language is shown by drawing the screens again. The key
  // does that, and it also resets the navigation, which is fine for something
  // that happens when the user changes the phone's language (D-027).
  const locale = useLocale();
  useOnAppActive(refreshLanguage);
  // Android can also change the language without the app leaving the foreground
  // (the plugin lets the activity handle it), which fires no AppState event.
  const deviceLocales = useLocales();
  useEffect(refreshLanguage, [deviceLocales]);

  return (
    <QueryClientProvider client={queryClient}>
      <SessionProvider>
        <ThemeProvider value={navigationTheme}>
          <StatusBar style="auto" />
          <Stack key={locale} screenOptions={headerOptions}>
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen
              name="show/[id]"
              options={{ title: t('show.title') }}
            />
            <Stack.Screen
              name="settings"
              options={{ title: t('settings.title') }}
            />
          </Stack>
        </ThemeProvider>
      </SessionProvider>
    </QueryClientProvider>
  );
}
