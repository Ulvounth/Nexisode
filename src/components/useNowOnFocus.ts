import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import { localDay } from '@/domain/day';

import { freshNow } from './freshNow';
import { useOnAppActive } from './useOnAppActive';

/**
 * The time the screen shows things for. It is read again when the screen gets
 * focus (the tab is opened, or the user comes back from a show) and when the app
 * comes back to the foreground (D-024), if the last reading is a minute old or
 * more, and on a render after the day has changed. That is not enough to keep a
 * screen exact: nothing renders by itself when time passes, so a screen left
 * open and untouched in front of the user past midnight stays as it was. It does
 * mean that a screen left overnight shows the right day as soon as the user
 * looks at it again.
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

  // Focus also comes with the first render, a few milliseconds after `now` was
  // read. Returning the same Date then means no second render.
  const refresh = useCallback(() => {
    setNow((previous) => freshNow(previous, new Date()));
  }, []);

  useFocusEffect(refresh);
  useOnAppActive(refresh);

  return now;
}
