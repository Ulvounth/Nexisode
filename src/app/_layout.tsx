import { QueryClientProvider } from '@tanstack/react-query';
import { Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useMemo } from 'react';

import { SessionProvider } from '@/auth/SessionProvider';
import { createNavigationTheme } from '@/navigationTheme';
import { createQueryClient } from '@/query/queryClient';
import { useTheme } from '@/useTheme';

const queryClient = createQueryClient();

export default function RootLayout() {
  const { scheme, colors } = useTheme();
  const navigationTheme = useMemo(
    () => createNavigationTheme(scheme, colors),
    [scheme, colors],
  );

  return (
    <QueryClientProvider client={queryClient}>
      <SessionProvider>
        <ThemeProvider value={navigationTheme}>
          <StatusBar style="auto" />
          <Stack>
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="show/[id]" options={{ title: 'Serie' }} />
          </Stack>
        </ThemeProvider>
      </SessionProvider>
    </QueryClientProvider>
  );
}
