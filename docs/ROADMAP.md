# Veikart

Planlagte faser og funksjoner.

**Et roadmap-punkt er ikke tillatelse til å implementere det.** Implementer bare når brukeren eksplisitt ber om det. Faser kan omprioriteres. Detaljert nåstatus står i `PROJECT_STATE.md`; her står bare grov status per fase.

Sist oppdatert: 2026-10-23 (MVP-en er komplett, F7 lukket, F8 steg 1–8 bygget, F9 pågår: første APK installert)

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
| **F7** | Robusthet og tilgjengelighet: klokka ved retur til appen, kontrast, trykkflater og overskrifter. Resten av kandidatene (feiltilstander, ytelse i lister) tas som egne oppgaver når feil dukker opp. Ikon og splash er flyttet til F8, og «klar for daglig personlig bruk» til F9 | Steg 1 og 2 er håndtestet av brukeren | Lukket 2026-10-22 etter steg 1, klokka leses på nytt når appen kommer tilbake i forgrunnen (D-024), og steg 2, tilgjengelighet (kontrast, trykkflater, overskrifter). Begge er bygget og håndtestet av brukeren («testen gikk bra», uten detaljer), ikke kodegjennomgått |
| **F8** | Identitet og design: navn og app-ID, designretning (mockup først), tema med lys og mørk modus som følger telefonen, språk (tekster ut av komponentene, engelsk og norsk), oppsettet skjerm for skjerm, logo, appikon og splash | Appen har navn, ikon og et enhetlig utseende i lys og mørk modus, godkjent av brukeren i Expo Go | Pågår: brukeren godkjente planen 2026-10-22. Steg 1 (navn og app-ID, D-025) og steg 2 (designretning og logo, D-026) er ferdige; steg 3 (tema med lys og mørk modus, 3a og 3b) er bygget og håndtestet av brukeren (2026-10-22); steg 4 (språk, D-027) er besluttet, og 4a (språklaget, datoene og tekstene utenfor React) er bygget og håndtestet av brukeren (2026-10-23); 4b (tekstene i komponentene og skjermene) er bygget og håndtestet av brukeren (2026-10-23); steg 5 (Seriedetaljer) er bygget og håndtestet av brukeren (2026-10-23); steg 6 (Oversikt og fanelinje) er bygget og håndtestet av brukeren (2026-10-23); steg 7 (Søk, Mine serier og innlogging) er neste |
| **F9** | Egen build: APK bygget lokalt (D-028) på brukerens egen Android, en periode med daglig bruk | Appen er klar for daglig personlig bruk | Pågår: første APK bygget og installert 2026-10-23, og brukeren sier «Det funker!» (uten detaljer per punkt). Perioden med daglig bruk har begynt; feil brukeren finner, tas som egne oppgaver |

### Steg i F8 og F9

Avtalt med brukeren 2026-10-22: «release» betyr først en APK på egen telefon (ikke butikk). Designet får finpuss med samme enkelhet som i dag, pluss mørk modus som følger telefonen. Claude foreslår navnekandidater og lager logoforslag som SVG. Hvert steg avtales og testes for seg; et steg er ikke tillatelse til det neste.

1. **Navn og app-ID** (D-025, ferdig 2026-10-22): appen skal bli internasjonal (brukeren), så norske navn er ute. **EpisodeHub beholdes midlertidig** (ledig ifølge brukeren; visningsnavnet kan byttes senere), med `slug` og `scheme` `episodehub` og Android-pakkenavnet `no.andreasulvund.episodehub`. iOS bundle-ID avgjøres før iOS-build. Navnet vurderes på nytt før eventuell butikk.
2. **Designretning og logo som mockup** (D-026, ferdig 2026-10-22; valgt: retning «rolig» med radene i Oversikt som i «plakat først», og logo 1). Slik var steget planlagt: en privat side med 2–3 retninger på Oversikt og Seriedetaljer i lys og mørk, og 2–3 logoforslag som SVG. Kontrasten regnes ut for begge paletter (AA, som i F7 steg 2). Avgjør også om appen skal ha egen skrift. `PRODUCT.md` oppdateres med mørk modus.
3. **Tema med lys og mørk modus** (godkjent og bygget i to omganger, 3a og 3b, 2026-10-22; håndtestet av brukeren): løsningen er to paletter i `src/theme.ts` og en `useTheme()` som bygger på `useColorScheme()`, uten provider; drøftes før koden skrives. Dekker også `userInterfaceStyle: "automatic"`, header og fanelinje, `placeholderTextColor` og indikatorfarger. Kan deles i 3a (tema, navigasjon, basekomponenter) og 3b (resten av komponentene). Android trenger `expo-system-ui` i en development build; den er installert (brukeren sa ja 2026-10-22).
4. **Språk** (steg 4, D-027 besluttet 2026-10-22; 4a bygget samme dag, 4b bygget 2026-10-23): tekstene flyttes ut av komponentene til språkfiler med engelsk som grunnspråk og norsk som oversettelse, språket følger telefonen, og datoer og flertall følger språket. Ligger før skjermomleggingen så de samme filene ikke åpnes to ganger. Valgt: et eget typet språklag og `expo-localization` som eneste nye pakke (brukeren sa ja). 4a er språklaget, datoformatene og tekstene som bygges utenfor React; 4b er komponentene og skjermene. Gjør ikke selve oversettelsen til flere språk enn engelsk og norsk.
5. **Oppsettet skjerm for skjerm** (steg 5–7): Seriedetaljer, så Oversikt, så Søk, Mine serier og innlogging. Rekkefølgen kan endres.
6. **Appikon og splash** (steg 8, bygget 2026-10-23): PNG-filer fra den valgte SVG-en (ikon, Android adaptive icon med monokrom variant, splash i lys og mørk). Brukerens valg: `sharp` kjørt én gang utenfor repoet (ingen pakke i repoet) og `expo-splash-screen` installert. Ikke sett i en build før F9.
7. **F9, egen build** (D-028, første APK 2026-10-23): brukeren valgte lokalt bygg på Windows i stedet for EAS Build. Gjort: JDK 17, Android SDK 36 og miljøvariabler installert, `prebuild` og `gradlew assembleRelease` (kun `arm64-v8a`), APK kopiert til telefonen med USB. Ingen `eas.json` og ingen EAS-variabler (`.env` leses ved bygging). Gjenstår: en periode med daglig bruk. Ikke bekreftet av brukeren i detalj: ikon, adaptive icon (rund maske, temaikon), splash i lys og mørk, språkskifte med `key={locale}`, `Intl` i Hermes og temaet i en build. EAS Build er et åpent alternativ hvis det lokale oppsettet blir tungt å vedlikeholde. Butikkene (se «Før offentlig publisering») vurderes først etter F9.

## Senere ideer

Hvert punkt krever en eksplisitt beslutning (og vanligvis en post i `DECISIONS.md`) før det planlegges i detalj.

- Varsler når nye episoder publiseres. Krever development build (Expo Go støtter ikke remote push på Android).
- «Nytt siden sist»-dashboard.
- Synk av TVmaze-data til Supabase (Edge Functions, cron).
- Norsk strømmetilgjengelighet via en ekstra datakilde.
- Manuelt temavalg (lys eller mørk uavhengig av telefonen). Mørk modus som følger telefonen er planlagt i F8.

## Før offentlig publisering

Må løses før appen legges ut i App Store og Google Play. Ikke nødvendig for personlig bruk.

- Kontosletting i appen (krav fra Apple og Google) og personvernerklæring.
- Registrering i appen, e-postbekreftelse og passordreset (eller bytte til engangskode). Alt dette krever egen SMTP (D-019).
- Egen SMTP for innloggings-e-post. Supabases innebygde e-posttjeneste er ment for testing: den sender bare til teammedlemmer, maks 2 e-poster i timen, og malene kan ikke redigeres uten egen SMTP.
- Sosial innlogging, hvis ønsket (Apple krever et personvernvennlig alternativ hvis tredjeparts innlogging tilbys).
- Endelig appnavn (D-025 beholder EpisodeHub midlertidig; visningsnavnet kan byttes også etter publisering, men sjekk varemerke først) og iOS bundle-ID. Android-pakkenavnet er satt og kan ikke endres etter publisering.
- Avklare konsekvenser av TVmazes lisens (CC BY-SA) for en offentlig app.
- EAS Build og Submit, TestFlight og intern testing, feilovervåking.
