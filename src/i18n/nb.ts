import type { MessageKey } from './en';

/** Norwegian (bokmål) texts. Must have every key from `en.ts`. */
export const nb: Record<MessageKey, string> = {
  'airing.today': 'I dag',
  'airing.tomorrow': 'I morgen',
  'airing.at': '{day} kl. {time}',

  'overview.today': 'I dag',
  'overview.upcoming': 'Neste 7 dager',
  'overview.recent': 'Nylig publisert',

  'season.label': 'Sesong {season}',
  'episode.numbers': 'Sesong {season}, episode {number}',
  'episode.count.one': '{count} episode',
  'episode.count.other': '{count} episoder',

  'follow.follow': 'Følg',
  'follow.unfollow': 'Slutt å følge',
  'follow.following': 'Følger …',
  'follow.unfollowing': 'Slutter å følge …',

  'status.running': 'Pågår',
  'status.ended': 'Avsluttet',
  'status.in-development': 'Under utvikling',
  'status.to-be-determined': 'Ikke avgjort',
  'status.unknown': 'Ukjent',

  'error.generic': 'Noe gikk galt. Prøv igjen.',
  'error.tvmaze.not-found': 'Fant ikke det du lette etter.',
  'error.tvmaze.rate-limited':
    'TVmaze har fått for mange forespørsler akkurat nå. Vent litt og prøv igjen.',
  'error.tvmaze.timeout': 'TVmaze svarer ikke. Prøv igjen om litt.',
  'error.tvmaze.network': 'Ingen forbindelse. Sjekk nettet og prøv igjen.',
  'error.tvmaze.server': 'TVmaze har problemer akkurat nå. Prøv igjen senere.',
  'error.tvmaze.invalid-response':
    'Fikk uventede data fra TVmaze. Prøv igjen senere.',
  'error.tvmaze.aborted': 'Forespørselen ble avbrutt. Prøv igjen.',
  'error.data.config':
    'Appen kunne ikke koble til tjenesten. Prøv å starte appen på nytt.',
  'error.data.not-signed-in': 'Du er ikke logget inn. Logg inn og prøv igjen.',
  'error.data.rate-limited': 'For mange forespørsler. Vent litt og prøv igjen.',
  'error.data.unavailable':
    'Får ikke kontakt med tjenesten. Sjekk nettet og prøv igjen.',
  'error.auth.config':
    'Innloggingen kunne ikke startes. Prøv å starte appen på nytt.',
  'error.auth.invalid-credentials': 'Feil e-post eller passord.',
  'error.auth.email-not-confirmed': 'E-postadressen er ikke bekreftet.',
  'error.auth.rate-limited': 'For mange forsøk. Vent litt og prøv igjen.',
  'error.auth.unavailable':
    'Får ikke kontakt med innloggingstjenesten. Sjekk nettet og prøv igjen.',
};
