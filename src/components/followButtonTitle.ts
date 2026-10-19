/**
 * Text on the follow button. While a request runs, the text says what is
 * happening; `followed` is then still the state from before the request.
 */
export function followButtonTitle(followed: boolean, pending: boolean): string {
  if (pending) {
    return followed ? 'Slutter å følge …' : 'Følger …';
  }
  return followed ? 'Slutt å følge' : 'Følg';
}
