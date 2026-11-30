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
  'common.link-failed': 'Kunne ikke åpne lenken',
  'session.loading': 'Henter innlogging …',

  'show.title': 'Serie',
  'show.not-found': 'Fant ikke serien.',
  'show.loading': 'Henter serie …',
  'show.premiered': 'Premiere {date}',
  'show.ended': 'Sluttet {date}',
  'show.original-platform': 'Originalt på {platform}',
  'show.credit': 'Data fra TVmaze',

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

  'settings.title': 'Innstillinger',
  'settings.account': 'Konto',
  'settings.signed-out': 'Du er ikke logget inn. Logg inn under Mine serier.',
  'settings.go-to-my-shows': 'Gå til Mine serier',
  'settings.delete-account': 'Slett konto',
  'settings.deleting-account': 'Sletter …',
  'settings.delete-title': 'Slette kontoen?',
  'settings.delete-message':
    'Kontoen din slettes for godt, sammen med fulgte serier og sette episoder. Dette kan ikke angres.',
  'settings.delete-cancel': 'Avbryt',
  'settings.delete-failed': 'Kunne ikke slette kontoen',
  'settings.language': 'Språk',
  'settings.language-row': 'Appens språk',
  'settings.language-hint': 'Telefonens innstillinger',
  'settings.open-failed': 'Kunne ikke åpne innstillingene',
  'settings.about': 'Om appen',
  'settings.version': 'Versjon',
  'settings.privacy': 'Personvernerklæring',
  'settings.terms': 'Vilkår',
  'settings.licenses': 'Lisenser',
  'settings.contact': 'Kontakt',

  'sign-in.intro': 'Logg inn for å følge serier.',
  'sign-in.email': 'E-post',
  'sign-in.password': 'Passord',
  'sign-in.fill-in': 'Fyll inn e-post og passord.',
  'sign-in.submit': 'Logg inn',
  'sign-in.submitting': 'Logger inn …',
  'sign-in.to-sign-up': 'Ny her? Opprett konto',
  'sign-in.forgot': 'Glemt passord?',
  'sign-in.password-changed':
    'Passordet er endret. Logg inn med det nye passordet.',

  'reset.intro':
    'Skriv inn e-posten din, så sender vi en kode du kan velge nytt passord med.',
  'reset.fill-in': 'Fyll inn e-post.',
  'reset.submit': 'Send kode',
  'reset.submitting': 'Sender …',
  'reset.code-intro':
    'Hvis {email} har en konto, skal det komme en kode på e-post. Kommer den ikke, vent litt og be om en ny.',
  'reset.resent':
    'Hvis adressen har en konto, skal det komme en ny kode. Det kan ta litt tid.',
  'reset.start-over': 'Be om ny kode',
  'reset.password-intro': 'Velg et nytt passord for {email}.',
  'reset.password': 'Nytt passord',
  'reset.password-fill-in': 'Skriv inn et nytt passord.',
  'reset.save': 'Lagre nytt passord',
  'reset.saving': 'Lagrer …',

  'sign-up.intro': 'Opprett en konto for å følge serier.',
  'sign-up.password-hint': 'Minst 8 tegn.',
  'sign-up.submit': 'Opprett konto',
  'sign-up.submitting': 'Oppretter konto …',
  'sign-up.to-sign-in': 'Har du allerede en konto? Logg inn',

  'code.intro':
    'Hvis adressen kan registreres, har vi sendt en kode til {email}.',
  'code.intro-unconfirmed':
    'Kontoen er ikke bekreftet ennå. Skriv inn koden fra e-posten til {email}, eller be om en ny.',
  'code.hint':
    'E-posten kan havne i søppelpost. Bruk koden fra den nyeste e-posten: en ny kode gjør den forrige ugyldig.',
  'code.field': 'Kode',
  'code.incomplete': 'Skriv inn hele koden fra e-posten.',
  'code.submit': 'Bekreft',
  'code.submitting': 'Bekrefter …',
  'code.resend': 'Send ny kode',
  'code.resend-wait': 'Send ny kode om {seconds} s',
  'code.resending': 'Sender …',
  'code.resent': 'Vi har sendt en ny kode.',
  'code.too-soon':
    'Det er for tidlig å be om en ny kode. Sjekk e-posten, eller prøv igjen om litt.',
  'code.change-email': 'Bruk en annen adresse',
  'code.to-sign-in': 'Logg inn i stedet',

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
  'error.auth.invalid-email': 'E-postadressen er ikke gyldig.',
  'error.auth.weak-password':
    'Passordet er for svakt. Velg et annet og sterkere.',
  'error.auth.same-password': 'Velg et annet passord enn det du har fra før.',
  'error.auth.invalid-code':
    'Koden er feil eller utløpt. Bruk koden fra den nyeste e-posten.',
  'error.auth.session-lost':
    'Økten for å bytte passord er avsluttet. Be om en ny kode.',
  'error.auth.rate-limited': 'For mange forsøk. Vent litt og prøv igjen.',
  'error.auth.unavailable':
    'Får ikke kontakt med innloggingstjenesten. Sjekk nettet og prøv igjen.',
};
