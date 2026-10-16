# Prosjektstatus

Sist oppdatert: 2026-10-16

Handoff for nye Claude-sesjoner. Skrives om ved hver statusendring: utdatert status erstattes, ikke bygges på. Ikke en changelog. Hold under ca. 80 linjer.

## Kort status

Repoet inneholder bare dokumentasjon (fase F0a). Ingen appkode, ingen `package.json` og ingen eksterne tjenester er satt opp.

## Hva fungerer nå

- Dokumentasjonsfundamentet: `CLAUDE.md` og fem filer i `docs/`.
- Ingenting kjørbart finnes ennå.

## Pågående / uferdig arbeid

- F0a er opprettet, committet og pushet til `origin/main`. «Ferdig når»-kriteriet er handoff-testen: kjør `/clear` og spør «Hva er status og neste oppgave?». Svaret skal kunne gis fra repoet alene.
- Når testen er bestått: sett F0a til «Ferdig» i `docs/ROADMAP.md` og oppdater denne filen.

## Sist ferdigstilt

F0a: dokumentasjonsfundament opprettet 2026-10-16 (handoff-test gjenstår, se over).

## Neste planlagte oppgave

**F0b: Expo-prosjekt.** TypeScript strict, Expo Router, ESLint, scripts for `typecheck` og `lint`, `.gitignore` og `README.md`. Ferdig når en plassholder-skjerm kjører i Expo Go på Android og alle checks er grønne. Se `docs/ROADMAP.md`.

Må avgjøres sammen med brukeren før F0b starter (anbefalinger står under «Åpne beslutninger» i `docs/DECISIONS.md`):

- Prosjektmal og oppsett av Expo Router.
- `src/app`-struktur.
- `noUncheckedIndexedAccess` og Prettier.

## Kjente bugs og blockers

Ingen.

## Midlertidige antakelser

- Tekstene i appen er på norsk (ikke bekreftet).
- Åpne produktspørsmål (kalenderuke eller 7 dager, hvor langt «Nylig» går, spesialepisoder) er ikke avgjort. Se `docs/PRODUCT.md`.
- Android er primær testplattform. iOS testes i Expo Go på fysisk enhet hvis tilgjengelig.

## Utviklingsmiljø (kartlagt 2026-10-16)

Windows 11. Installert: Node 24.18, npm 12, pnpm 9 (brukes ikke; prosjektet bruker npm), Docker 28, Git 2.37.

Ikke installert: Supabase CLI, EAS CLI og Android SDK (`adb`). En JDK finnes, men `java --version` feilet ved oppstart. Ingenting av dette blokkerer F0b: Expo Go trenger ikke Android SDK, og CLI-er kan kjøres via `npx`.

## Kommandoer som forventes å kjøre uten feil

Ingen ennå. `package.json` opprettes i F0b, og denne seksjonen oppdateres da (start, typecheck, lint).
