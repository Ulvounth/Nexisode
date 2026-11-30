# Prosjektstatus

Sist oppdatert: 2026-11-30

Handoff for nye Claude-sesjoner. Skrives om ved hver statusendring: utdatert status erstattes, ikke bygges på. Ikke en changelog. Hold under ca. 80 linjer.

Detaljert historikk per steg til og med 2026-10-29 (hva som ble gjort, kodegjennomgangsfunn, testpunkter): `git show 3399ef5:docs/PROJECT_STATE.md`.

## Kort status

- **MVP-en (F0a–F6), F7 (robusthet og tilgjengelighet) og F8 (identitet og design, steg 1–8) er bygget.**
- **F10, klar for butikk (D-030), pågår:** steg 3 (juridisk grunnlag og lisenser, D-034), 4 (innstillinger, D-032), 5 (kontosletting, D-033) og 6 (registrering og glemt passord med kode, D-035 og D-036) er ferdige og håndtestet. 6b er committet og pushet 2026-11-30 (`63a30a0`), og den endrede personvernerklæringen er sjekket på nettet samme dag (begge språk). **Steg 7 (Supabase klar for produksjon, D-037) pågår.**
- **F9, daglig bruk:** brukeren har ikke gjort noe med prosjektet fra 2026-10-29 til 2026-11-30 (egen opplysning).
- **Supabase-prosjektet `episodehub` var pauset og er gjenopprettet av brukeren 2026-11-30.** Sjekket samme dag: `ACTIVE_HEALTHY`, migrasjonene er på plass, og registrering med e-postbekreftelse er på. E-post med 6-sifret kode kom frem samme dag, så SMTP og malen «Reset password» virker.
- **Ny APK bygget 2026-11-30** (Nexisode, `no.andreasulvund.nexisode`, 29,1 MB), på nytt etter 6b, med alt til og med den. Pakkenavn og signatur er kontrollert. **Brukeren har ikke meldt at den er installert eller prøvd.** Filen: `android/app/build/outputs/apk/release/app-release.apk` (slettes ved neste `prebuild`). Den gamle appen «EpisodeHub» på telefonen er en annen app (D-031) og kan avinstalleres.

## Hva fungerer nå

Ifølge brukerens tester i Expo Go (rapporter uten detaljer per punkt). Struktur og dataflyt står i `ARCHITECTURE.md`.

- **Faner:** *Oversikt* (*I dag*, *Neste 7 dager*, *Nylig publisert*, D-022), *Søk* (D-016) og *Mine serier* (innlogging, «Opprett konto» med kodesteg og «Glemt passord?» når utlogget, lista over fulgte serier når innlogget).
- **Seriedetaljer** (D-017): info, sesonger, «Følg», *Neste å se*, *Neste sending* og markering av sette episoder (D-023).
- **Innstillinger** bak tannhjulet (D-032): e-post, «Logg ut», «Slett konto» (D-033), språk, versjon, TVmaze, personvern, vilkår, lisenser og kontakt.
- **Språk** engelsk og norsk etter telefonen (D-027). **Lys og mørk modus** (D-026).
- **Dato for strømmeserier** rettes i TVmaze-modulen (D-029).
- **Offentlige sider** i `site/` på `https://nexisode.andreasulvund.no` (Cloudflare Pages, utrulling fra `main`).
- Verifisert 2026-11-30 (med 6b): `npm run typecheck`, `npm run lint` og `npm test` (866 tester, 48 suiter) er grønne, og release-bygget (APK) lykkes.

## Hostet infrastruktur (ikke i repoet)

- Supabase-prosjektet `episodehub` (ref `eldcqbyqkepfiwarkzvv`, eu-west-1), gratisplan, som pauses uten aktivitet. CLI-en er koblet til det. Kontoen har andre prosjekter som ikke hører til denne appen: bruk bare `--linked`, aldri `--project-ref` for dem.
- **Kjør aldri `supabase config push` uten `config diff` først.** `supabase/config.toml` ble hentet ned 2026-11-30 (`config pull`) og stemmer med det hostede prosjektet, bortsett fra minste passordlengde (8 i filen til brukeren har endret dashboardet). SMTP (Resend) og e-postmalene settes bare i dashboardet og står ikke i filen.
- «Max rows» er 1000. Tabellene `followed_shows` og `watched_episodes` og funksjonen `delete_own_account` er anvendt. Claude har aldri lest radene.
- Brukerens ekte konto (adressen uten `+`) skal ikke røres av tester. Testkontoene fra oktober er slettet; `+test4` (2026-11-30) finnes.
- E-post: DNS for `andreasulvund.no` ligger hos one.com, SPF på roten nevner bare Resend. `contact@andreasulvund.no` virker ifølge brukeren.
- `.env` finnes lokalt og er ignorert av git.
- **GitHub-repoet er offentlig** (siden 2026-11-30). Skriv aldri personopplysninger eller hemmeligheter i filer eller commit-meldinger. Et søk i historikken samme dag fant ingen ekte nøkler eller passord.

## Pågående / uferdig arbeid

Ingen halvferdig kode. Det av F10 steg 7 som gjøres i repoet, er committet 2026-11-30. Venter på brukeren:

1. Installere APK-en og prøve det som ikke kan prøves i Expo Go: ikon, rund maske og temaikon, splash i lys og mørk, språkskifte (`key={locale}` kan nullstille navigasjonen), datoer og flertall i Hermes, språkraden i innstillingene, innlogging, og at appen virker uten PC-en.
2. Se på datoene for strømmeserier (f.eks. «Spillet», og en japansk og en amerikansk kveldsserie): rettelsene etter kodegjennomgangen av D-029 er ikke prøvd av brukeren.
3. Slette testkontoen (`+test4`) i Supabase-dashboardet.
4. **Sette minste passordlengde til 8** i Supabase-dashboardet (Authentication, Sign In / Providers, Email, «Minimum password length»). Appen sier allerede «Minst 8 tegn», og `config.toml` har 8.
5. **Tofaktor på Supabase-kontoen** (Account, Security): to autentiseringsapper eller lagrede gjenopprettingskoder.

## Neste planlagte oppgave

**Fullføre F10 steg 7 (D-037).** Gjort 2026-11-30: kjøreretten til `rls_auto_enable()` er fjernet med en migrasjon (anvendt og kontrollert), `config.toml` er hentet ned fra det hostede prosjektet, og hjelpeteksten for passord sier 8 tegn (APK-en har fortsatt 6). Gjenstår: brukerens to innstillinger i dashboardet (punkt 4 og 5 over), så `npx supabase config diff` skal bare vise SMTP og `password_requirements`. Pro-plan og beskyttelse mot lekkede passord tas rett før den lukkede testen, og CAPTCHA er utsatt.

Sist ferdig: 6b, glemt passord (D-036). Kodegjennomgått (5 funn, alle rettet) og håndtestet av brukeren 2026-11-30 («testen gikk bra», uten detaljer per punkt). Testlisten hadde samme passord og en adresse uten konto som egne punkter, men hva appen viste er ikke rapportert.

Rekkefølgen videre står i «Steg i F10» i `ROADMAP.md`. Et roadmap-punkt er ikke tillatelse til å implementere det.

## Åpent før butikk

- **Steg 1:** søk etter lignende navn («Nexie», «Next Episode») og i begge butikkene, iOS bundle-ID, Apple Developer og trader-status, 12 Android-testere.
- **Steg 2:** ingenting er prøvd på iOS. Ta med tastaturet for koden, `AppState`, headeren og `Linking.openSettings()`.
- **Steg 7:** Supabase Pro i en egen organisasjon rett før den lukkede testen (sikkerhetskopier, ingen pause), og da «Leaked password protection». CAPTCHA er ikke satt opp og må **ikke** slås på i dashboardet før appen sender en token. SSL-tvang og grensene i dashboardet er ikke gjennomgått.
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

- Supabase på gratisplan pauses uten aktivitet (skjedde i november 2026), og da virker ingen konto-funksjoner.
- En fulgt serie som forsvinner fra TVmaze kan ikke tas ut av lista (usannsynlig, ikke løst).
- Lange lister fylles over tid på grunn av rate-begrenseren (15 kall per 10 s, første inn først ut), så et søk rett etter oppstart kan vente.
- Mine serier oppdateres ikke ved fanebytte (D-016). Skjermer som står urørt, regner ikke om dag og klokkeslett (D-022, D-024).
- «Logg inn for å følge» gir ingen vei tilbake til serien (D-020).
- Uten nett ved oppstart kan «Henter innlogging …» stå i opptil ca. 25 s. Utlogging uten nett tilbakekaller ikke tokenet på serveren.
- Supabase-rådgiveren (2026-11-30) melder to advarsler: «Leaked password protection» er av (krever Pro), og `delete_own_account()` er `SECURITY DEFINER` (tilsiktet).
- `npm start` kan skrive feil rutetyper i watch-modus; omstart retter det (D-008).
- `npm audit`: 53 sårbarheter (sist målt i oktober 2026), i hovedsak verktøykjeden; `audit fix` er ikke kjørt.
- npm 12 blokkerer installasjonsscript for `unrs-resolver` og `@parcel/watcher`; ingenting godkjennes uten brukerens ja.
- `expo.install.exclude` har `jest` og `@types/jest` (D-012). `expo-doctor` meldte patch-versjoner bak 2026-10-23; ikke kjørt eller oppgradert siden.

## Midlertidige antakelser

- GitHub-repoet heter `Nexisode` siden 2026-11-30. Den lokale mappen og Supabase-prosjektet heter fortsatt EpisodeHub og `episodehub` (D-031). Android-pakkenavnet kan endres til første opplasting i Google Play.
- Android er primær testplattform. Claude pusher aldri; brukeren pusher selv.

## Utviklingsmiljø

Windows 11, Node 24.18, npm 12. For APK (D-028): Microsoft OpenJDK 17, Android SDK i `%LOCALAPPDATA%\Android\Sdk`, og `cmake\3.22.1\bin\ninja.exe` byttet med 1.13.2. EAS CLI er ikke installert. Supabase CLI ligger som devDependency (`npx supabase`). Versjoner står i `package.json`.

## Kommandoer

- `npm install`, `npm run typecheck`, `npm run lint` (`-- --fix` retter formatering), `npm test`
- `npm start` (skann QR-koden i Expo Go)
- APK: se «Bygg av APK» i `ARCHITECTURE.md`
- Etter en ny migrasjon: `npx supabase gen types typescript --linked --schema public` (D-020)
