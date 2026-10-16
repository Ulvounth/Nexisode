# Prosjektstatus

Sist oppdatert: 2026-10-16 (etter F2 steg 2: TVmaze-modulen)

Handoff for nye Claude-sesjoner. Skrives om ved hver statusendring: utdatert status erstattes, ikke bygges på. Ikke en changelog. Hold under ca. 80 linjer.

## Kort status

F0a, F0b og F1 er ferdige. Appen har fanenavigasjon og en rute til seriedetaljer med tomme plassholder-skjermer. F2 pågår: steg 1 (alias og testoppsett) og steg 2 (TVmaze-modulen) er ferdige, verifisert og committet. Modulen er ikke koblet til noen skjerm ennå. Steg 3 (TanStack Query og søk) tas i en ny chat.

## Hva fungerer nå

- Tre faner (Oversikt, Søk, Mine serier) med ikoner, og ruten `show/[id]` for seriedetaljer. Alle skjermene er plassholdere. Lenken fra Søk til `/show/1` er midlertidig.
- Felles farger og avstander i `src/theme.ts`. Imports bruker aliaset `@/*` for `src/*` (D-013). Jest kjører med `jest-expo` (D-012).
- **TVmaze-modulen** i `src/tvmaze/` med domenetyper i `src/domain/` (D-015): `searchShows`, `getShow` og `getShowEpisodes` med timeout, retry, 429-håndtering, avbrytelse, Zod-validering og normalisering. API, feilmodell og retry-tall står i `docs/ARCHITECTURE.md`.
- Verifisert 2026-10-16 etter steg 2: `npm run typecheck`, `npm run lint`, `npm test` (57 tester) og `npx expo-doctor` (20 av 20) er grønne. Modulen er også kjørt mot det ekte TVmaze-API-et (se ARCHITECTURE.md), og `npx expo export --platform android` bundler den (3,3 MB mot 2,6 MB uten, i hovedsak Zod).
- Manuell test i Expo Go: bestått for F1 og etter steg 1. Ikke gjort etter steg 2; det er ingen synlig endring i appen, siden ingen skjerm bruker modulen.
- Ingen Supabase- eller datalagskode. Ingen `.env`-filer. TanStack Query er besluttet (D-010), men ikke installert.

## Pågående / uferdig arbeid

**Mål:** F2, i små steg (rekkefølgen er avtalt med brukeren 2026-10-16). Ingen halvferdig kode.

- **Ferdig og committet:** steg 1, og steg 2 (`src/domain/`, `src/tvmaze/`, `zod` i `package.json`/`package-lock.json`, og docs).
- **Gjenstår:** (3) TanStack Query og søk, (4) seriedetaljer og kreditering.
- **Steg 3 i praksis:** installer `@tanstack/react-query` (sjekk kompatibilitet med React 19.3 og SDK 58 mot gjeldende dokumentasjon, og sjekk `package.json` etter installasjon). `QueryClient` skal ikke prøve på nytt for `TvmazeError` (D-014). Send `signal` fra Query inn i modulens funksjoner. Bygg søkeskjermen med loading-, empty- og error-tilstand, der feiltekst velges ut fra `TvmazeError.kind` og error-tilstanden har «Prøv igjen». Fjern den midlertidige lenken «Åpne eksempelserie» i `src/app/(tabs)/search.tsx`. Foreslå for brukeren før koding: søk ved innsending eller mens man skriver (med debounce), `staleTime` (TVmaze cacher i 60 min), og hvor Query-oppsettet ligger.
- **Steg 4 i praksis:** `show/[id]` parser `id` fra URL-en (ugyldig id må håndteres), viser `Show`, sesonger og episoder (UI grupperer `Episode[]` på `season`), «Originalt på» og krediteringen «Data fra TVmaze» med lenke (`Show.tvmazeUrl`).
- **Åpne spørsmål:** bilder: React Natives `Image` til noe annet trengs (se `DECISIONS.md`). Spesialepisoder er ikke hentet (D-015); avgjøres sammen med produktspørsmålet i `docs/PRODUCT.md`.

## Sist ferdigstilt

- F0a: dokumentasjonsfundament, ferdig 2026-10-16.
- F0b: Expo-prosjekt med plassholder-skjerm, ferdig 2026-10-16 (D-008).
- F1: navigasjonsskjelett med faner, rute til seriedetaljer, tema og plassholder-skjermer, ferdig 2026-10-16 (D-009).
- F2 steg 1: alias og testoppsett, committet 2026-10-16. F2 steg 2: TVmaze-modulen, committet 2026-10-16 (D-014, D-015).

## Neste planlagte oppgave

**F2 steg 3: TanStack Query og søk.** Se «Pågående / uferdig arbeid». Hele F2 er ferdig når alle tilstander (loading, empty, error) fungerer på søk og seriedetaljer, og testene er grønne (se `docs/ROADMAP.md`).

`npx expo install` ga feil resultat for testpakkene (se D-012; pakkene havnet i `dependencies` og med feil Jest-versjon), så sjekk alltid `package.json` etter installasjon: pakken skal ligge i riktig seksjon og ha riktig hovedversjon. For `zod` ble resultatet riktig (`^4.6.7` i `dependencies`).

## Kjente bugs og blockers

- **Falske rutetyper i watch-modus:** `npm start` skriver `.expo/types/router.d.ts` feil når filer under `src/` endres, og det kan gi falske typefeil på lenker. Omstart av serveren retter det. Se D-008.
- `npm audit` melder 53 sårbarheter (25 moderate, 28 high), uendret etter at `zod` ble lagt til. 26 av dem (7 moderate, 19 high) ligger i produksjonsavhengigheter (`npm audit --omit=dev`), i transitive pakker i Expo/React Native-verktøykjeden (Metro, `@expo/cli` m.fl.). De øvrige 27 er dev-avhengigheter fra Jest-verktøyet. Ingen av dem er i pakker vi har valgt direkte. `npm audit fix` er ikke kjørt, siden `--force` kan bryte SDK-versjonene. Vurderes på nytt ved SDK-oppgradering.
- npm 12 blokkerer installasjonsscript som ikke er godkjent i `allowScripts`: `unrs-resolver` (avhengighet av `eslint-config-expo`) og `@parcel/watcher` (kom med Jest-installasjonen). Lint, typecheck og tester virker likevel. Ingen av dem er godkjent uten at brukeren har sagt ja.
- `expo.install.exclude` i `package.json` inneholder `jest` og `@types/jest`, fordi Expos versjonstabell forventer Jest 29 mens `jest-expo` krever Jest 30 (D-012). Fjernes når Expo retter tabellen.
- Jest kan ikke gjøre ekte nettverkskall: `jest-expo` erstatter `fetch` med React Natives polyfill. Tester mocker `fetch`.

## Midlertidige antakelser

- Tekstene i appen er på norsk (ikke bekreftet). Fanenavnene kommer fra forslaget i `docs/ROADMAP.md`.
- Appnavnet «EpisodeHub» og deep link-scheme `episodehub` er plassholdere. Bundle-ID og Android-pakkenavn er ikke satt; de avgjøres før publisering (se `docs/ROADMAP.md`).
- Åpne produktspørsmål (kalenderuke eller 7 dager, hvor langt «Nylig» går, spesialepisoder) er ikke avgjort. Se `docs/PRODUCT.md`.
- Android er primær testplattform. iOS testes i Expo Go på fysisk enhet hvis tilgjengelig.

## Utviklingsmiljø (kartlagt 2026-10-16)

Windows 11. Installert: Node 24.18, npm 12, pnpm 9 (brukes ikke; prosjektet bruker npm), Docker 28, Git 2.37.

Ikke installert: Supabase CLI, EAS CLI og Android SDK (`adb`). En JDK finnes, men `java --version` feilet ved oppstart. Ingenting av dette blokkerer utvikling i Expo Go: den trenger ikke Android SDK, og CLI-er kan kjøres via `npx`. Av samme grunn er det bare `npm start` som er satt opp, ikke `android`- og `ios`-script.

Nøkkelversjoner (se `package.json`): Expo SDK 58, React Native 0.88, React 19.3, TypeScript 6, ESLint 9, Prettier 3, Jest 30 med `jest-expo` 58, Zod 4.

## Kommandoer som forventes å kjøre uten feil

- `npm install`
- `npm run typecheck`
- `npm run lint` (`npm run lint -- --fix` retter formatering)
- `npm test` (Jest, én kjøring; watch: `npm test -- --watch`)
- `npm start` (Expo-utviklingsserver; skann QR-koden i Expo Go)
- `npx expo-doctor` (sjekker avhengigheter og konfigurasjon)
