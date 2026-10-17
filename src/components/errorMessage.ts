import { SupabaseAuthError } from '@/supabase';
import { TvmazeError } from '@/tvmaze';

/** User-facing text for an error from a data fetch or from signing in or out. */
export function errorMessage(error: unknown): string {
  if (error instanceof SupabaseAuthError) {
    return authErrorMessage(error);
  }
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

function authErrorMessage(error: SupabaseAuthError): string {
  // No default branch, as above.
  switch (error.kind) {
    case 'config':
      return 'Innloggingen kunne ikke startes. Prøv å starte appen på nytt.';
    case 'invalid-credentials':
      return 'Feil e-post eller passord.';
    case 'email-not-confirmed':
      return 'E-postadressen er ikke bekreftet.';
    case 'rate-limited':
      return 'For mange forsøk. Vent litt og prøv igjen.';
    case 'unavailable':
      return 'Får ikke kontakt med innloggingstjenesten. Sjekk nettet og prøv igjen.';
    case 'unknown':
      return 'Noe gikk galt. Prøv igjen.';
  }
}
