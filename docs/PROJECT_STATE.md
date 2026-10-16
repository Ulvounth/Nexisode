# Prosjektstatus

Sist oppdatert: 2026-10-16

Handoff for nye Claude-sesjoner. Skrives om ved hver statusendring: utdatert status erstattes, ikke bygges på. Ikke en changelog. Hold under ca. 80 linjer.

## Kort status

F0a, F0b og F1 er ferdige. Appen har fanenavigasjon og en rute til seriedetaljer med tomme plassholder-skjermer, testet i Expo Go, og alle checks er grønne. Neste fase er F2, men noen valg må avgjøres først (se «Neste planlagte oppgave»).

## Hva fungerer nå

- Tre faner (Oversikt, Søk, Mine serier) med ikoner, og ruten `show/[id]` for seriedetaljer. Alle skjermene er plassholdere. Lenken fra Søk til `/show/1` er midlertidig.
- Felles farger og avstander i `src/theme.ts`.
- Verifisert 2026-10-16: `npm run typecheck`, `npm run lint`, `npx expo export --platform android` og `npx expo-doctor` (20 av 20) er grønne.
- Manuell test i Expo Go: bestått, bekreftet av brukeren 2026-10-16 (faner, ikoner og navigasjon til seriedetaljer).
- Ingen TVmaze-, Supabase- eller datalagskode. Ingen `.env`-filer.

## Pågående / uferdig arbeid

Ingen. Alt arbeid er ferdig og committet.

## Sist ferdigstilt

- F0a: dokumentasjonsfundament, ferdig 2026-10-16.
- F0b: Expo-prosjekt med plassholder-skjerm, ferdig 2026-10-16 (D-008).
- F1: navigasjonsskjelett med faner, rute til seriedetaljer, tema og plassholder-skjermer, ferdig 2026-10-16 (D-009).

## Neste planlagte oppgave

**F2: TVmaze-modul, søk og seriedetaljer.** Timeout, feil og 429, normalisering, tester, kreditering. Alle tilstander (loading, empty, error) skal fungere. Se `docs/ROADMAP.md`. Starter først når brukeren ber om det. Den midlertidige lenken «Åpne eksempelserie» i `src/app/(tabs)/search.tsx` skal fjernes når søket finnes.

Må avgjøres sammen med brukeren før F2 starter (anbefalinger står under «Åpne beslutninger» i `docs/DECISIONS.md`): datahenting (TanStack Query), runtime-validering (Zod) og testoppsett (`jest-expo`). Alle tre er nye pakker.

Lite valg å ta opp: om imports skal bruke aliaset `@/*` for `src/*`. Rutefilene importerer nå med `../../components/...`, og det blir lengre når mappene vokser.

## Kjente bugs og blockers

- **Falske rutetyper i watch-modus:** `npm start` skriver `.expo/types/router.d.ts` feil når filer under `src/` endres, og det kan gi falske typefeil på lenker. Omstart av serveren retter det. Se D-008.
- `npm audit` melder 26 sårbarheter (7 moderate, 19 high). Alle ligger i transitive avhengigheter i Expo/React Native-verktøykjeden (Metro, `@expo/cli` m.fl.), ikke i pakker vi har valgt selv. `npm audit fix` er ikke kjørt, siden `--force` kan bryte SDK-versjonene. Vurderes på nytt ved SDK-oppgradering.
- npm 12 blokkerer `postinstall`-scriptet til `unrs-resolver` (en avhengighet av `eslint-config-expo`) fordi det ikke er godkjent i `allowScripts`. Lint og typecheck virker likevel, og scriptet er ikke godkjent uten at brukeren har sagt ja.

## Midlertidige antakelser

- Tekstene i appen er på norsk (ikke bekreftet). Fanenavnene kommer fra forslaget i `docs/ROADMAP.md`.
- Appnavnet «EpisodeHub» og deep link-scheme `episodehub` er plassholdere. Bundle-ID og Android-pakkenavn er ikke satt; de avgjøres før publisering (se `docs/ROADMAP.md`).
- Åpne produktspørsmål (kalenderuke eller 7 dager, hvor langt «Nylig» går, spesialepisoder) er ikke avgjort. Se `docs/PRODUCT.md`.
- Android er primær testplattform. iOS testes i Expo Go på fysisk enhet hvis tilgjengelig.

## Utviklingsmiljø (kartlagt 2026-10-16)

Windows 11. Installert: Node 24.18, npm 12, pnpm 9 (brukes ikke; prosjektet bruker npm), Docker 28, Git 2.37.

Ikke installert: Supabase CLI, EAS CLI og Android SDK (`adb`). En JDK finnes, men `java --version` feilet ved oppstart. Ingenting av dette blokkerer utvikling i Expo Go: den trenger ikke Android SDK, og CLI-er kan kjøres via `npx`. Av samme grunn er det bare `npm start` som er satt opp, ikke `android`- og `ios`-script.

Nøkkelversjoner (se `package.json`): Expo SDK 58, React Native 0.88, React 19.3, TypeScript 6, ESLint 9, Prettier 3.

## Kommandoer som forventes å kjøre uten feil

- `npm install`
- `npm run typecheck`
- `npm run lint` (`npm run lint -- --fix` retter formatering)
- `npm start` (Expo-utviklingsserver; skann QR-koden i Expo Go)
- `npx expo-doctor` (sjekker avhengigheter og konfigurasjon)
