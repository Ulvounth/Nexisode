# Prosjektstatus

Sist oppdatert: 2026-10-16

Handoff for nye Claude-sesjoner. Skrives om ved hver statusendring: utdatert status erstattes, ikke bygges på. Ikke en changelog. Hold under ca. 80 linjer.

## Kort status

F0a (dokumentasjon) og F0b (Expo-prosjekt) er ferdige. Appen er et Expo-prosjekt med én plassholder-skjerm, testet i Expo Go, og alle checks er grønne. Neste fase er F1.

## Hva fungerer nå

- Expo SDK 58 med Expo Router og én plassholder-skjerm i `src/app/`. TypeScript med `strict` og `noUncheckedIndexedAccess`, ESLint med Prettier.
- Verifisert 2026-10-16: `npm run typecheck` og `npm run lint` passerer, begge fanger bevisst innlagte feil, `npx expo export --platform android` bundler, og `npx expo-doctor` gir 20 av 20 sjekker.
- Manuell test i Expo Go: bestått, bekreftet av brukeren 2026-10-16.
- Ingen TVmaze-, Supabase- eller datalagskode. Ingen `.env`-filer.

## Pågående / uferdig arbeid

Ingen.

## Sist ferdigstilt

- F0a: dokumentasjonsfundament, handoff-test bestått 2026-10-16.
- F0b: Expo-prosjekt med plassholder-skjerm, ferdig 2026-10-16. Valgene er samlet i D-008.

## Neste planlagte oppgave

**F1: Navigasjonsskjelett.** Faner (forslag: Oversikt, Søk, Mine serier), rute til seriedetaljer, felles farger og avstander. Ferdig når man kan navigere mellom tomme skjermer på Android og iOS. Se `docs/ROADMAP.md`. Starter først når brukeren ber om det.

Lite valg å ta opp med brukeren i F1: om imports skal bruke aliaset `@/*` for `src/*`. Det er ikke satt opp, siden ingenting importerer på tvers av mapper ennå.

## Kjente bugs og blockers

- `npm audit` melder 26 sårbarheter (7 moderate, 19 high). Alle ligger i transitive avhengigheter i Expo/React Native-verktøykjeden (Metro, `@expo/cli` m.fl.), ikke i pakker vi har valgt selv. `npm audit fix` er ikke kjørt, siden `--force` kan bryte SDK-versjonene. Vurderes på nytt ved SDK-oppgradering.
- npm 12 blokkerer `postinstall`-scriptet til `unrs-resolver` (en avhengighet av `eslint-config-expo`) fordi det ikke er godkjent i `allowScripts`. Lint og typecheck virker likevel, og scriptet er ikke godkjent uten at brukeren har sagt ja.

## Midlertidige antakelser

- Tekstene i appen er på norsk (ikke bekreftet).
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
