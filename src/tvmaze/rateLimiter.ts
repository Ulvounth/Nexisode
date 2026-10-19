import { TvmazeError } from './errors';

export interface RateLimiter {
  /**
   * Resolves when the caller may send one request. Rejects with an `aborted`
   * TvmazeError if `signal` aborts first; a caller that gives up in the queue
   * uses no slot.
   */
  acquire(signal?: AbortSignal): Promise<void>;
}

interface Waiter {
  resolve: () => void;
  /** Stops listening for the caller's abort once the slot is granted. */
  detach: () => void;
}

function abortedError(): TvmazeError {
  return new TvmazeError('aborted', 'The request was cancelled');
}

/**
 * Lets at most `maxCalls` requests start in any window of `windowMs`. A slot
 * is free again `windowMs` after it was granted, so a burst goes through at
 * once and the rest follow as the oldest slots expire. Waiters are served in
 * the order they arrived.
 */
export function createRateLimiter(options: {
  maxCalls: number;
  windowMs: number;
}): RateLimiter {
  const { maxCalls, windowMs } = options;
  // When each slot in use was granted, oldest first.
  let grantedAt: number[] = [];
  const queue: Waiter[] = [];
  let timer: ReturnType<typeof setTimeout> | null = null;

  function stopTimer(): void {
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
  }

  // Grants slots to as many waiters as fit, then sleeps until the oldest slot
  // expires if anyone is left waiting.
  function pump(): void {
    stopTimer();
    const now = Date.now();
    // A slot from the future means the clock was set back. Treat it as
    // expired: otherwise we could wait for as long as the clock moved.
    grantedAt = grantedAt.filter(
      (granted) => granted <= now && now - granted < windowMs,
    );

    while (grantedAt.length < maxCalls) {
      const waiter = queue.shift();
      if (!waiter) {
        break;
      }
      waiter.detach();
      grantedAt.push(now);
      waiter.resolve();
    }

    const oldest = grantedAt[0];
    if (queue.length > 0 && oldest !== undefined) {
      timer = setTimeout(pump, oldest + windowMs - now);
    }
  }

  function acquire(signal?: AbortSignal): Promise<void> {
    if (signal?.aborted) {
      return Promise.reject(abortedError());
    }
    return new Promise<void>((resolve, reject) => {
      const onAbort = () => {
        const index = queue.indexOf(waiter);
        if (index !== -1) {
          queue.splice(index, 1);
        }
        if (queue.length === 0) {
          stopTimer();
        }
        reject(abortedError());
      };
      const waiter: Waiter = {
        resolve,
        detach: () => signal?.removeEventListener('abort', onAbort),
      };
      signal?.addEventListener('abort', onAbort);
      queue.push(waiter);
      pump();
    });
  }

  return { acquire };
}
