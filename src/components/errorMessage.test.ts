import { TvmazeError, type TvmazeErrorKind } from '@/tvmaze';

import { errorMessage } from './errorMessage';

// The switch in errorMessage guarantees at compile time that every kind has a
// text; this list lets the test check that the texts differ.
const kinds: TvmazeErrorKind[] = [
  'not-found',
  'rate-limited',
  'timeout',
  'network',
  'server',
  'invalid-response',
  'aborted',
];

describe('errorMessage', () => {
  it('gives every TvmazeError kind its own text', () => {
    const messages = kinds.map((kind) =>
      errorMessage(new TvmazeError(kind, 'details')),
    );

    expect(messages.every((message) => message.length > 0)).toBe(true);
    expect(new Set(messages).size).toBe(messages.length);
  });

  it('does not expose the technical message to the user', () => {
    const message = errorMessage(new TvmazeError('server', 'HTTP 503 at /x'));

    expect(message).not.toContain('503');
  });

  it('falls back to a generic text for errors that are not TvmazeError', () => {
    const generic = errorMessage(new Error('boom'));

    expect(generic).toBe('Noe gikk galt. Prøv igjen.');
    expect(errorMessage('not even an error')).toBe(generic);
  });
});
