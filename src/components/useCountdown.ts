import { useCallback, useEffect, useState } from 'react';

import { secondsUntil } from './codeRules';

type Clock = {
  /** When the countdown ends, ms since the epoch. */
  deadline: number;
  /** The time as of the last tick. */
  now: number;
};

/**
 * Whole seconds left of a countdown that starts at `initialMs`, ticking once a
 * second and stopping at 0. `restart` starts it again.
 *
 * The time is read in the interval and in `restart`, never while rendering, so
 * a render always shows what the last tick or restart saw.
 */
export function useCountdown(initialMs: number): {
  secondsLeft: number;
  restart: (ms: number) => void;
} {
  const [clock, setClock] = useState<Clock>(() => {
    const now = Date.now();
    return { deadline: now + initialMs, now };
  });
  const { deadline } = clock;

  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      setClock((previous) => ({ ...previous, now }));
      if (now >= deadline) {
        clearInterval(interval);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [deadline]);

  const restart = useCallback((ms: number) => {
    const now = Date.now();
    setClock({ deadline: now + ms, now });
  }, []);

  return { secondsLeft: secondsUntil(clock.deadline, clock.now), restart };
}
