# Veikart

Planlagte faser og funksjoner.

**Et roadmap-punkt er ikke tillatelse til å implementere det.** Implementer bare når brukeren eksplisitt ber om det. Faser kan omprioriteres. Detaljert nåstatus står i `PROJECT_STATE.md`; her står bare grov status per fase.

Sist oppdatert: 2026-10-16 (F2-status og *Neste sending* i F5)

## Nåværende MVP (F0a–F6)

| Fase | Innhold | Ferdig når | Status |
|---|---|---|---|
| **F0a** | Dokumentasjonsfundament | En ny sesjon etter `/clear` forstår status og neste oppgave uten hjelp | Ferdig 2026-10-16 |
| **F0b** | Expo-prosjekt: TypeScript strict, Expo Router, ESLint (og Prettier), scripts for `typecheck` og `lint`, `.gitignore`, `README.md` | En plassholder-skjerm kjører i Expo Go på Android, og alle checks er grønne | Ferdig 2026-10-16 |
| **F1** | Navigasjonsskjelett: faner (forslag: Oversikt, Søk, Mine serier), rute til seriedetaljer, felles farger og avstander | Man kan navigere mellom tomme skjermer på Android og iOS | Ferdig 2026-10-16 |
| **F2** | TVmaze-modul (timeout, feil og 429, normalisering, tester), søk, seriedetaljer, kreditering | Alle tilstander (loading, empty, error) fungerer, og testene er grønne | Pågår (alle steg implementert 2026-10-16; manuell test av seriedetaljer i Expo Go gjenstår) |
| **F3** | Supabase: CLI og migrasjoner, EU-prosjekt, `.env` / `.env.example`, klient, innlogging og utlogging, vedvarende økt | Innlogging og utlogging virker, og det ligger ingen hemmeligheter i klienten | Ikke startet |
| **F4** | Tabell for fulgte serier med RLS, følge og slutte å følge, «Mine serier» | RLS er verifisert: en bruker ser og skriver bare egne rader | Ikke startet |
| **F5** | Episodeoversikt: *I dag*, *Denne uken*, *Nylig publisert*, og *Neste sending* i seriedetaljer (utsatt fra F2, D-017) | Datologikken er testet for tidssoner, manglende klokkeslett og strømmeslipp | Ikke startet |
| **F6** | Tabell for sette episoder med RLS, markering (også «til og med denne»), *Neste å se* | **MVP-en er komplett** | Ikke startet |

## Nær fremtid (etter MVP)

| Fase | Innhold | Ferdig når | Status |
|---|---|---|---|
| **F7** | Robusthet og finpuss: feiltilstander, ytelse i lister, ikon og splash-skjerm, tilgjengelighet | Appen er klar for daglig personlig bruk | Ikke startet |

## Senere ideer

Hvert punkt krever en eksplisitt beslutning (og vanligvis en post i `DECISIONS.md`) før det planlegges i detalj.

- Varsler når nye episoder publiseres. Krever development build (Expo Go støtter ikke remote push på Android).
- «Nytt siden sist»-dashboard.
- Synk av TVmaze-data til Supabase (Edge Functions, cron).
- Norsk strømmetilgjengelighet via en ekstra datakilde.
- Mørk modus og temavalg.

## Før offentlig publisering

Må løses før appen legges ut i App Store og Google Play. Ikke nødvendig for personlig bruk.

- Kontosletting i appen (krav fra Apple og Google) og personvernerklæring.
- Egen SMTP for innloggings-e-post (Supabases innebygde e-posttjeneste er ment for testing).
- Sosial innlogging, hvis ønsket (Apple krever et personvernvennlig alternativ hvis tredjeparts innlogging tilbys).
- Appnavn og bundle-ID (kan ikke endres etter publisering).
- Avklare konsekvenser av TVmazes lisens (CC BY-SA) for en offentlig app.
- EAS Build og Submit, TestFlight og intern testing, feilovervåking.
