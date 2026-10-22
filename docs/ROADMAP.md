# Veikart

Planlagte faser og funksjoner.

**Et roadmap-punkt er ikke tillatelse til å implementere det.** Implementer bare når brukeren eksplisitt ber om det. Faser kan omprioriteres. Detaljert nåstatus står i `PROJECT_STATE.md`; her står bare grov status per fase.

Sist oppdatert: 2026-10-22 (F6 ferdig, MVP-en er komplett, F7 startet)

## Nåværende MVP (F0a–F6)

| Fase | Innhold | Ferdig når | Status |
|---|---|---|---|
| **F0a** | Dokumentasjonsfundament | En ny sesjon etter `/clear` forstår status og neste oppgave uten hjelp | Ferdig 2026-10-16 |
| **F0b** | Expo-prosjekt: TypeScript strict, Expo Router, ESLint (og Prettier), scripts for `typecheck` og `lint`, `.gitignore`, `README.md` | En plassholder-skjerm kjører i Expo Go på Android, og alle checks er grønne | Ferdig 2026-10-16 |
| **F1** | Navigasjonsskjelett: faner (forslag: Oversikt, Søk, Mine serier), rute til seriedetaljer, felles farger og avstander | Man kan navigere mellom tomme skjermer på Android og iOS | Ferdig 2026-10-16 |
| **F2** | TVmaze-modul (timeout, feil og 429, normalisering, tester), søk, seriedetaljer, kreditering | Alle tilstander (loading, empty, error) fungerer, og testene er grønne | Ferdig 2026-10-16 |
| **F3** | Supabase: CLI, EU-prosjekt, `.env` / `.env.example`, klient, innlogging (e-post og passord, D-019) og utlogging, vedvarende økt | Innlogging og utlogging virker, og det ligger ingen hemmeligheter i klienten | Ferdig 2026-10-17 (prøvd på Android i Expo Go) |
| **F4** | Tabell for fulgte serier med RLS, følge og slutte å følge, «Mine serier» | RLS er verifisert: en bruker ser og skriver bare egne rader | Ferdig 2026-10-19 (RLS på databasenivå verifisert 2026-10-17 og 2026-10-19; gjennom appen og API-et med to brukere rapportert bestått av brukeren, uten detaljer) |
| **F5** | Episodeoversikt: *I dag*, *Neste 7 dager*, *Nylig publisert*, og *Neste sending* i seriedetaljer (utsatt fra F2, D-017) | Datologikken er testet for tidssoner, manglende klokkeslett og strømmeslipp | Ferdig 2026-10-21 (D-021, D-022): rate-begrenser, datologikk, *Neste sending* i seriedetaljer, hooken og Oversikt-skjermen (visning, «Prøv igjen», dra-for-å-oppdatere, oppfriskning ved fokus og «publisert» i *I dag*). Prøvd på Android i Expo Go av brukeren (rapport uten detaljer: «fin»). Måling av første lasting med mange serier ble droppet av brukeren |
| **F6** | Tabell for sette episoder med RLS, markering (også «til og med denne»), *Neste å se* | **MVP-en er komplett** | Ferdig 2026-10-22 (D-023): tabell med RLS (verifisert på databasenivå), datalaget, ren logikk, Query-laget og UI i seriedetaljer (sirkel per publiserte episode, «hold inne» for «til og med denne», *Neste å se*). Prøvd på Android i Expo Go av brukeren («alt fungerer og sirkelen er bra», uten detaljer per punkt). Rettelsene etter kodegjennomgangen (feilmelding som `Alert`, «Allerede markert») og en lang serie er rapportert prøvd samme dag («alt fungerer») |

## Nær fremtid (etter MVP)

| Fase | Innhold | Ferdig når | Status |
|---|---|---|---|
| **F7** | Robusthet og finpuss: feiltilstander, ytelse i lister, ikon og splash-skjerm, tilgjengelighet | Appen er klar for daglig personlig bruk | Pågår (startet 2026-10-22): steg 1, klokka leses på nytt når appen kommer tilbake i forgrunnen (D-024), og steg 2, tilgjengelighet (kontrast, trykkflater, overskrifter), er bygget og håndtestet av brukeren («testen gikk bra», uten detaljer). Resten er ikke avtalt |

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
- Registrering i appen, e-postbekreftelse og passordreset (eller bytte til engangskode). Alt dette krever egen SMTP (D-019).
- Egen SMTP for innloggings-e-post. Supabases innebygde e-posttjeneste er ment for testing: den sender bare til teammedlemmer, maks 2 e-poster i timen, og malene kan ikke redigeres uten egen SMTP.
- Sosial innlogging, hvis ønsket (Apple krever et personvernvennlig alternativ hvis tredjeparts innlogging tilbys).
- Appnavn og bundle-ID (kan ikke endres etter publisering).
- Avklare konsekvenser av TVmazes lisens (CC BY-SA) for en offentlig app.
- EAS Build og Submit, TestFlight og intern testing, feilovervåking.
