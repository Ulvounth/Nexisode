# Prosjektstatus

Sist oppdatert: 2026-10-17 (F3 ferdig, men ikke committet)

Handoff for nye Claude-sesjoner. Skrives om ved hver statusendring: utdatert status erstattes, ikke bygges på. Ikke en changelog. Hold under ca. 80 linjer.

## Kort status

F0a, F0b, F1, F2 og **F3 (Supabase, innlogging)** er ferdige. Brukeren har prøvd hele innloggingsflyten i Expo Go på Android 2026-10-17. **Steg 2 og rettelsene etter code review er ikke committet** (se «Pågående»). F4 er ikke startet. Valgene for F3 står i D-019: e-post og passord uten registrering i appen, økten i SecureStore delt i biter, ett hostet EU-prosjekt.

## Hva fungerer nå

- Tre faner (Oversikt, Søk, Mine serier) og ruten `show/[id]`. **Søk** (D-016) og **seriedetaljer** (D-017) fungerer mot TVmaze, med loading-, empty- og error-tilstander. **Mine serier** viser innloggingsskjema (e-post og passord) når utlogget, og e-post med «Logg ut» når innlogget; resten av skjermen er fortsatt plassholdertekst. Oversikt er en plassholder.
- **TVmaze-modulen** i `src/tvmaze/` med domenetyper i `src/domain/` (D-015), **Query-oppsett** i `src/query/` (D-016), delte komponenter i `src/components/` og **økt-hooken** `useSession` i `src/auth/`. Struktur, dataflyt og feilmodell står i `docs/ARCHITECTURE.md`.
- **Supabase-modulen** i `src/supabase/` (D-019): `config.ts` (bare en publishable key godtas), `secureStorage.ts` (økten i SecureStore delt i biter, én operasjon om gangen), `client.ts` (`getSupabase()`, lat) og `auth.ts` (`onUserChange`, `signIn`, `signOut`; feil som `SupabaseAuthError` med `kind`). Skjermene ser bare en `User` (id og e-post), aldri tokens. Utlogging gjelder bare denne enheten. `supabase/config.toml` kommer fra `supabase init`; kjør aldri `supabase config push` uten `config diff` først. CLI-en er ikke logget inn eller koblet til prosjektet.
- Felles farger og avstander i `src/theme.ts`. Imports bruker aliaset `@/*` (D-013). Jest kjører med `jest-expo` (D-012). Bilder: React Natives `Image` (D-018).
- Verifisert 2026-10-17: `npm run typecheck`, `npm run lint` og `npm test` (177 tester, 17 suiter) er grønne. `npx expo export --platform android` bygger; Hermes-bundelen er 4,1 MB. `npx expo-doctor` gir 19 av 20: `expo` (58.0.12, forventet ~58.0.14) og `expo-router` (58.0.21, forventet ~58.0.23) er patch-versjoner bak; ikke oppgradert. Mot det ekte prosjektet ga et forsøk med feil passord `invalid_credentials`/400, og `GET /auth/v1/settings` viser `disable_signup: true`.
- Manuell test i Expo Go på Android (brukerens rapporter): F1 og F2 bestått. F3 2026-10-17, punkt 1–6: skjemaet, feil passord, innlogging, **økten består etter at appen er lukket og åpnet igjen** (første ekte prøve av SecureStore), utlogging, og innlogging uten nett. Testen ble gjort **før** rettelsene etter code review (se under). Skjermene og hooken har ingen automatiske tester; bare ren logikk testes.
- Ingen tabeller eller datalagskode. `.env` finnes lokalt, er fylt inn og er ignorert av git.

## Pågående / uferdig arbeid

Ingen oppgave er midt i arbeid. **Ucommittet:** F3 steg 2 (`src/auth/`, `src/supabase/auth.ts`, `errors.ts`, `auth.test.ts`, `src/domain/user.ts`, `src/components/{SignInForm,AccountBar,Button}.tsx`, endringer i `ErrorState`, `errorMessage` (og test), `theme.ts`, `my-shows.tsx` og `src/supabase/index.ts`), rettelsene etter code review, og docs. `ErrorState` bruker nå den felles `Button`.

Rettelsene etter code review er ikke prøvd for hånd: `keepIfUnchanged`, vakt mot dobbel innsending og «Fyll inn e-post og passord.» på «go» med tomme felt i `SignInForm`, og en generell tekst for `config` (årsaken logges med `console.error`). De er dekket av tester der det går (`keepIfUnchanged`, feilteksten og loggingen), men ikke selve skjemaet.

**Ikke bekreftet:**

- iOS: ingenting er prøvd der.
- At skjemaet oppfører seg riktig etter code review-rettelsene (to minutter i Expo Go: trykk «go» med tomme felt, og feil passord).
- Konkret Supabase-region (kun «Europe» er notert).
- Fra F2: at feiltilstanden i episodedelen (`minHeight: 160`) ser riktig ut med stor systemskrift, og at søket ser riktig ut etter rettelsen av tilstandsrekkefølgen.
- Åpent produktspørsmål: spesialepisoder er ikke hentet (D-015). *Neste sending* er flyttet til F5 (D-017).

## Neste planlagte oppgave

Committe F3 når brukeren ber om det. Deretter F4 (`docs/ROADMAP.md`): tabell for fulgte serier med RLS, følge og slutte å følge, og «Mine serier». Start med å diskutere skjema og datalag med brukeren (arkitekturvalg). F4 krever første migrasjon med `supabase login` og `link`, genererte databasetyper (D-019) og `grant ... to authenticated` i hver migrasjon. F4 må også knytte Query-cachen til brukeren (nøkkel på bruker-id eller tømme ved utlogging) og vurdere en økt-kontekst (se «Innlogging og utlogging» i `ARCHITECTURE.md`). Sjekk alltid `package.json` etter `npx expo install`: pakken skal ligge i riktig seksjon og ha riktig hovedversjon (se D-012).

## Kjente bugs og blockers

- **Mine serier uten nett ved oppstart:** er tokenet utløpt (etter ca. en time uten bruk), står skjermen i «Henter innlogging …» i opptil ca. 25 s og viser så innloggingsskjemaet, selv om økten ligger lagret. Den går over til innlogget når nettet er tilbake. Ingen tidsgrense er bygget. Se «Innlogging og utlogging» i `ARCHITECTURE.md`. Vurderes i F7.
- **Utlogging uten nett** logger ut på enheten, men refresh-tokenet tilbakekalles ikke på serveren, og brukeren får ingen beskjed om det. Bevisst: tokenet ligger bare i SecureStore på enheten, og det er slettet.
- **Falske rutetyper i watch-modus:** `npm start` skriver `.expo/types/router.d.ts` feil når filer under `src/` endres. Omstart av serveren retter det. Se D-008.
- `npm audit` melder 53 sårbarheter (25 moderate, 28 high), uendret etter at Supabase-pakkene ble lagt til. Fordelingen mellom produksjons- og dev-avhengigheter er ikke målt på nytt (2026-10-16: 26 i produksjon, i transitive pakker i Expo/React Native-verktøykjeden). `npm audit fix` er ikke kjørt, siden `--force` kan bryte SDK-versjonene. Vurderes på nytt ved SDK-oppgradering.
- npm 12 blokkerer installasjonsscript som ikke er godkjent i `allowScripts`: `unrs-resolver` og `@parcel/watcher`. Lint, typecheck og tester virker likevel. Ingenting er godkjent uten at brukeren har sagt ja.
- `expo.install.exclude` i `package.json` inneholder `jest` og `@types/jest` (D-012). Fjernes når Expo retter versjonstabellen.
- Jest kan ikke gjøre ekte nettverkskall eller bruke ekte SecureStore. Tester mocker `fetch` og `expo-secure-store`.
- Skjermene og hooken har ingen automatiske tester; komponenttester ville kreve `@testing-library/react-native`, en ny pakke som ikke er besluttet.

## Midlertidige antakelser

- Tekstene i appen er på norsk (ikke bekreftet). Fanenavnene kommer fra forslaget i `docs/ROADMAP.md`.
- Appnavnet «EpisodeHub» og deep link-scheme `episodehub` er plassholdere. Bundle-ID og Android-pakkenavn avgjøres før publisering.
- Åpne produktspørsmål (kalenderuke eller 7 dager, hvor langt «Nylig» går, spesialepisoder) er ikke avgjort. Se `docs/PRODUCT.md`.
- Android er primær testplattform. iOS testes i Expo Go på fysisk enhet hvis tilgjengelig.

## Utviklingsmiljø (kartlagt 2026-10-16)

Windows 11. Installert: Node 24.18, npm 12, Docker 28, Git 2.37 (pnpm 9 finnes, men brukes ikke). Ikke installert: EAS CLI og Android SDK (`adb`). Supabase CLI (2.121.0) ligger som devDependency og kjøres med `npx supabase`; prosjektet bruker ikke Docker. Det er bare `npm start` som er satt opp, ikke `android`- og `ios`-script, siden Expo Go ikke trenger Android SDK.

Nøkkelversjoner (se `package.json`): Expo SDK 58, React Native 0.88, React 19.3, TypeScript 6, ESLint 9, Prettier 3, Jest 30 med `jest-expo` 58, Zod 4, TanStack Query 5, supabase-js 2.

## Kommandoer som forventes å kjøre uten feil

- `npm install`
- `npm run typecheck`
- `npm run lint` (`npm run lint -- --fix` retter formatering)
- `npm test` (Jest, én kjøring; watch: `npm test -- --watch`)
- `npm start` (Expo-utviklingsserver; skann QR-koden i Expo Go)
- `npx expo-doctor` (feiler foreløpig på de to patch-versjonene over)
