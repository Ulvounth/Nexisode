import { TvmazeError } from './errors';
import { createRateLimiter } from './rateLimiter';

const BASE_URL = 'https://api.tvmaze.com';

// Retry policy (D-014). Worst case is about 27 seconds: three 8 s attempts plus waits.
const MAX_ATTEMPTS = 3;
const TIMEOUT_MS = 8000;
// Wait before retry n is base * 2^(n-1): 1 s, 2 s. For 429 without Retry-After: 2 s, 4 s.
const BACKOFF_BASE_MS = 1000;
const RATE_LIMIT_BACKOFF_BASE_MS = 2000;
// If TVmaze asks us to wait longer than this, fail instead of leaving the user on a spinner.
const MAX_RETRY_AFTER_MS = 10_000;

// TVmaze promises at least 20 calls per 10 s per IP address (D-003). We stay at
// 15 so other devices behind the same IP have room (D-021).
const RATE_LIMIT_CALLS = 15;
const RATE_LIMIT_WINDOW_MS = 10_000;
const rateLimiter = createRateLimiter({
  maxCalls: RATE_LIMIT_CALLS,
  windowMs: RATE_LIMIT_WINDOW_MS,
});

export interface RequestOptions {
  /** Cancels the request, including pending retries. */
  signal?: AbortSignal;
}

type AttemptResult =
  | { ok: true; data: unknown }
  | { ok: false; error: TvmazeError; retryAfterMs: number | null };

type AttemptFailure = Extract<AttemptResult, { ok: false }>;

function abortedError(): TvmazeError {
  return new TvmazeError('aborted', 'The request was cancelled');
}

function isRetryable(error: TvmazeError): boolean {
  switch (error.kind) {
    case 'rate-limited':
    case 'timeout':
    case 'network':
      return true;
    case 'server':
      return error.status !== undefined && error.status >= 500;
    default:
      return false;
  }
}

// Retry-After can also be an HTTP date; we only handle seconds and fall back to the default wait.
function parseRetryAfter(header: string | null): number | null {
  if (header === null || !/^\d+$/.test(header.trim())) {
    return null;
  }
  return Number(header.trim()) * 1000;
}

// Returns the wait before the next attempt, or null when we should give up.
function waitBeforeRetry(
  failure: AttemptFailure,
  attempt: number,
): number | null {
  if (failure.error.kind === 'rate-limited') {
    if (failure.retryAfterMs !== null) {
      return failure.retryAfterMs <= MAX_RETRY_AFTER_MS
        ? failure.retryAfterMs
        : null;
    }
    return RATE_LIMIT_BACKOFF_BASE_MS * 2 ** (attempt - 1);
  }
  return BACKOFF_BASE_MS * 2 ** (attempt - 1);
}

function sleep(ms: number, signal: AbortSignal | undefined): Promise<void> {
  return new Promise((resolve, reject) => {
    const onAbort = () => {
      clearTimeout(timer);
      reject(abortedError());
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    signal?.addEventListener('abort', onAbort);
  });
}

async function attemptRequest(
  url: string,
  callerSignal: AbortSignal | undefined,
): Promise<AttemptResult> {
  // The timeout is set up by hand: AbortSignal.timeout and AbortSignal.any
  // are not guaranteed to exist in React Native.
  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, TIMEOUT_MS);
  const onCallerAbort = () => controller.abort();
  callerSignal?.addEventListener('abort', onCallerAbort);

  try {
    // The timer stays active while the body is read, so a stalled body also times out.
    const response = await fetch(url, { signal: controller.signal });

    if (response.status === 429) {
      return {
        ok: false,
        error: new TvmazeError('rate-limited', 'TVmaze rate limit hit', 429),
        retryAfterMs: parseRetryAfter(response.headers.get('Retry-After')),
      };
    }
    if (response.status === 404) {
      return {
        ok: false,
        error: new TvmazeError('not-found', 'Not found at TVmaze', 404),
        retryAfterMs: null,
      };
    }
    if (!response.ok) {
      return {
        ok: false,
        error: new TvmazeError(
          'server',
          `TVmaze responded with HTTP ${response.status}`,
          response.status,
        ),
        retryAfterMs: null,
      };
    }

    // Read as text and parse here, so a body that is not JSON is told apart
    // from a network failure without relying on which SyntaxError fetch throws.
    const text = await response.text();
    try {
      return { ok: true, data: JSON.parse(text) };
    } catch {
      return {
        ok: false,
        error: new TvmazeError('invalid-response', 'TVmaze sent invalid JSON'),
        retryAfterMs: null,
      };
    }
  } catch {
    // Caller cancellation takes priority: it must never be retried.
    if (callerSignal?.aborted) {
      return { ok: false, error: abortedError(), retryAfterMs: null };
    }
    if (timedOut) {
      return {
        ok: false,
        error: new TvmazeError('timeout', 'TVmaze did not respond in time'),
        retryAfterMs: null,
      };
    }
    return {
      ok: false,
      error: new TvmazeError('network', 'Could not reach TVmaze'),
      retryAfterMs: null,
    };
  } finally {
    clearTimeout(timer);
    callerSignal?.removeEventListener('abort', onCallerAbort);
  }
}

/** GETs a TVmaze path and returns the parsed JSON. Throws TvmazeError. */
export async function getJson(
  path: string,
  options: RequestOptions = {},
): Promise<unknown> {
  const { signal } = options;
  const url = `${BASE_URL}${path}`;

  for (let attempt = 1; ; attempt++) {
    if (signal?.aborted) {
      throw abortedError();
    }

    // Every attempt takes a slot, retries included. The wait happens here,
    // before attemptRequest starts the timeout, so time in the queue never
    // counts as TVmaze being slow.
    await rateLimiter.acquire(signal);
    // The caller can cancel between the slot being granted and this line, and
    // attemptRequest only listens for a cancellation that happens after it.
    if (signal?.aborted) {
      throw abortedError();
    }

    const result = await attemptRequest(url, signal);
    if (result.ok) {
      return result.data;
    }

    if (attempt >= MAX_ATTEMPTS || !isRetryable(result.error)) {
      throw result.error;
    }
    const wait = waitBeforeRetry(result, attempt);
    if (wait === null) {
      throw result.error;
    }
    await sleep(wait, signal);
  }
}
