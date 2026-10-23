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

  'airing.next': 'Neste sending',

  'tabs.overview': 'Oversikt',
  'tabs.search': 'Søk',
  'tabs.my-shows': 'Mine serier',

  'common.retry': 'Prøv igjen',
  'common.loading': 'Henter …',
  'session.loading': 'Henter innlogging …',

  'show.title': 'Serie',
  'show.not-found': 'Fant ikke serien.',
  'show.loading': 'Henter serie …',
  'show.premiered': 'Premiere {date}',
  'show.ended': 'Sluttet {date}',
  'show.original-platform': 'Originalt på {platform}',
  'show.credit': 'Data fra TVmaze',
  'show.credit-failed': 'Kunne ikke åpne lenken',

  'episodes.loading': 'Henter episoder …',
  'episodes.empty': 'Ingen episoder registrert ennå.',
  'episode.date-not-set': 'Dato ikke satt',
  'episode.mark-label': 'Marker som sett: {episode}',
  'episode.mark-hint': 'Hold inne for å markere alle til og med denne',

  'watching.sign-in': 'Logg inn for å markere episoder som sett.',
  'watching.loading': 'Henter hva du har sett …',
  'watching.next': 'Neste å se',
  'watching.help':
    'Trykk på sirkelen for å markere en episode som sett. Hold inne på en episode for å markere alle til og med den.',
  'watching.saving': 'Lagrer …',
  'watching.save-failed': 'Kunne ikke lagre',

  'marking.already-title': 'Allerede markert',
  'marking.already-message':
    'Alle publiserte episoder til og med {episode} er allerede markert som sett.',
  'marking.confirm-title': 'Marker som sett?',
  'marking.confirm-message.one':
    'Markerer {count} ny episode som sett, fra starten og til og med {episode}.',
  'marking.confirm-message.other':
    'Markerer {count} nye episoder som sett, fra starten og til og med {episode}.',
  'marking.cancel': 'Avbryt',
  'marking.confirm': 'Marker',

  'follow.sign-in': 'Logg inn for å følge',

  'followed.loading': 'Henter serier du følger …',
  'followed.empty':
    'Du følger ingen serier ennå. Finn en serie under Søk og trykk «Følg».',

  'overview.signed-out':
    'Logg inn for å se hva som er nytt og hva som kommer av serier du følger.',
  'overview.go-to-my-shows': 'Gå til Mine serier',
  'overview.empty':
    'Ingen episoder de siste eller neste 7 dagene for serier du følger.',
  'overview.progress': 'Henter serier … {loaded} av {total}',
  'overview.load-failed':
    'Kunne ikke hente {failed} av {total} serier. {message}',
  'overview.refresh-failed':
    'Kunne ikke oppdatere. {message} Oversikten viser det som ble hentet sist.',
  'overview.published': 'publisert',

  'search.placeholder': 'Søk etter serie',
  'search.prompt': 'Søk etter en serie på navn.',
  'search.searching': 'Søker …',
  'search.empty': 'Ingen serier funnet for «{query}».',

  'account.signed-in-as': 'Innlogget som',
  'account.unknown-email': 'ukjent e-post',
  'account.sign-out': 'Logg ut',
  'account.signing-out': 'Logger ut …',

  'sign-in.intro': 'Logg inn for å følge serier.',
  'sign-in.email': 'E-post',
  'sign-in.password': 'Passord',
  'sign-in.fill-in': 'Fyll inn e-post og passord.',
  'sign-in.submit': 'Logg inn',
  'sign-in.submitting': 'Logger inn …',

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
