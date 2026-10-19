import { TvmazeError } from './errors';
import { createRateLimiter } from './rateLimiter';

// Attaches handlers at once, so a rejection is never unhandled, and lets the
// test ask whether the promise has settled yet.
function track(promise: Promise<void>) {
  const state: { settled: boolean; error: unknown } = {
    settled: false,
    error: undefined,
  };
  promise.then(
    () => {
      state.settled = true;
    },
    (error: unknown) => {
      state.settled = true;
      state.error = error;
    },
  );
  return state;
}

describe('createRateLimiter', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('lets maxCalls through at once', async () => {
    const limiter = createRateLimiter({ maxCalls: 3, windowMs: 1000 });

    const calls = [1, 2, 3].map(() => track(limiter.acquire()));
    await jest.advanceTimersByTimeAsync(0);

    expect(calls.map((call) => call.settled)).toEqual([true, true, true]);
  });

  it('holds the next call until the oldest slot is a full window old', async () => {
    const limiter = createRateLimiter({ maxCalls: 2, windowMs: 1000 });
    track(limiter.acquire());
    track(limiter.acquire());

    const third = track(limiter.acquire());
    await jest.advanceTimersByTimeAsync(999);
    expect(third.settled).toBe(false);

    await jest.advanceTimersByTimeAsync(1);
    expect(third.settled).toBe(true);
  });

  it('frees slots one at a time as each one expires', async () => {
    const limiter = createRateLimiter({ maxCalls: 2, windowMs: 1000 });
    track(limiter.acquire()); // granted at 0
    await jest.advanceTimersByTimeAsync(400);
    track(limiter.acquire()); // granted at 400

    const third = track(limiter.acquire());
    const fourth = track(limiter.acquire());

    await jest.advanceTimersByTimeAsync(599);
    expect(third.settled).toBe(false);
    await jest.advanceTimersByTimeAsync(1); // 1000: the first slot expires
    expect(third.settled).toBe(true);
    expect(fourth.settled).toBe(false);

    await jest.advanceTimersByTimeAsync(399);
    expect(fourth.settled).toBe(false);
    await jest.advanceTimersByTimeAsync(1); // 1400: the second slot expires
    expect(fourth.settled).toBe(true);
  });

  it('serves waiting calls in the order they arrived', async () => {
    const limiter = createRateLimiter({ maxCalls: 1, windowMs: 1000 });
    const order: number[] = [];
    for (const id of [1, 2, 3, 4]) {
      void limiter.acquire().then(() => order.push(id));
    }

    await jest.advanceTimersByTimeAsync(3000);

    expect(order).toEqual([1, 2, 3, 4]);
  });

  it('starts the count again after a quiet period', async () => {
    const limiter = createRateLimiter({ maxCalls: 2, windowMs: 1000 });
    track(limiter.acquire());
    track(limiter.acquire());
    await jest.advanceTimersByTimeAsync(5000);

    const calls = [1, 2].map(() => track(limiter.acquire()));
    await jest.advanceTimersByTimeAsync(0);

    expect(calls.map((call) => call.settled)).toEqual([true, true]);
  });

  describe('cancellation', () => {
    it('rejects with aborted, and uses no slot, when the signal is already aborted', async () => {
      const limiter = createRateLimiter({ maxCalls: 1, windowMs: 1000 });
      const controller = new AbortController();
      controller.abort();

      const cancelled = track(limiter.acquire(controller.signal));
      const next = track(limiter.acquire());
      await jest.advanceTimersByTimeAsync(0);

      expect(cancelled.error).toBeInstanceOf(TvmazeError);
      expect(cancelled.error).toMatchObject({ kind: 'aborted' });
      expect(next.settled).toBe(true);
    });

    it('takes a call that gives up out of the queue without costing the others a slot', async () => {
      const limiter = createRateLimiter({ maxCalls: 1, windowMs: 1000 });
      const controller = new AbortController();
      track(limiter.acquire());
      const cancelled = track(limiter.acquire(controller.signal));
      const waiting = track(limiter.acquire());

      controller.abort();
      await jest.advanceTimersByTimeAsync(0);
      expect(cancelled.error).toMatchObject({ kind: 'aborted' });
      expect(waiting.settled).toBe(false);

      // The call after it is served at the first possible moment, not a
      // window later.
      await jest.advanceTimersByTimeAsync(1000);
      expect(waiting.settled).toBe(true);
      expect(waiting.error).toBeUndefined();
    });

    it('ignores an abort that comes after the slot was granted', async () => {
      const limiter = createRateLimiter({ maxCalls: 1, windowMs: 1000 });
      const controller = new AbortController();
      const granted = track(limiter.acquire(controller.signal));
      await jest.advanceTimersByTimeAsync(0);

      controller.abort();
      await jest.advanceTimersByTimeAsync(0);

      expect(granted.settled).toBe(true);
      expect(granted.error).toBeUndefined();
      // The slot is still in use: a new call has to wait.
      const next = track(limiter.acquire());
      await jest.advanceTimersByTimeAsync(999);
      expect(next.settled).toBe(false);
    });

    it('leaves no timer behind when the last waiting call gives up', async () => {
      const limiter = createRateLimiter({ maxCalls: 1, windowMs: 1000 });
      const controller = new AbortController();
      track(limiter.acquire());
      const cancelled = track(limiter.acquire(controller.signal));
      expect(jest.getTimerCount()).toBe(1);

      controller.abort();
      await jest.advanceTimersByTimeAsync(0);

      expect(cancelled.error).toMatchObject({ kind: 'aborted' });
      expect(jest.getTimerCount()).toBe(0);
    });
  });

  it('does not wait for as long as the clock was set back', async () => {
    jest.setSystemTime(new Date('2026-10-19T12:00:00Z'));
    const limiter = createRateLimiter({ maxCalls: 1, windowMs: 10_000 });
    track(limiter.acquire());

    // The device clock jumps back an hour (a time zone or network time fix).
    jest.setSystemTime(new Date('2026-10-19T11:00:00Z'));
    const next = track(limiter.acquire());
    await jest.advanceTimersByTimeAsync(0);

    expect(next.settled).toBe(true);
  });
});
