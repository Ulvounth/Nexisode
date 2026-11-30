# Prosjektstatus

Sist oppdatert: 2026-11-30

Handoff for nye Claude-sesjoner. Skrives om ved hver statusendring: utdatert status erstattes, ikke bygges på. Ikke en changelog. Hold under ca. 80 linjer.

Detaljert historikk per steg til og med 2026-10-29 (hva som ble gjort, kodegjennomgangsfunn, testpunkter): `git show 3399ef5:docs/PROJECT_STATE.md`.

## Kort status

- **MVP-en (F0a–F6), F7 (robusthet og tilgjengelighet) og F8 (identitet og design, steg 1–8) er bygget.**
- **F10, klar for butikk (D-030), pågår:** steg 3 (juridisk grunnlag og lisenser, D-034), 4 (innstillinger, D-032), 5 (kontosletting, D-033) og 6a (registrering med kode, D-035) er ferdige, håndtestet i Expo Go på Android og pushet. **Neste er 6b, glemt passord.**
- **F9, daglig bruk:** brukeren har ikke gjort noe med prosjektet fra 2026-10-29 til 2026-11-30 (egen opplysning).
- **Det hostede Supabase-prosjektet `episodehub` er pauset** (`INACTIVE`, sjekket 2026-11-30). Til brukeren har gjenopprettet det i dashboardet, virker verken innlogging, registrering, fulgte serier eller sette episoder.
- **Ny APK bygget 2026-11-30** (Nexisode, `no.andreasulvund.nexisode`, 29,1 MB), med alt til og med steg 6a. **Ikke installert eller prøvd ennå.** Filen: `android/app/build/outputs/apk/release/app-release.apk` (slettes ved neste `prebuild`). Den gamle appen «EpisodeHub» på telefonen er en annen app (D-031) og kan avinstalleres.

## Hva fungerer nå

Ifølge brukerens tester i Expo Go (rapporter uten detaljer per punkt). Struktur og dataflyt står i `ARCHITECTURE.md`.

- **Faner:** *Oversikt* (*I dag*, *Neste 7 dager*, *Nylig publisert*, D-022), *Søk* (D-016) og *Mine serier* (innlogging og «Opprett konto» med kodesteg når utlogget, lista over fulgte serier når innlogget).
- **Seriedetaljer** (D-017): info, sesonger, «Følg», *Neste å se*, *Neste sending* og markering av sette episoder (D-023).
- **Innstillinger** bak tannhjulet (D-032): e-post, «Logg ut», «Slett konto» (D-033), språk, versjon, TVmaze, personvern, vilkår, lisenser og kontakt.
- **Språk** engelsk og norsk etter telefonen (D-027). **Lys og mørk modus** (D-026).
- **Dato for strømmeserier** rettes i TVmaze-modulen (D-029).
- **Offentlige sider** i `site/` på `https://nexisode.andreasulvund.no` (Cloudflare Pages, utrulling fra `main`).
- Verifisert 2026-11-30: `npm run typecheck`, `npm run lint` og `npm test` (824 tester, 48 suiter) er grønne, og release-bygget lykkes.

## Hostet infrastruktur (ikke i repoet)

- Supabase-prosjektet `episodehub` (ref `eldcqbyqkepfiwarkzvv`, eu-west-1), gratisplan, som pauses uten aktivitet. CLI-en er koblet til det. Kontoen har to andre prosjekter som ikke er våre (`roboconnect`, `stockagent`): bruk bare `--linked`, aldri `--project-ref` for dem.
- **Kjør aldri `supabase config push` uten `config diff` først.** `supabase/config.toml` har `enable_signup = false` og ingen SMTP, mens det hostede prosjektet har registrering på, Resend som SMTP, malen «Confirm sign up» og 6-sifrede koder (D-035). Avviket er kjent og ikke rettet.
- «Max rows» er 1000. Tabellene `followed_shows` og `watched_episodes` og funksjonen `delete_own_account` er anvendt. Claude har aldri lest radene.
- `ulvund_a@hotmail.com` er brukerens ekte konto og skal ikke røres av tester. Testkontoene er slettet.
- E-post: DNS for `andreasulvund.no` ligger hos one.com, SPF på roten nevner bare Resend. `contact@andreasulvund.no` virker ifølge brukeren.
- `.env` finnes lokalt og er ignorert av git.

## Pågående / uferdig arbeid

Ingen halvferdig kode. Venter på brukeren:

1. Gjenopprette Supabase-prosjektet.
2. Installere APK-en og prøve det som ikke kan prøves i Expo Go: ikon, rund maske og temaikon, splash i lys og mørk, språkskifte (`key={locale}` kan nullstille navigasjonen), datoer og flertall i Hermes, språkraden i innstillingene, innlogging, og at appen virker uten PC-en.
3. Se på datoene for strømmeserier (f.eks. «Spillet», og en japansk og en amerikansk kveldsserie): rettelsene etter kodegjennomgangen av D-029 er ikke prøvd av brukeren.

## Neste planlagte oppgave

**F10 steg 6b (glemt passord), ikke startet.** Avtales med brukeren før noe bygges, og krever at Supabase-prosjektet kjører. Kodeflyten må observeres mot prosjektet før feiltyper og tekster designes (som i 6a): `resetPasswordForEmail`, malen «Reset password» med `{{ .Token }}` på engelsk og norsk (settes av brukeren i dashboardet), `verifyOtp` med `type: 'recovery'` og så `updateUser({ password })`. En ubekreftet konto beholder passordet fra første registrering (D-035).

Rekkefølgen videre står i «Steg i F10» i `ROADMAP.md`. Et roadmap-punkt er ikke tillatelse til å implementere det.

## Åpent før butikk

- **Steg 1:** søk etter lignende navn («Nexie», «Next Episode») og i begge butikkene, iOS bundle-ID, Apple Developer og trader-status, 12 Android-testere.
- **Steg 2:** ingenting er prøvd på iOS. Ta med tastaturet for koden, `AppState`, headeren og `Linking.openSettings()`.
- **Steg 7:** Supabase-plan (Pro ble anbefalt senest før den lukkede testen), rådgiveradvarslene, «Leaked password protection» (av), CAPTCHA, tofaktor. «Minst 6 tegn» er hardkodet i appen.
- **Steg 8:** lisenslista mangler native biblioteker (D-034; hjelpeskriptene er borte, fremgangsmåten står i «Offentlige sider» i `ARCHITECTURE.md`). APK-en ber om tillatelser appen ikke trenger.
- **Tekster:** brukeren har ikke lest de engelske tekstene i appen eller lisenssidene. Juridiske tekster er Claudes utkast. Ikke verifisert mot Supabase: IP-behandling, sletting i sikkerhetskopier og logger, og region slik erklæringen beskriver dem.

## Ikke bekreftet

- TalkBack er aldri prøvd, og stor systemskrift er ikke bekreftet. Den neste å se er bare markert med farge på sirkelen.
- Registrering: utløpt kode, rate limits, og hvorfor e-posten havnet i søppelpost hos Hotmail.
- Ytelse: første lasting med mange serier (D-021) og rate-begrenseren mot ekte TVmaze.
- Oversikten ved dårlig nett («Kunne ikke oppdatere») og når sendetidspunkt eller midnatt passeres.
- RLS for `watched_episodes` er verifisert på databasenivå, ikke gjennom API-et med en ekte JWT.
- Japan-unntaket og andre lands strømmetjenester i D-029 (se konsekvensene der).
- Ikke kodegjennomgått: F7, F8 steg 3, 4b, 7 og 8, og F10 steg 4.
- Ingen automatiske tester av skjermer, komponenter eller de fleste hooks (krever `@testing-library/react-native`, ikke besluttet).

## Kjente bugs og blockers

- **Supabase pauset**, se over.
- En fulgt serie som forsvinner fra TVmaze kan ikke tas ut av lista (usannsynlig, ikke løst).
- Lange lister fylles over tid på grunn av rate-begrenseren (15 kall per 10 s, første inn først ut), så et søk rett etter oppstart kan vente.
- Mine serier oppdateres ikke ved fanebytte (D-016). Skjermer som står urørt, regner ikke om dag og klokkeslett (D-022, D-024).
- «Logg inn for å følge» gir ingen vei tilbake til serien (D-020).
- Uten nett ved oppstart kan «Henter innlogging …» stå i opptil ca. 25 s. Utlogging uten nett tilbakekaller ikke tokenet på serveren.
- Supabase-rådgiveren (sist 2026-10-27): `rls_auto_enable()` kan nås av `anon` og `authenticated` (ikke fra en migrasjon), «Leaked password protection» er av, og `delete_own_account()` er `SECURITY DEFINER` (tilsiktet).
- `npm start` kan skrive feil rutetyper i watch-modus; omstart retter det (D-008).
- `npm audit`: 53 sårbarheter (sist målt i oktober 2026), i hovedsak verktøykjeden; `audit fix` er ikke kjørt.
- npm 12 blokkerer installasjonsscript for `unrs-resolver` og `@parcel/watcher`; ingenting godkjennes uten brukerens ja.
- `expo.install.exclude` har `jest` og `@types/jest` (D-012). `expo-doctor` meldte patch-versjoner bak 2026-10-23; ikke kjørt eller oppgradert siden.

## Midlertidige antakelser

- Repomappen og Supabase-prosjektet heter fortsatt EpisodeHub og `episodehub` (D-031). Android-pakkenavnet kan endres til første opplasting i Google Play.
- Android er primær testplattform. Claude pusher aldri; brukeren pusher selv.

## Utviklingsmiljø

Windows 11, Node 24.18, npm 12. For APK (D-028): Microsoft OpenJDK 17, Android SDK i `%LOCALAPPDATA%\Android\Sdk`, og `cmake\3.22.1\bin\ninja.exe` byttet med 1.13.2. EAS CLI er ikke installert. Supabase CLI ligger som devDependency (`npx supabase`). Versjoner står i `package.json`.

## Kommandoer

- `npm install`, `npm run typecheck`, `npm run lint` (`-- --fix` retter formatering), `npm test`
- `npm start` (skann QR-koden i Expo Go)
- APK: se «Bygg av APK» i `ARCHITECTURE.md`
- Etter en ny migrasjon: `npx supabase gen types typescript --linked --schema public` (D-020)
