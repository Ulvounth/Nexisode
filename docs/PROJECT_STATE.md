# Prosjektstatus

Sist oppdatert: 2026-10-17 (etter F3 steg 1: Supabase-klient og øktlagring)

Handoff for nye Claude-sesjoner. Skrives om ved hver statusendring: utdatert status erstattes, ikke bygges på. Ikke en changelog. Hold under ca. 80 linjer.

## Kort status

F0a, F0b, F1 og F2 er ferdige. **F3 (Supabase, innlogging) pågår.** Steg 1 er skrevet, testet og committet (`4964158`), men ikke prøvd på enhet. Steg 2 (økt-hook og innloggingsskjema i «Mine serier») er ikke startet. Valgene står i D-019: e-post og passord uten registrering i appen, økten i SecureStore delt i biter, ett hostet EU-prosjekt.

## Hva fungerer nå

- Tre faner (Oversikt, Søk, Mine serier) og ruten `show/[id]`. **Søk** (D-016) og **seriedetaljer** (D-017) fungerer mot TVmaze, med loading-, empty- og error-tilstander, og sesonger i en `SectionList` (sammenleggbare, nyeste først). Oversikt og Mine serier er plassholdere.
- **TVmaze-modulen** i `src/tvmaze/` med domenetyper i `src/domain/` (D-015), **Query-oppsett** i `src/query/` (D-016) og delte tilstandskomponenter i `src/components/`. Struktur, dataflyt og feilmodell står i `docs/ARCHITECTURE.md`.
- **Supabase-modulen** i `src/supabase/` (D-019), foreløpig ikke brukt av noen skjerm: `config.ts` validerer miljøvariablene (bare en publishable key godtas), `secureStorage.ts` lagrer økten i SecureStore delt i biter, én operasjon om gangen (køen trengs fordi `supabase-js` 2.118 ikke bruker lås), og `client.ts` har `getSupabase()`, som lager klienten ved første kall og ikke ved import. `supabase/config.toml` kommer fra `supabase init`, med registrering og automatisk eksponering av nye tabeller skrudd av; kjør aldri `supabase config push` uten `config diff` først. CLI-en er ikke logget inn eller koblet til prosjektet. `.env.example` finnes.
- Felles farger og avstander i `src/theme.ts`. Imports bruker aliaset `@/*` (D-013). Jest kjører med `jest-expo` (D-012). Bilder: React Natives `Image` (D-018).
- Verifisert 2026-10-17 etter F3 steg 1 og code review: `npm run typecheck`, `npm run lint` og `npm test` (144 tester, 15 suiter) er grønne. Testen for overlappende kall er kontrollert ved å fjerne køen midlertidig: da feiler den. `npx expo-doctor` gir 19 av 20: `expo` (58.0.12, forventet ~58.0.14) og `expo-router` (58.0.21, forventet ~58.0.23) er patch-versjoner bak. Det skyldes ikke F3 (linjene er uendret i `package.json`); trolig har Expo publisert nye patcher siden 2026-10-16. `npx expo export` er ikke kjørt etter F3, og bundlestørrelsen er ikke målt, siden ingen rute kaller `getSupabase()` ennå.
- Manuell test i Expo Go: bestått for F1 og F2 (brukerens rapporter). Skjermene har ingen automatiske tester; bare ren logikk testes. Mot det ekte TVmaze-API-et under Node (2026-10-16): alle 9 520 episoder av Days of Our Lives passerer valideringen.
- Ingen tabeller eller datalagskode. `.env` finnes lokalt, er fylt inn og er ignorert av git. Formen er kontrollert (https-URL og `sb_publishable_`-nøkkel), men verdiene er ikke prøvd mot Supabase.

## Pågående / uferdig arbeid

**Mål:** F3 er ferdig når innlogging og utlogging virker og det ikke ligger hemmeligheter i klienten.

**Ferdig:** steg 1, rettet etter code review 2026-10-17 (kø og `w`-markør i adapteren, `getSupabase()`, `config.toml`). Alt er committet i `4964158`, inkludert `app.json` (config-plugin `expo-secure-store`), `.env.example`, `src/supabase/` og `supabase/`. `.env` er ikke i repoet.

**Gjenstår:**

- Steg 2: økt-hook (`getSession`, `onAuthStateChange`; kall `getSupabase()` i effekten og vis en config-feil som feiltilstand), og «Mine serier» viser innloggingsskjema (e-post og passord) når utlogget, og e-post og «Logg ut» når innlogget. Ingen registreringsskjerm. Loading-, empty- og error-tilstander.
- Steg 3: prøve på Android i Expo Go, `npx expo export` og måling av bundlestørrelse, oppdatere docs.

**Brukeren må gjøre i Supabase-dashboardet** (kan ikke gjøres fra repoet):

- Skru av «Allow new users to sign up». Brukeren er opprettet (2026-10-17), men det er ikke bekreftet at registrering er skrudd av, eller at brukeren ble opprettet med Auto Confirm. At manuell opprettelse virker med registrering avskrudd, er ikke verifisert i dokumentasjonen.
- Fra prosjektopprettelsen er det bekreftet at anbefalingene ble fulgt («Automatically expose new tables» av, «Enable automatic RLS» på). Region er «Europe»; konkret region er ikke notert.

**Ikke bekreftet:**

- `secureSessionStorage` er bare testet mot et minnelager i Jest. Ekte lagring i Keystore/Keychain er ikke prøvd, og det er heller ikke bekreftet at `supabase-js` bundles og starter i Expo Go.
- Fra F2: at feiltilstanden i episodedelen (`minHeight: 160`) ser riktig ut med stor systemskrift, og at søket ser riktig ut etter rettelsen av tilstandsrekkefølgen.
- Åpent produktspørsmål: spesialepisoder er ikke hentet (D-015). *Neste sending* er flyttet til F5 (D-017).

## Neste planlagte oppgave

F3 steg 2, når `.env` finnes og brukeren er opprettet i dashboardet. Deretter F4 (`docs/ROADMAP.md`): første migrasjon med `supabase login` og `link`, genererte databasetyper (D-019) og `grant ... to authenticated` i hver migrasjon. Sjekk alltid `package.json` etter `npx expo install`: pakken skal ligge i riktig seksjon og ha riktig hovedversjon (se D-012). For `@supabase/supabase-js` (`^2.118.0`) og `expo-secure-store` (`~58.0.2`) ble det riktig; `supabase` (CLI) ligger pinnet i `devDependencies`.

## Kjente bugs og blockers

- **Falske rutetyper i watch-modus:** `npm start` skriver `.expo/types/router.d.ts` feil når filer under `src/` endres. Omstart av serveren retter det. Se D-008.
- `npm audit` melder 53 sårbarheter (25 moderate, 28 high), uendret etter at `@supabase/supabase-js`, `expo-secure-store` og `supabase` ble lagt til. Fordelingen mellom produksjons- og dev-avhengigheter er ikke målt på nytt (2026-10-16: 26 i produksjon, i transitive pakker i Expo/React Native-verktøykjeden). `npm audit fix` er ikke kjørt, siden `--force` kan bryte SDK-versjonene. Vurderes på nytt ved SDK-oppgradering.
- npm 12 blokkerer installasjonsscript som ikke er godkjent i `allowScripts`: `unrs-resolver` og `@parcel/watcher`. Lint, typecheck og tester virker likevel. Ingenting er godkjent uten at brukeren har sagt ja. De nye pakkene la ikke til flere.
- `expo.install.exclude` i `package.json` inneholder `jest` og `@types/jest` (D-012). Fjernes når Expo retter versjonstabellen.
- Jest kan ikke gjøre ekte nettverkskall eller bruke ekte SecureStore. Tester mocker `fetch` og `expo-secure-store`.
- Skjermene har ingen automatiske tester; komponenttester ville kreve `@testing-library/react-native`, en ny pakke som ikke er besluttet.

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
