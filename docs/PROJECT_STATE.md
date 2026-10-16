# Prosjektstatus

Sist oppdatert: 2026-10-16 (etter F2 steg 4: seriedetaljer og kreditering)

Handoff for nye Claude-sesjoner. Skrives om ved hver statusendring: utdatert status erstattes, ikke bygges på. Ikke en changelog. Hold under ca. 80 linjer.

## Kort status

F0a, F0b og F1 er ferdige. F2 er implementert i alle fire steg og committet. **Steg 4 (seriedetaljer og kreditering) er verifisert med checks og kodegjennomgang, men ikke testet manuelt i Expo Go.** F2 regnes som ferdig når brukeren har testet steg 4 (se «Pågående / uferdig arbeid»).

## Hva fungerer nå

- Tre faner (Oversikt, Søk, Mine serier) og ruten `show/[id]`. **Søk** fungerer: søk ved innsending (D-016) med tilstandene hjelpetekst, loading, empty og error. **Seriedetaljer** fungerer (D-017): plakat, navn, status, premiere/slutt, «Originalt på», sjangre, beskrivelse, «Data fra TVmaze» som lenke, og sesonger i en `SectionList` (sammenleggbare, nyeste først, bare nyeste åpen). Episoderader viser nummer, navn og dato (`DD.MM.ÅÅÅÅ`). Oversikt og Mine serier er plassholdere.
- Ugyldig id i URL-en (`parseShowId`) gir «Fant ikke serien.» uten nettverkskall. En serie TVmaze ikke kjenner gir «Fant ikke det du lette etter.» uten «Prøv igjen». Serien og episodene hentes i hver sin spørring med egne tilstander. Gamle data vises hvis en bakgrunnshenting feiler.
- **TVmaze-modulen** i `src/tvmaze/` med domenetyper i `src/domain/` (D-015): `searchShows`, `getShow` og `getShowEpisodes` med timeout, retry, 429-håndtering, avbrytelse, Zod-validering og normalisering.
- **Query-oppsett** i `src/query/` (D-016): `createQueryClient()` (`staleTime` 60 min, `retry: false`) og hooks `useShowSearch`, `useShow`, `useShowEpisodes`. Delte tilstandskomponenter i `src/components/`. Struktur, dataflyt og feilmodell står i `docs/ARCHITECTURE.md`.
- Felles farger og avstander i `src/theme.ts`. Imports bruker aliaset `@/*` (D-013). Jest kjører med `jest-expo` (D-012). Bilder: React Natives `Image` (D-018).
- Verifisert 2026-10-16 etter steg 4: `npm run typecheck`, `npm run lint`, `npm test` (94 tester, 12 suiter) og `npx expo-doctor` (20 av 20) er grønne, og `npx expo export --platform android` bundler (3,4 MB, uendret). Mot det ekte API-et under Node: alle 9 520 episoder av Days of Our Lives passerer valideringen uten advarsler (ca. 0,4 s for henting, parsing og validering; ikke Hermes).
- Manuell test i Expo Go: bestått for F1, etter steg 1 og etter steg 3 (brukerens rapport). **Steg 4 er ikke testet manuelt.** Skjermene har ingen automatiske tester; bare ren logikk testes.
- Ingen Supabase- eller datalagskode. Ingen `.env`-filer.

## Pågående / uferdig arbeid

**Mål:** avslutte F2. Ingen halvferdig kode; alt er committet.

- **Gjenstår (brukeren):** manuell test av seriedetaljer i Expo Go. Forslag til testtilfeller: Breaking Bad (id 169, kort), The Simpsons (83, 38 sesonger), **Days of Our Lives (812, 9 520 episoder)**, en søkt serie uten bilde eller beskrivelse, og en ugyldig lenke (`/show/abc`, f.eks. `exp://<ip>:8081/--/show/abc`; lenkeformatet er ikke prøvd). Flymodus gir nettverksfeil. Se særlig etter: tid til episodelista vises for Days of Our Lives (8 s timeout gjelder også lesing av svaret, D-014 og D-017), at sesongoverskriftene åpner og lukker, og at headertittelen blir seriens navn.
- **Layout som ikke er sett på skjerm:** feil- og loading-tilstanden i episodedelen bruker `minHeight: 160` rundt `CenteredMessage` (som er `flex: 1`). Sjekk den med stor systemskrift og en feiltilstand.
- **Til avklaring med brukeren:** `ShowSearchResults` har samme `isError`-før-`data`-feil som ble rettet i seriedetaljene (se «Kjente bugs»). Fiks er en omrokering av to `if`-er; ikke gjort fordi filen ligger utenfor steg 4.
- **Åpent fra testen:** viser Days of Our Lives timeout eller treg parsing på telefonen, er det en ny beslutning (timeout eller en annen henting, se D-017), ikke noe som skal rettes i det stille.
- **Åpent produktspørsmål:** spesialepisoder er ikke hentet (D-015); avgjøres sammen med `docs/PRODUCT.md`. *Neste sending* i seriedetaljer er flyttet til F5 (D-017, `docs/ROADMAP.md`).

## Sist ferdigstilt

- F0a: dokumentasjonsfundament, ferdig 2026-10-16.
- F0b: Expo-prosjekt med plassholder-skjerm, ferdig 2026-10-16 (D-008).
- F1: navigasjonsskjelett med faner, rute til seriedetaljer, tema og plassholder-skjermer, ferdig 2026-10-16 (D-009).
- F2 steg 1–3: alias og testoppsett, TVmaze-modulen (D-014, D-015), TanStack Query og søk (D-016), alle committet 2026-10-16.
- F2 steg 4: seriedetaljer og kreditering, committet 2026-10-16 (D-017, D-018), venter på manuell test.

## Neste planlagte oppgave

Etter at steg 4 er testet manuelt, er F2 ferdig (da settes F2 til «Ferdig» i `docs/ROADMAP.md`). Neste fase i `docs/ROADMAP.md` er **F3 (Supabase, innlogging)**, som har flere åpne valg i `docs/DECISIONS.md` (innlogging, region, dev-miljø, øktlagring, typer, `.env`). Ikke start F3 uten at brukeren ber om det; diskuter valgene først.

`npx expo install` ga feil resultat for testpakkene (se D-012; pakkene havnet i `dependencies` og med feil Jest-versjon), så sjekk alltid `package.json` etter installasjon: pakken skal ligge i riktig seksjon og ha riktig hovedversjon. For `zod` (`^4.6.7`) og `@tanstack/react-query` (`^5.104.3`) ble resultatet riktig, begge i `dependencies`.

## Kjente bugs og blockers

- **`ShowSearchResults` sjekker `isError` før `data`** (steg 3, committet). Feiler en bakgrunnshenting av et cachet søk (`staleTime` 60 min), erstattes resultatene av en feilskjerm selv om spørringen beholder de gamle dataene. Samme feil er rettet i seriedetaljene; søket er ikke endret fordi det ligger utenfor steg 4.
- **Falske rutetyper i watch-modus:** `npm start` skriver `.expo/types/router.d.ts` feil når filer under `src/` endres, og det kan gi falske typefeil på lenker. Omstart av serveren retter det. Se D-008.
- `npm audit` melder 53 sårbarheter (25 moderate, 28 high), uendret etter at `zod` og `@tanstack/react-query` ble lagt til. 26 av dem (7 moderate, 19 high) ligger i produksjonsavhengigheter (`npm audit --omit=dev`), i transitive pakker i Expo/React Native-verktøykjeden (Metro, `@expo/cli` m.fl.). De øvrige 27 er dev-avhengigheter fra Jest-verktøyet. Ingen av dem er i pakker vi har valgt direkte. `npm audit fix` er ikke kjørt, siden `--force` kan bryte SDK-versjonene. Vurderes på nytt ved SDK-oppgradering.
- npm 12 blokkerer installasjonsscript som ikke er godkjent i `allowScripts`: `unrs-resolver` (avhengighet av `eslint-config-expo`) og `@parcel/watcher` (kom med Jest-installasjonen). Lint, typecheck og tester virker likevel. Ingen av dem er godkjent uten at brukeren har sagt ja.
- `expo.install.exclude` i `package.json` inneholder `jest` og `@types/jest`, fordi Expos versjonstabell forventer Jest 29 mens `jest-expo` krever Jest 30 (D-012). Fjernes når Expo retter tabellen.
- Jest kan ikke gjøre ekte nettverkskall: `jest-expo` erstatter `fetch` med React Natives polyfill. Tester mocker `fetch`.
- Skjermene har ingen automatiske tester; komponenttester ville kreve `@testing-library/react-native`, en ny pakke som ikke er besluttet.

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
