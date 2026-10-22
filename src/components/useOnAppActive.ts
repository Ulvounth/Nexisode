import { useEffect } from 'react';
import { AppState } from 'react-native';

/**
 * Calls `onActive` each time the app comes back to the foreground from another
 * app or a locked screen. The navigation's focus does not cover that: the screen
 * stays focused while the app is in the background.
 *
 * `onActive` should be stable (`useCallback`), or the listener is replaced on
 * every render.
 */
export function useOnAppActive(onActive: () => void): void {
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (status) => {
      if (status === 'active') {
        onActive();
      }
    });
    return () => subscription.remove();
  }, [onActive]);
}
