# Prosjektstatus

Sist oppdatert: 2026-10-16 (etter F2 steg 3: TanStack Query og søk)

Handoff for nye Claude-sesjoner. Skrives om ved hver statusendring: utdatert status erstattes, ikke bygges på. Ikke en changelog. Hold under ca. 80 linjer.

## Kort status

F0a, F0b og F1 er ferdige. F2 pågår: steg 1 (alias og testoppsett), steg 2 (TVmaze-modulen) og steg 3 (TanStack Query og søk) er ferdige, verifisert og committet. Steg 4 (seriedetaljer og kreditering) gjenstår.

## Hva fungerer nå

- Tre faner (Oversikt, Søk, Mine serier) og ruten `show/[id]`. **Søk er bygget:** søkefelt, søk ved innsending (D-016), og tilstandene hjelpetekst, loading, empty og error (med «Prøv igjen»). Resultatene viser plakat, navn, premiereår og «Originalt på»; trykk åpner `show/[id]`. Oversikt, Mine serier og seriedetaljer er fortsatt plassholdere.
- Felles farger og avstander i `src/theme.ts`. Imports bruker aliaset `@/*` for `src/*` (D-013). Jest kjører med `jest-expo` (D-012).
- **TVmaze-modulen** i `src/tvmaze/` med domenetyper i `src/domain/` (D-015): `searchShows`, `getShow` og `getShowEpisodes` med timeout, retry, 429-håndtering, avbrytelse, Zod-validering og normalisering.
- **Query-oppsett** i `src/query/` (D-016): `createQueryClient()` (`staleTime` 60 min, `retry: false`) og `useShowSearch`. Provideren ligger i `src/app/_layout.tsx`. Delte tilstandskomponenter (`CenteredMessage`, `ErrorState`, `errorMessage`) ligger i `src/components/`. API, feilmodell og dataflyt står i `docs/ARCHITECTURE.md`.
- Verifisert 2026-10-16 etter steg 3: `npm run typecheck`, `npm run lint`, `npm test` (62 tester) og `npx expo-doctor` (20 av 20) er grønne, og `npx expo export --platform android` bundler (3,4 MB mot 3,3 MB før). Retry-testen i `src/query/queryClient.test.ts` er mutasjonssjekket: den feiler hvis `retry: false` fjernes.
- Manuell test i Expo Go: bestått for F1, etter steg 1 og etter steg 3 (2026-10-16, brukerens rapport). Steg 2 hadde ingen synlig endring og dekkes av testen av søket.
- Ingen Supabase- eller datalagskode. Ingen `.env`-filer.

## Pågående / uferdig arbeid

**Mål:** F2, i små steg (rekkefølgen er avtalt med brukeren 2026-10-16). Ingen halvferdig kode.

- **Ferdig og committet:** steg 1, steg 2 og steg 3 (`@tanstack/react-query`, `src/query/`, søkeskjermen og delte tilstandskomponenter i `src/components/`).
- **Gjenstår:** (4) seriedetaljer og kreditering.
- **Steg 4 i praksis:** `show/[id]` parser `id` fra URL-en (ugyldig id må håndteres), viser `Show`, sesonger og episoder (UI grupperer `Episode[]` på `season`), «Originalt på» og krediteringen «Data fra TVmaze» med lenke (`Show.tvmazeUrl`). Legg `useShow` og `useShowEpisodes` i `src/query/`, og gjenbruk `ErrorState`, `CenteredMessage` og `errorMessage`. Hele F2 er ferdig når alle tilstander fungerer på søk og seriedetaljer (se `docs/ROADMAP.md`).
- **Åpne spørsmål:** bilder. Søket bruker React Natives `Image`, og manuell test ga ingen innvendinger. Be brukeren bekrefte valget før «Bilder» flyttes fra «Åpne beslutninger» til en egen D-post, og vurder `expo-image` bare hvis seriedetaljene trenger bedre caching. Spesialepisoder er ikke hentet (D-015); avgjøres sammen med produktspørsmålet i `docs/PRODUCT.md`.

## Sist ferdigstilt

- F0a: dokumentasjonsfundament, ferdig 2026-10-16.
- F0b: Expo-prosjekt med plassholder-skjerm, ferdig 2026-10-16 (D-008).
- F1: navigasjonsskjelett med faner, rute til seriedetaljer, tema og plassholder-skjermer, ferdig 2026-10-16 (D-009).
- F2 steg 1: alias og testoppsett, committet 2026-10-16. F2 steg 2: TVmaze-modulen, committet 2026-10-16 (D-014, D-015).
- F2 steg 3: TanStack Query og søk, committet 2026-10-16 (D-016).

## Neste planlagte oppgave

**F2 steg 4: seriedetaljer og kreditering.** Se «Pågående / uferdig arbeid».

`npx expo install` ga feil resultat for testpakkene (se D-012; pakkene havnet i `dependencies` og med feil Jest-versjon), så sjekk alltid `package.json` etter installasjon: pakken skal ligge i riktig seksjon og ha riktig hovedversjon. For `zod` (`^4.6.7`) og `@tanstack/react-query` (`^5.104.3`) ble resultatet riktig, begge i `dependencies`.

## Kjente bugs og blockers

- **Falske rutetyper i watch-modus:** `npm start` skriver `.expo/types/router.d.ts` feil når filer under `src/` endres, og det kan gi falske typefeil på lenker. Omstart av serveren retter det. Se D-008.
- `npm audit` melder 53 sårbarheter (25 moderate, 28 high), uendret etter at `zod` og `@tanstack/react-query` ble lagt til. 26 av dem (7 moderate, 19 high) ligger i produksjonsavhengigheter (`npm audit --omit=dev`), i transitive pakker i Expo/React Native-verktøykjeden (Metro, `@expo/cli` m.fl.). De øvrige 27 er dev-avhengigheter fra Jest-verktøyet. Ingen av dem er i pakker vi har valgt direkte. `npm audit fix` er ikke kjørt, siden `--force` kan bryte SDK-versjonene. Vurderes på nytt ved SDK-oppgradering.
- npm 12 blokkerer installasjonsscript som ikke er godkjent i `allowScripts`: `unrs-resolver` (avhengighet av `eslint-config-expo`) og `@parcel/watcher` (kom med Jest-installasjonen). Lint, typecheck og tester virker likevel. Ingen av dem er godkjent uten at brukeren har sagt ja.
- `expo.install.exclude` i `package.json` inneholder `jest` og `@types/jest`, fordi Expos versjonstabell forventer Jest 29 mens `jest-expo` krever Jest 30 (D-012). Fjernes når Expo retter tabellen.
- Jest kan ikke gjøre ekte nettverkskall: `jest-expo` erstatter `fetch` med React Natives polyfill. Tester mocker `fetch`.
- Skjermene (søk, resultatrader) har ingen automatiske tester; komponenttester ville kreve `@testing-library/react-native`, en ny pakke som ikke er besluttet. Bare ren logikk (`errorMessage`, `createQueryClient`) testes.

## Midlertidige antakelser

- Tekstene i appen er på norsk (ikke bekreftet). Fanenavnene kommer fra forslaget i `docs/ROADMAP.md`.
- Appnavnet «EpisodeHub» og deep link-scheme `episodehub` er plassholdere. Bundle-ID og Android-pakkenavn er ikke satt; de avgjøres før publisering (se `docs/ROADMAP.md`).
- Åpne produktspørsmål (kalenderuke eller 7 dager, hvor langt «Nylig» går, spesialepisoder) er ikke avgjort. Se `docs/PRODUCT.md`.
- Android er primær testplattform. iOS testes i Expo Go på fysisk enhet hvis tilgjengelig.

## Utviklingsmiljø (kartlagt 2026-10-16)

Windows 11. Installert: Node 24.18, npm 12, pnpm 9 (brukes ikke; prosjektet bruker npm), Docker 28, Git 2.37.

Ikke installert: Supabase CLI, EAS CLI og Android SDK (`adb`). En JDK finnes, men `java --version` feilet ved oppstart. Ingenting av dette blokkerer utvikling i Expo Go: den trenger ikke Android SDK, og CLI-er kan kjøres via `npx`. Av samme grunn er det bare `npm start` som er satt opp, ikke `android`- og `ios`-script.

Nøkkelversjoner (se `package.json`): Expo SDK 58, React Native 0.88, React 19.3, TypeScript 6, ESLint 9, Prettier 3, Jest 30 med `jest-expo` 58, Zod 4, TanStack Query 5.

## Kommandoer som forventes å kjøre uten feil

- `npm install`
- `npm run typecheck`
- `npm run lint` (`npm run lint -- --fix` retter formatering)
- `npm test` (Jest, én kjøring; watch: `npm test -- --watch`)
- `npm start` (Expo-utviklingsserver; skann QR-koden i Expo Go)
- `npx expo-doctor` (sjekker avhengigheter og konfigurasjon)
