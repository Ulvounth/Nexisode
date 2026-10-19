import { getJson } from './client';
import { TvmazeError } from './errors';

// The limiter has its own tests. Here it is replaced so each test decides when
// a slot is granted.
const mockAcquire = jest.fn<Promise<void>, [AbortSignal | undefined]>();
jest.mock('./rateLimiter', () => ({
  createRateLimiter: () => ({
    acquire: (signal?: AbortSignal) => mockAcquire(signal),
  }),
}));

function deferred(): { promise: Promise<void>; resolve: () => void } {
  let resolve: () => void = () => {};
  const promise = new Promise<void>((done) => {
    resolve = done;
  });
  return { promise, resolve };
}

function jsonResponse(
  body: unknown,
  status = 200,
  headers: Record<string, string> = {},
): Response {
  return new Response(JSON.stringify(body), { status, headers });
}

function hangUntilAborted(
  _input: Parameters<typeof fetch>[0],
  init?: RequestInit,
): Promise<Response> {
  return new Promise((_resolve, reject) => {
    init?.signal?.addEventListener('abort', () => reject(new Error('Aborted')));
  });
}

// Attaches handlers before the timers move, so a rejection is never unhandled.
async function settleAfter(promise: Promise<unknown>, ms: number) {
  const outcome = promise.then(
    (value) => ({ value }),
    (error: unknown) => ({ error }),
  );
  await jest.advanceTimersByTimeAsync(ms);
  return outcome;
}

describe('getJson', () => {
  let fetchMock: jest.SpiedFunction<typeof fetch>;

  beforeEach(() => {
    jest.useFakeTimers();
    fetchMock = jest.spyOn(globalThis, 'fetch');
    mockAcquire.mockReset().mockResolvedValue(undefined);
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it('returns the parsed JSON from the TVmaze base URL', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({ hello: 'world' }));

    await expect(getJson('/shows/1')).resolves.toEqual({ hello: 'world' });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0]?.[0]).toBe('https://api.tvmaze.com/shows/1');
  });

  it('throws not-found on 404 without retrying', async () => {
    fetchMock.mockResolvedValue(jsonResponse(null, 404));

    const outcome = await settleAfter(getJson('/shows/0'), 0);
    expect(outcome).toHaveProperty('error', expect.any(TvmazeError));
    expect(outcome).toMatchObject({
      error: { kind: 'not-found', status: 404 },
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('throws server on other 4xx without retrying', async () => {
    fetchMock.mockResolvedValue(jsonResponse(null, 400));

    const outcome = await settleAfter(getJson('/search/shows?q='), 0);
    expect(outcome).toMatchObject({ error: { kind: 'server', status: 400 } });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('throws invalid-response on invalid JSON without retrying', async () => {
    fetchMock.mockResolvedValue(new Response('<html>oops</html>'));

    const outcome = await settleAfter(getJson('/shows/1'), 0);
    expect(outcome).toMatchObject({ error: { kind: 'invalid-response' } });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  describe('HTTP 429', () => {
    it('waits for Retry-After, then retries', async () => {
      fetchMock
        .mockResolvedValueOnce(jsonResponse(null, 429, { 'Retry-After': '3' }))
        .mockResolvedValueOnce(jsonResponse({ ok: true }));

      const promise = getJson('/shows/1');
      await jest.advanceTimersByTimeAsync(2999);
      expect(fetchMock).toHaveBeenCalledTimes(1);

      await jest.advanceTimersByTimeAsync(1);
      expect(fetchMock).toHaveBeenCalledTimes(2);
      await expect(promise).resolves.toEqual({ ok: true });
    });

    it('waits 2 s and then 4 s when Retry-After is missing', async () => {
      fetchMock
        .mockResolvedValueOnce(jsonResponse(null, 429))
        .mockResolvedValueOnce(jsonResponse(null, 429))
        .mockResolvedValueOnce(jsonResponse({ ok: true }));

      const promise = getJson('/shows/1');
      await jest.advanceTimersByTimeAsync(1999);
      expect(fetchMock).toHaveBeenCalledTimes(1);
      await jest.advanceTimersByTimeAsync(1);
      expect(fetchMock).toHaveBeenCalledTimes(2);

      await jest.advanceTimersByTimeAsync(3999);
      expect(fetchMock).toHaveBeenCalledTimes(2);
      await jest.advanceTimersByTimeAsync(1);
      expect(fetchMock).toHaveBeenCalledTimes(3);
      await expect(promise).resolves.toEqual({ ok: true });
    });

    it('falls back to the default wait when Retry-After is not a number', async () => {
      fetchMock
        .mockResolvedValueOnce(
          jsonResponse(null, 429, {
            'Retry-After': 'Wed, 21 Oct 2026 07:28:00 GMT',
          }),
        )
        .mockResolvedValueOnce(jsonResponse({ ok: true }));

      const promise = getJson('/shows/1');
      await jest.advanceTimersByTimeAsync(2000);
      await expect(promise).resolves.toEqual({ ok: true });
    });

    it('gives up with rate-limited after three attempts', async () => {
      fetchMock.mockResolvedValue(jsonResponse(null, 429));

      const outcome = await settleAfter(getJson('/shows/1'), 2000 + 4000);
      expect(outcome).toMatchObject({
        error: { kind: 'rate-limited', status: 429 },
      });
      expect(fetchMock).toHaveBeenCalledTimes(3);
    });

    it('fails at once when Retry-After is longer than 10 s', async () => {
      fetchMock.mockResolvedValue(
        jsonResponse(null, 429, { 'Retry-After': '60' }),
      );

      const outcome = await settleAfter(getJson('/shows/1'), 0);
      expect(outcome).toMatchObject({ error: { kind: 'rate-limited' } });
      expect(fetchMock).toHaveBeenCalledTimes(1);
    });
  });

  describe('server errors', () => {
    it('retries a 5xx after 1 s', async () => {
      fetchMock
        .mockResolvedValueOnce(jsonResponse(null, 503))
        .mockResolvedValueOnce(jsonResponse({ ok: true }));

      const promise = getJson('/shows/1');
      await jest.advanceTimersByTimeAsync(999);
      expect(fetchMock).toHaveBeenCalledTimes(1);
      await jest.advanceTimersByTimeAsync(1);
      await expect(promise).resolves.toEqual({ ok: true });
    });

    it('gives up with server after three attempts, waiting 1 s and 2 s', async () => {
      fetchMock.mockResolvedValue(jsonResponse(null, 502));

      const outcome = await settleAfter(getJson('/shows/1'), 1000 + 2000);
      expect(outcome).toMatchObject({ error: { kind: 'server', status: 502 } });
      expect(fetchMock).toHaveBeenCalledTimes(3);
    });
  });

  describe('network failures', () => {
    it('retries a network error and then succeeds', async () => {
      fetchMock
        .mockRejectedValueOnce(new TypeError('Network request failed'))
        .mockResolvedValueOnce(jsonResponse({ ok: true }));

      const promise = getJson('/shows/1');
      await jest.advanceTimersByTimeAsync(1000);
      await expect(promise).resolves.toEqual({ ok: true });
    });

    it('gives up with network after three attempts', async () => {
      fetchMock.mockRejectedValue(new TypeError('Network request failed'));

      const outcome = await settleAfter(getJson('/shows/1'), 1000 + 2000);
      expect(outcome).toMatchObject({ error: { kind: 'network' } });
      expect(fetchMock).toHaveBeenCalledTimes(3);
    });
  });

  describe('timeout', () => {
    it('retries after 8 s of silence plus 1 s of backoff', async () => {
      fetchMock.mockImplementation(hangUntilAborted);
      const controller = new AbortController();

      const promise = getJson('/shows/1', { signal: controller.signal });
      await jest.advanceTimersByTimeAsync(8999);
      expect(fetchMock).toHaveBeenCalledTimes(1);
      await jest.advanceTimersByTimeAsync(1);
      expect(fetchMock).toHaveBeenCalledTimes(2);

      // The second attempt hangs too; cancel it so the test ends cleanly.
      controller.abort();
      await expect(promise).rejects.toMatchObject({ kind: 'aborted' });
    });

    it('gives up with timeout after three attempts', async () => {
      fetchMock.mockImplementation(hangUntilAborted);

      // 3 x 8 s of silence, plus 1 s and 2 s of backoff.
      const outcome = await settleAfter(getJson('/shows/1'), 27_000);
      expect(outcome).toMatchObject({ error: { kind: 'timeout' } });
      expect(fetchMock).toHaveBeenCalledTimes(3);
    });
  });

  describe('rate limiting', () => {
    it('takes a slot before every attempt, retries included', async () => {
      fetchMock
        .mockResolvedValueOnce(jsonResponse(null, 503))
        .mockResolvedValueOnce(jsonResponse({ ok: true }));
      const controller = new AbortController();

      const promise = getJson('/shows/1', { signal: controller.signal });
      await jest.advanceTimersByTimeAsync(1000);

      await expect(promise).resolves.toEqual({ ok: true });
      expect(mockAcquire).toHaveBeenCalledTimes(2);
      expect(mockAcquire).toHaveBeenNthCalledWith(1, controller.signal);
      expect(mockAcquire).toHaveBeenNthCalledWith(2, controller.signal);
    });

    it('does not send the request, or start the timeout, until the slot is granted', async () => {
      const slot = deferred();
      mockAcquire.mockReturnValueOnce(slot.promise);
      fetchMock.mockResolvedValueOnce(jsonResponse({ ok: true }));

      const promise = getJson('/shows/1');
      // Far longer than the 8 s timeout.
      await jest.advanceTimersByTimeAsync(60_000);
      expect(fetchMock).not.toHaveBeenCalled();

      slot.resolve();
      await expect(promise).resolves.toEqual({ ok: true });
      expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    it('throws aborted when cancelled while waiting for a slot', async () => {
      mockAcquire.mockImplementationOnce(
        (signal) =>
          new Promise<void>((_resolve, reject) => {
            signal?.addEventListener('abort', () =>
              reject(new TvmazeError('aborted', 'The request was cancelled')),
            );
          }),
      );
      const controller = new AbortController();

      const promise = getJson('/shows/1', { signal: controller.signal });
      await jest.advanceTimersByTimeAsync(100);
      controller.abort();

      await expect(promise).rejects.toMatchObject({ kind: 'aborted' });
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it('does not send the request when cancelled just after the slot was granted', async () => {
      const controller = new AbortController();
      // attemptRequest only hears an abort that comes after it has started, so
      // getJson has to look again once the slot is in hand.
      mockAcquire.mockImplementationOnce(() => {
        controller.abort();
        return Promise.resolve();
      });

      const outcome = await settleAfter(
        getJson('/shows/1', { signal: controller.signal }),
        0,
      );

      expect(outcome).toMatchObject({ error: { kind: 'aborted' } });
      expect(fetchMock).not.toHaveBeenCalled();
    });
  });

  describe('cancellation', () => {
    it('throws aborted without calling fetch when the signal is already aborted', async () => {
      const controller = new AbortController();
      controller.abort();

      const outcome = await settleAfter(
        getJson('/shows/1', { signal: controller.signal }),
        0,
      );
      expect(outcome).toMatchObject({ error: { kind: 'aborted' } });
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it('throws aborted, without retrying, when cancelled during a request', async () => {
      fetchMock.mockImplementation(hangUntilAborted);
      const controller = new AbortController();

      const promise = getJson('/shows/1', { signal: controller.signal });
      await jest.advanceTimersByTimeAsync(100);
      controller.abort();

      await expect(promise).rejects.toMatchObject({ kind: 'aborted' });
      await jest.advanceTimersByTimeAsync(60_000);
      expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    it('throws aborted when cancelled while waiting to retry', async () => {
      fetchMock.mockResolvedValue(jsonResponse(null, 503));
      const controller = new AbortController();

      const promise = getJson('/shows/1', { signal: controller.signal });
      await jest.advanceTimersByTimeAsync(500);
      controller.abort();

      await expect(promise).rejects.toMatchObject({ kind: 'aborted' });
      await jest.advanceTimersByTimeAsync(60_000);
      expect(fetchMock).toHaveBeenCalledTimes(1);
    });
  });
});
