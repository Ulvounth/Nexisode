import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import { localDay } from '@/domain/day';

import { freshNow } from './freshNow';

/**
 * The time the screen shows things for. It is read again when the screen gets
 * focus (the tab is opened, or the user comes back from a show) if the last
 * reading is a minute old or more, and on a render after the day has changed.
 * That is not enough to keep a screen exact: nothing renders by itself when time
 * passes, and focus is the navigation's, not the app's, so coming back from
 * another app does not count. It does mean that a tab left open overnight shows
 * the right day as soon as the user visits it.
 *
 * Setting state while rendering is how React adjusts state to something that
 * changed since last time, here the day.
 */
export function useNowOnFocus(): Date {
  const [now, setNow] = useState(() => new Date());

  const current = new Date();
  if (localDay(now) !== localDay(current)) {
    setNow(current);
  }

  useFocusEffect(
    useCallback(() => {
      // Focus also comes with the first render, a few milliseconds after `now`
      // was read. Returning the same Date then means no second render.
      setNow((previous) => freshNow(previous, new Date()));
    }, []),
  );

  return now;
}
