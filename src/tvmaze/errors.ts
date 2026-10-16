export type TvmazeErrorKind =
  | 'not-found'
  | 'rate-limited'
  | 'timeout'
  | 'network'
  | 'server'
  | 'invalid-response'
  | 'aborted';

export class TvmazeError extends Error {
  readonly kind: TvmazeErrorKind;
  /** HTTP status, when the error came from a response. */
  readonly status: number | undefined;

  constructor(kind: TvmazeErrorKind, message: string, status?: number) {
    super(message);
    this.name = 'TvmazeError';
    this.kind = kind;
    this.status = status;
  }
}
