# Prosjektstatus

Sist oppdatert: 2026-10-19 (F4 steg 1 ferdig og committet: tabellen er anvendt og RLS verifisert, typene er generert)

Handoff for nye Claude-sesjoner. Skrives om ved hver statusendring: utdatert status erstattes, ikke bygges på. Ikke en changelog. Hold under ca. 80 linjer.

## Kort status

F0a, F0b, F1, F2 og **F3 (Supabase, innlogging)** er ferdige. Brukeren har prøvd hele innloggingsflyten i Expo Go på Android 2026-10-17. Steg 2 og rettelsene etter code review er committet (`c037e6a`). **F4 er påbegynt** (se «Pågående / uferdig arbeid»; valgene står i D-020). Valgene for F3 står i D-019: e-post og passord uten registrering i appen, økten i SecureStore delt i biter, ett hostet EU-prosjekt.

## Hva fungerer nå

- Tre faner (Oversikt, Søk, Mine serier) og ruten `show/[id]`. **Søk** (D-016) og **seriedetaljer** (D-017) fungerer mot TVmaze, med loading-, empty- og error-tilstander. **Mine serier** viser innloggingsskjema (e-post og passord) når utlogget, og e-post med «Logg ut» når innlogget; resten av skjermen er fortsatt plassholdertekst. Oversikt er en plassholder.
- **TVmaze-modulen** i `src/tvmaze/` med domenetyper i `src/domain/` (D-015), **Query-oppsett** i `src/query/` (D-016), delte komponenter i `src/components/` og **økt-hooken** `useSession` i `src/auth/`. Struktur, dataflyt og feilmodell står i `docs/ARCHITECTURE.md`.
- **Supabase-modulen** i `src/supabase/` (D-019): `config.ts` (bare en publishable key godtas), `secureStorage.ts` (økten i SecureStore delt i biter, én operasjon om gangen), `client.ts` (`getSupabase()`, lat) og `auth.ts` (`onUserChange`, `signIn`, `signOut`; feil som `SupabaseAuthError` med `kind`). Skjermene ser bare en `User` (id og e-post), aldri tokens. Utlogging gjelder bare denne enheten. `supabase/config.toml` kommer fra `supabase init`; kjør aldri `supabase config push` uten `config diff` først. CLI-en er logget inn og koblet til prosjektet `episodehub` (ref `eldcqbyqkepfiwarkzvv`, eu-west-1) siden 2026-10-17. Kontoen har to andre prosjekter som ikke er våre (`roboconnect`, `stockagent`): bruk bare `--linked`, aldri `--project-ref` for dem.
- Felles farger og avstander i `src/theme.ts`. Imports bruker aliaset `@/*` (D-013). Jest kjører med `jest-expo` (D-012). Bilder: React Natives `Image` (D-018).
- Verifisert 2026-10-17: `npm run typecheck`, `npm run lint` og `npm test` (177 tester, 17 suiter) er grønne. `npx expo export --platform android` bygger; Hermes-bundelen er 4,1 MB. `npx expo-doctor` gir 19 av 20: `expo` (58.0.12, forventet ~58.0.14) og `expo-router` (58.0.21, forventet ~58.0.23) er patch-versjoner bak; ikke oppgradert. Mot det ekte prosjektet ga et forsøk med feil passord `invalid_credentials`/400, og `GET /auth/v1/settings` viser `disable_signup: true`.
- Manuell test i Expo Go på Android (brukerens rapporter): F1 og F2 bestått. F3 2026-10-17, punkt 1–6: skjemaet, feil passord, innlogging, **økten består etter at appen er lukket og åpnet igjen** (første ekte prøve av SecureStore), utlogging, og innlogging uten nett. Testen ble gjort **før** rettelsene etter code review (se under). Skjermene og hooken har ingen automatiske tester; bare ren logikk testes.
- Tabellen `followed_shows` finnes i det hostede prosjektet (migrasjon `20261017154214`, D-020). Ingen datalagskode ennå. `.env` finnes lokalt, er fylt inn og er ignorert av git.

## Pågående / uferdig arbeid

**F4 steg 1 (ferdig og committet):** migrasjonen `supabase/migrations/20261017154214_create_followed_shows.sql` (tabell, RLS, `grant select, insert, delete to authenticated`, tre policyer) er **anvendt** på det hostede prosjektet med `db push`, og `src/supabase/database.types.ts` er generert med `gen types --linked` (ESLint ignorerer filen, så den er byte-lik CLI-ens utdata). Valgene (bare TVmaze-ID, datalag i `src/supabase/`, økt-kontekst i rotlayouten, Query-nøkler med bruker-id) står i D-020.

**RLS er verifisert på databasenivå 2026-10-17 og 2026-10-19.** Mot det ekte prosjektet: RLS er på, `anon` har ingen rettigheter (et ekte API-kall uten innlogging fikk 42501 på GET og POST), `authenticated` har select, insert og delete (ikke update), og policyene har riktig rolle og uttrykk. Kryss-bruker-testen (to brukere i dashboardet: den opprinnelige og en testbruker; 13 sjekker, alle bestått) kjørte som rollen `authenticated` med hver brukers `sub`-claim i én transaksjon som ble rullet tilbake (0 rader igjen). Den viste at: `user_id` fylles inn fra innloggingen; å sette inn en rad for en annen bruker gir 42501; hver bruker ser bare egne rader; sletting av en annen brukers rader treffer 0 rader; `update` gir 42501; og begge kan følge samme serie. Testen ligger ikke i repoet. **Ikke prøvd:** samme sjekk gjennom ekte API med ekte JWT for to innloggede brukere. Det får vi første gang appen skriver som innlogget bruker; logg da også inn som testbrukeren og se at listen er tom.

Gjenstår i F4, foreslått som tre små steg som hver kan committes (ikke bekreftet av brukeren):

1. Typet klient (`createClient<Database>`) og `followedShows.ts` i `src/supabase/` med egen feilklasse og tester, uten UI.
2. Økt-kontekst i rotlayouten (`useSession()` beholder signaturen).
3. Query-hooks (nøkler med bruker-id), «Følg»-knapp i seriedetaljer og liste i Mine serier (begrens samtidige TVmaze-kall; «Følg» utlogget sender brukeren til Mine serier).

F3 steg 2 (`c037e6a`) la til `src/auth/`, `src/supabase/auth.ts` og `errors.ts`, `src/domain/user.ts` og `src/components/{SignInForm,AccountBar,Button}.tsx`. `ErrorState` bruker nå den felles `Button`.

Rettelsene etter code review kom etter brukerens manuelle test og er ikke prøvd for hånd: `keepIfUnchanged`, vakt mot dobbel innsending og «Fyll inn e-post og passord.» på «go» med tomme felt i `SignInForm`, og en generell tekst for `config` (årsaken logges med `console.error`). De er dekket av tester der det går (`keepIfUnchanged`, feilteksten og loggingen), men ikke selve skjemaet.

**Ikke bekreftet:**

- iOS: ingenting er prøvd der.
- At skjemaet oppfører seg riktig etter code review-rettelsene (to minutter i Expo Go: trykk «go» med tomme felt, og feil passord).
- Fra F2: at feiltilstanden i episodedelen (`minHeight: 160`) ser riktig ut med stor systemskrift, og at søket ser riktig ut etter rettelsen av tilstandsrekkefølgen.
- Åpent produktspørsmål: spesialepisoder er ikke hentet (D-015). *Neste sending* er flyttet til F5 (D-017).

## Neste planlagte oppgave

F4 (`docs/ROADMAP.md`), resten etter steg 1 (se «Pågående / uferdig arbeid»): datalag, økt-kontekst, Query-hooks og skjermene. Valgene er tatt i D-020; vis rekkefølgen og små steg til brukeren før kode skrives. Hver ny migrasjon trenger `grant ... to authenticated` (D-019). Sjekk alltid `package.json` etter `npx expo install`: pakken skal ligge i riktig seksjon og ha riktig hovedversjon (se D-012).

## Kjente bugs og blockers

- **Mine serier uten nett ved oppstart:** er tokenet utløpt (etter ca. en time uten bruk), står skjermen i «Henter innlogging …» i opptil ca. 25 s og viser så innloggingsskjemaet, selv om økten ligger lagret. Den går over til innlogget når nettet er tilbake. Ingen tidsgrense er bygget. Se «Innlogging og utlogging» i `ARCHITECTURE.md`. Vurderes i F7.
- **Utlogging uten nett** logger ut på enheten, men refresh-tokenet tilbakekalles ikke på serveren, og brukeren får ingen beskjed om det. Bevisst: tokenet ligger bare i SecureStore på enheten, og det er slettet.
- **Supabase-rådgiveren** (`npx supabase db advisors --linked`, 2026-10-17) melder tre advarsler som ikke gjelder `followed_shows`, og ingenting er endret: (1 og 2) `public.rls_auto_enable()` er `SECURITY DEFINER` og kan nås av `anon` og `authenticated` via `/rest/v1/rpc/`; funksjonen kommer fra dashboard-innstillingen «Enable automatic RLS» (D-019), ikke fra en migrasjon, og er trolig en event trigger-funksjon som ikke kan kalles direkte (ikke verifisert). (3) «Leaked password protection» er av. Vurderes før publisering.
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
