import { TvmazeError } from '@/tvmaze';

/** User-facing text for an error from a data fetch. */
export function errorMessage(error: unknown): string {
  if (!(error instanceof TvmazeError)) {
    return 'Noe gikk galt. Prøv igjen.';
  }

  // No default branch: adding a TvmazeErrorKind fails to compile until it
  // gets a text here.
  switch (error.kind) {
    case 'not-found':
      return 'Fant ikke det du lette etter.';
    case 'rate-limited':
      return 'TVmaze har fått for mange forespørsler akkurat nå. Vent litt og prøv igjen.';
    case 'timeout':
      return 'TVmaze svarer ikke. Prøv igjen om litt.';
    case 'network':
      return 'Ingen forbindelse. Sjekk nettet og prøv igjen.';
    case 'server':
      return 'TVmaze har problemer akkurat nå. Prøv igjen senere.';
    case 'invalid-response':
      return 'Fikk uventede data fra TVmaze. Prøv igjen senere.';
    case 'aborted':
      return 'Forespørselen ble avbrutt. Prøv igjen.';
  }
}
