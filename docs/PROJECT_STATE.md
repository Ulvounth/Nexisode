# Prosjektstatus

Sist oppdatert: 2026-10-16 (etter F2 steg 1: alias og testoppsett)

Handoff for nye Claude-sesjoner. Skrives om ved hver statusendring: utdatert status erstattes, ikke bygges på. Ikke en changelog. Hold under ca. 80 linjer.

## Kort status

F0a, F0b og F1 er ferdige. Appen har fanenavigasjon og en rute til seriedetaljer med tomme plassholder-skjermer. F2 er startet: verktøyvalgene er tatt (D-010 til D-014), og steg 1 (aliaset `@/*` og testoppsett) er ferdig og committet. Alle checks er grønne. Steg 2 (TVmaze-modulen) tas i en ny chat.

## Hva fungerer nå

- Tre faner (Oversikt, Søk, Mine serier) med ikoner, og ruten `show/[id]` for seriedetaljer. Alle skjermene er plassholdere. Lenken fra Søk til `/show/1` er midlertidig.
- Felles farger og avstander i `src/theme.ts`.
- Importer bruker aliaset `@/*` for `src/*` (D-013). Jest kjører med `jest-expo` (D-012), med én smoke-test i `src/theme.test.ts`.
- Verifisert 2026-10-16 etter steg 1: `npm run typecheck`, `npm run lint`, `npm test`, `npx expo export --platform android` og `npx expo-doctor` (20 av 20) er grønne.
- Manuell test i Expo Go: bestått for F1 (2026-10-16). Etter aliasendringen er appen bare bundlet med `expo export`, ikke åpnet i Expo Go.
- Ingen TVmaze-, Supabase- eller datalagskode. Ingen `.env`-filer. TanStack Query og Zod er besluttet, men ikke installert.

## Pågående / uferdig arbeid

**Mål:** F2, i små steg (rekkefølgen er avtalt med brukeren 2026-10-16). Ingen halvferdig kode; arbeidstreet er rent bortsett fra denne handoffen.

- **Ferdig og committet:** steg 1. Alias `@/*` (`tsconfig.json`, `moduleNameMapper` i `package.json`), `jest-expo` med Jest 30, `test`-script, omskrevne imports, `src/theme.test.ts` (D-012, D-013).
- **Besluttet:** retry ved 429 og timeout ligger i TVmaze-modulen, og TanStack Query gjør ikke retry for feil derfra (D-014).
- **Gjenstår:** (2) TVmaze-modul med Zod og tester, (3) TanStack Query og søk, (4) seriedetaljer og kreditering.
- **Steg 2 i praksis:** installer `zod` (sjekk kompatibilitet med TypeScript 6 først, og sjekk `package.json` etter installasjon). Lag én isolert TVmaze-modul (D-004) som returnerer appens egne domenetyper, aldri rå TVmaze-svar. Modulen skal ha timeout, retry etter D-014, 429-håndtering med `Retry-After`, og Zod-validering som tåler manglende og `null`-felter. Antall forsøk og ventetid fastsettes i modulen og dekkes av tester. Foreslå modulgrenser og domenetyper for brukeren før koding.
- **Berørte filer i steg 2:** nye filer under `src/` (modul og tester), `package.json`/`package-lock.json`, `docs/ARCHITECTURE.md` (TVmaze-modulen og dataflyt).
- **Åpne spørsmål:** ingen som blokkerer steg 2. Bilder: React Natives `Image` til noe annet trengs.

## Sist ferdigstilt

- F0a: dokumentasjonsfundament, ferdig 2026-10-16.
- F0b: Expo-prosjekt med plassholder-skjerm, ferdig 2026-10-16 (D-008).
- F1: navigasjonsskjelett med faner, rute til seriedetaljer, tema og plassholder-skjermer, ferdig 2026-10-16 (D-009).

## Neste planlagte oppgave

**F2: TVmaze-modul, søk og seriedetaljer.** Timeout, feil og 429, normalisering, tester, kreditering. Alle tilstander (loading, empty, error) skal fungere. Se `docs/ROADMAP.md`. Den midlertidige lenken «Åpne eksempelserie» i `src/app/(tabs)/search.tsx` skal fjernes når søket finnes.

Neste steg er steg 2 (TVmaze-modulen), se «Pågående / uferdig arbeid». Zod (D-011) og TanStack Query (D-010) er besluttet og installeres når de trengs. Kompatibilitet med React 19.3, SDK 58 og TypeScript 6 sjekkes mot gjeldende dokumentasjon før hver installasjon. `npx expo install` ga feil resultat for testpakkene (se D-012; pakkene havnet i `dependencies` og med feil Jest-versjon), så sjekk `package.json` etter installasjon: pakken skal ligge i riktig seksjon og ha riktig hovedversjon.

## Kjente bugs og blockers

- **Falske rutetyper i watch-modus:** `npm start` skriver `.expo/types/router.d.ts` feil når filer under `src/` endres, og det kan gi falske typefeil på lenker. Omstart av serveren retter det. Se D-008.
- `npm audit` melder 53 sårbarheter (25 moderate, 28 high). 26 av dem (7 moderate, 19 high) ligger i produksjonsavhengigheter (`npm audit --omit=dev`), i transitive pakker i Expo/React Native-verktøykjeden (Metro, `@expo/cli` m.fl.). De øvrige 27 kom med Jest-verktøyet 2026-10-16 og er dev-avhengigheter. Ingen av dem er i pakker vi har valgt direkte. `npm audit fix` er ikke kjørt, siden `--force` kan bryte SDK-versjonene. Vurderes på nytt ved SDK-oppgradering.
- npm 12 blokkerer installasjonsscript som ikke er godkjent i `allowScripts`: `unrs-resolver` (avhengighet av `eslint-config-expo`) og `@parcel/watcher` (kom med Jest-installasjonen). Lint, typecheck og tester virker likevel. Ingen av dem er godkjent uten at brukeren har sagt ja.
- `expo.install.exclude` i `package.json` inneholder `jest` og `@types/jest`, fordi Expos versjonstabell forventer Jest 29 mens `jest-expo` krever Jest 30 (D-012). Fjernes når Expo retter tabellen.

## Midlertidige antakelser

- Tekstene i appen er på norsk (ikke bekreftet). Fanenavnene kommer fra forslaget i `docs/ROADMAP.md`.
- Appnavnet «EpisodeHub» og deep link-scheme `episodehub` er plassholdere. Bundle-ID og Android-pakkenavn er ikke satt; de avgjøres før publisering (se `docs/ROADMAP.md`).
- Åpne produktspørsmål (kalenderuke eller 7 dager, hvor langt «Nylig» går, spesialepisoder) er ikke avgjort. Se `docs/PRODUCT.md`.
- Android er primær testplattform. iOS testes i Expo Go på fysisk enhet hvis tilgjengelig.

## Utviklingsmiljø (kartlagt 2026-10-16)

Windows 11. Installert: Node 24.18, npm 12, pnpm 9 (brukes ikke; prosjektet bruker npm), Docker 28, Git 2.37.

Ikke installert: Supabase CLI, EAS CLI og Android SDK (`adb`). En JDK finnes, men `java --version` feilet ved oppstart. Ingenting av dette blokkerer utvikling i Expo Go: den trenger ikke Android SDK, og CLI-er kan kjøres via `npx`. Av samme grunn er det bare `npm start` som er satt opp, ikke `android`- og `ios`-script.

Nøkkelversjoner (se `package.json`): Expo SDK 58, React Native 0.88, React 19.3, TypeScript 6, ESLint 9, Prettier 3, Jest 30 med `jest-expo` 58.

## Kommandoer som forventes å kjøre uten feil

- `npm install`
- `npm run typecheck`
- `npm run lint` (`npm run lint -- --fix` retter formatering)
- `npm test` (Jest, én kjøring; watch: `npm test -- --watch`)
- `npm start` (Expo-utviklingsserver; skann QR-koden i Expo Go)
- `npx expo-doctor` (sjekker avhengigheter og konfigurasjon)
