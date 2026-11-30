import { SupabaseAuthError } from '@/supabase';

/**
 * How long the code step waits before it offers a new code. Supabase allows one
 * per address per minute and answers `rate-limited` before that (D-035).
 */
export const RESEND_WAIT_MS = 60_000;

/** The codes the project sends have 6 digits; the field takes up to 10 (D-035). */
const CODE_PATTERN = /^\d{6,10}$/;

/**
 * Whether `input` can be a code. A code pasted from the e-mail may have a space
 * or a line break, which `verifySignupCode` removes, so it is ignored here too.
 */
export function isCodeComplete(input: string): boolean {
  return CODE_PATTERN.test(input.replace(/\s/g, ''));
}

/** Whole seconds from `now` until `availableAt` (ms), rounded up; 0 when passed. */
export function secondsUntil(availableAt: number, now: number): number {
  return Math.max(0, Math.ceil((availableAt - now) / 1000));
}

/** Whether «Send ny kode» can be pressed: the wait is over and nothing is running. */
export function canResend(secondsLeft: number, busy: boolean): boolean {
  return !busy && secondsLeft === 0;
}

/**
 * Whether signing in failed because the account exists but its code was never
 * entered. The user then goes to the code step instead of reading an error.
 */
export function isUnconfirmedAccount(error: unknown): boolean {
  return (
    error instanceof SupabaseAuthError && error.kind === 'email-not-confirmed'
  );
}

/**
 * Whether a new password failed because the session from the code is gone, so
 * that trying again cannot help and a new code is needed (D-036).
 */
export function isRecoverySessionLost(error: unknown): boolean {
  return error instanceof SupabaseAuthError && error.kind === 'session-lost';
}

/**
 * Whether asking for a new code was refused for sending too often. Usually a
 * code went out less than a minute ago and is on its way, so it is not shown as
 * a failure. The project's hourly e-mail quota gives the same error, and the two
 * cannot be told apart (kind `rate-limited`), so the texts must be true for both.
 */
export function isCodeSentRecently(error: unknown): boolean {
  return error instanceof SupabaseAuthError && error.kind === 'rate-limited';
}
