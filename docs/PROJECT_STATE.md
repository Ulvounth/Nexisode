# Prosjektstatus

Sist oppdatert: 2026-10-20 (F5 steg 3 gjort, kodegjennomgått og committet: *Neste sending* i seriedetaljer)

Handoff for nye Claude-sesjoner. Skrives om ved hver statusendring: utdatert status erstattes, ikke bygges på. Ikke en changelog. Hold under ca. 80 linjer.

## Kort status

F0a, F0b, F1, F2, F3 og **F4 (fulgte serier)** er ferdige. Brukeren har prøvd innloggingsflyten i Expo Go på Android 2026-10-17 og «Følg»-knappen og lista 2026-10-19 (rapport uten detaljer). Valgene for F3 står i D-019 (e-post og passord uten registrering i appen, økten i SecureStore delt i biter, ett hostet EU-prosjekt), og for F4 i D-020 (bare TVmaze-ID i databasen, datalag i `src/supabase/`, økt i kontekst, Query-nøkler med bruker-id). **F5** (episodeoversikt) pågår: planen og beslutningene er på plass (D-021, «Episodeoversikten» i `PRODUCT.md`), rate-begrenseren i TVmaze-modulen (steg 1), datologikken i `src/domain/` (steg 2) og *Neste sending* i seriedetaljer (steg 3) er bygget. Hookene for oversikten og selve Oversikt-skjermen gjenstår.

## Hva fungerer nå

- Tre faner (Oversikt, Søk, Mine serier) og ruten `show/[id]`. **Søk** (D-016) og **seriedetaljer** (D-017) fungerer mot TVmaze, med loading-, empty- og error-tilstander. Seriedetaljer har en **«Følg»-knapp** og *Neste sending* (vises ikke når serien ikke har en). **Mine serier** viser innloggingsskjema (e-post og passord) når utlogget, og når innlogget e-post med «Logg ut» og lista over fulgte serier (sist fulgte først; trykk åpner seriedetaljer). Oversikt er en plassholder.
- **TVmaze-modulen** i `src/tvmaze/` med domenetyper i `src/domain/` (D-015) og en rate-begrenser på 15 kall per 10 s (D-021), **Query-oppsett** i `src/query/` (D-016), delte komponenter i `src/components/` og **økt-konteksten** i `src/auth/` (`SessionProvider` i rotlayouten, `useSession`). Struktur, dataflyt og feilmodell står i `docs/ARCHITECTURE.md`.
- **Datologikken** for episodeoversikten (`day.ts`, `airing.ts` og `overview.ts` i `src/domain/`, D-021) er bygget og testet. Bare `unpublishedEpisodes` og `findNextAiring` er koblet til en skjerm (*Neste sending* via `NextAiring` og `formatAiring` i `src/components/`); `buildOverview` venter på oversikten. Tester kjører i Oslo, Los Angeles og Auckland via `jest/timeZoneEnvironment.js` (se «Datologikk» i `ARCHITECTURE.md`).
- **Supabase-modulen** i `src/supabase/` (D-019): `config.ts` (bare en publishable key godtas), `secureStorage.ts` (økten i SecureStore delt i biter, én operasjon om gangen), `client.ts` (`getSupabase()`, lat) og `auth.ts` (`onUserChange`, `signIn`, `signOut`; feil som `SupabaseAuthError` med `kind`) og `followedShows.ts` (`listFollowedShowIds`, `followShow`, `unfollowShow`; feil som `SupabaseDataError` med `kind`; brukes av «Følg»-knappen via `src/query/`). Skjermene ser bare en `User` (id og e-post), aldri tokens. Utlogging gjelder bare denne enheten. `supabase/config.toml` kommer fra `supabase init`; kjør aldri `supabase config push` uten `config diff` først. CLI-en er logget inn og koblet til prosjektet `episodehub` (ref `eldcqbyqkepfiwarkzvv`, eu-west-1) siden 2026-10-17. Kontoen har to andre prosjekter som ikke er våre (`roboconnect`, `stockagent`): bruk bare `--linked`, aldri `--project-ref` for dem.
- Felles farger og avstander i `src/theme.ts`. Imports bruker aliaset `@/*` (D-013). Jest kjører med `jest-expo` (D-012). Bilder: React Natives `Image` (D-018).
- Verifisert 2026-10-20: `npm run typecheck`, `npm run lint` og `npm test` (383 tester, 30 suiter, etter steg 3 og code review-rettelsene) er grønne. `npx expo export --platform android` bygger (kjørt etter steg 3); Hermes-bundelen er 4,1 MB. `npx expo-doctor` gir 19 av 20: `expo` (58.0.12, forventet ~58.0.14) og `expo-router` (58.0.21, forventet ~58.0.23) er patch-versjoner bak; ikke oppgradert. Mot det ekte prosjektet ga et forsøk med feil passord `invalid_credentials`/400, og `GET /auth/v1/settings` viser `disable_signup: true`.
- Manuell test i Expo Go på Android (brukerens rapporter): F1 og F2 bestått. F3 2026-10-17, punkt 1–6: skjemaet, feil passord, innlogging, **økten består etter at appen er lukket og åpnet igjen** (første ekte prøve av SecureStore), utlogging, og innlogging uten nett. Testen ble gjort **før** rettelsene etter code review (se under). Skjermene og hooken har ingen automatiske tester; bare ren logikk testes.
- Tabellen `followed_shows` finnes i det hostede prosjektet (migrasjon `20261017154214`, D-020; `migration list --linked` viser den på både lokal og remote 2026-10-19). Datalaget er testet med mocket klient og har sendt ekte kall fra «Følg»-knappen i brukerens test 2026-10-19. Claude leste aldri radene (en spørring mot produksjonsdata ble avslått av verktøyet i økten); se «Pågående / uferdig arbeid» for det brukeren så i dashboardet. `.env` finnes lokalt, er fylt inn og er ignorert av git.

## Pågående / uferdig arbeid

F4 er ferdig og committet. F5 steg 0 (dokumentasjon: `PRODUCT.md`, `DECISIONS.md` med D-021, `ROADMAP.md`) og steg 1 (rate-begrenser: `src/tvmaze/rateLimiter.ts`, koblet inn i `client.ts`, tester, og rettet tekst i `ARCHITECTURE.md`, `FollowedShowsList.tsx` og denne filen) er gjort 2026-10-19 og committet (`5da24aa` for beslutningene, `d938874` for begrenseren). Steg 2 (datologikken) er gjort 2026-10-19, kodegjennomgått 2026-10-20 (ni funn, alle rettet) og committet (`0de26da`): `src/domain/{day,airing,overview,fixtures}.ts`, testene `day.test.ts`, `airing.test.ts`, `overview.test.ts`, `timeZones.cases.ts` og `timeZones.{oslo,losAngeles,auckland}.test.ts`, og `jest/timeZoneEnvironment.js`. Steg 3 (*Neste sending*) er gjort og kodegjennomgått 2026-10-20 (åtte funn, fem rettet) og committet (`6d2a87a`): `dayOfWeek` i `src/domain/day.ts` og `unpublishedEpisodes` i `src/domain/airing.ts` (+ tester), `src/components/{formatAiring.ts,formatAiring.test.ts,NextAiring.tsx}`, `NextAiring` satt inn i `ShowEpisodeList.tsx`, og en oppdatert kommentar i `ShowInfo.tsx`. `timeZones.cases.ts` er uendret. Rettet etter gjennomgangen: «nå» ble stående (skanning én gang, klokka leses ved hver rendering), sonetestene for teksten flyttet til `formatAiring.test.ts` i Oslo (domenet importerer ikke fra komponentene), og tomt episodenavn. Ikke rettet, bevisst: `RangeError` fra `formatAiring` (krever en klokke på 9999-12-31), versal ukedag (avgjøres i steg 5) og fallbacken i `formatDayWithWeekday` (kreves av `noUncheckedIndexedAccess`). Resten av F5 står under «Neste planlagte oppgave».

**F4 for referanse (valgene står i D-020, strukturen i `ARCHITECTURE.md` under «Supabase-modulen» og «Fulgte serier»):** tabell og RLS (`5857f25`), typet klient og datalaget `src/supabase/followedShows.ts` med `SupabaseDataError` (`18137dc`), `SessionProvider` i rotlayouten (`c4f575c`), Query-laget med `followedShowsOptions` og `useSetFollowed` (`6b3f396`), `FollowButton` i seriedetaljer (`dbe5ae6`) og lista i Mine serier (`ad73891`). Alle ble kodegjennomgått, og rettelsene ligger i commitene.

**RLS er verifisert.** På databasenivå 2026-10-17 og 2026-10-19, mot det ekte prosjektet: RLS er på, `anon` har ingen rettigheter (et ekte API-kall uten innlogging fikk 42501 på GET og POST), `authenticated` har select, insert og delete (ikke update), og policyene har riktig rolle og uttrykk. Kryss-bruker-testen (to brukere i dashboardet: den opprinnelige og en testbruker; 13 sjekker, alle bestått) kjørte som rollen `authenticated` med hver brukers `sub`-claim i én transaksjon som ble rullet tilbake. Gjennom appen og det ekte API-et ble brukeren bedt om å følge som den vanlige brukeren, se at lista er tom som testbrukeren, følge en annen serie og se at bare egne serier står der. Brukeren rapporterte 2026-10-19 at «testen gikk bra», uten detaljer om hvilke punkter. Tabellen var tom i dashboardet da brukeren sjekket etterpå (skjermbilde), trolig fordi seriene ble tatt ut igjen; det er ikke bekreftet. Kryss-bruker-sjekken gjennom API-et er altså rapportert bestått, ikke observert i radene. Testen ligger ikke i repoet.

F3 steg 2 (`c037e6a`) la til `src/auth/`, `src/supabase/auth.ts` og `errors.ts`, `src/domain/user.ts` og `src/components/{SignInForm,AccountBar,Button}.tsx`. `ErrorState` bruker nå den felles `Button`.

Rettelsene etter code review i F3 kom etter brukerens manuelle test og er ikke prøvd for hånd: `keepIfUnchanged`, vakt mot dobbel innsending og «Fyll inn e-post og passord.» på «go» med tomme felt i `SignInForm`, og en generell tekst for `config` (årsaken logges med `console.error`). De er dekket av tester der det går (`keepIfUnchanged`, feilteksten og loggingen), men ikke selve skjemaet.

**Ikke bekreftet:**

- iOS: ingenting er prøvd der.
- At skjemaet oppfører seg riktig etter code review-rettelsene i F3 (to minutter i Expo Go: trykk «go» med tomme felt, og feil passord).
- Lista i Mine serier med mange serier etter rate-begrenseren: at rader venter på tur med «Henter serie …» i stedet for å gi 429, og at de står tomme et øyeblikk ved rask rulling. Begrenseren er bare testet med falsk klokke og mocket `fetch`, ikke mot TVmaze eller på enhet. «Følg»-knappen og lista er prøvd av brukeren med få serier, uten detaljer.
- Fra F2: at feiltilstanden i episodedelen (`minHeight: 160`) ser riktig ut med stor systemskrift, og at søket ser riktig ut etter rettelsen av tilstandsrekkefølgen.
- Datologikken er testet i Node (V8), ikke i Hermes på enhet: `new Date(streng)` leser bare en `airstamp` på formen `…T…` med `Z` eller `±HH:mm` (andre former faller tilbake til `airdate`), og `padStart` antas å virke likt der. *Neste sending* er nå koblet inn og kan sjekkes i Expo Go (se under); oversikten gjenstår. `NextAiring` og `formatAiring` er ikke sett på enhet: bare tekstfunksjonen har tester, ikke komponenten.
- *Neste sending* i Expo Go: åpne en pågående serie med kommende episoder og se at dag og klokkeslett stemmer med din egen klokke (ikke nettverkets), en avsluttet serie (ingenting vises), og en strømmeserie uten klokkeslett (bare dag). Ikke prøvd.
- Spesialepisoder er ikke hentet (D-015) og er avgjort utenfor F5. *Neste sending* er flyttet til F5 (D-017).

## Neste planlagte oppgave

F5 (`docs/ROADMAP.md`): episodeoversikt (*I dag*, *Neste 7 dager*, *Nylig publisert*, og *Neste sending* i seriedetaljer). Reglene står i «Episodeoversikten» i `docs/PRODUCT.md`, valgene i D-021 (hele episodelister per fulgt serie, rate-begrenser på 15 kall per 10 s i TVmaze-modulen, `Date` i enhetens tidssone uten `Intl`). Planen er godkjent av brukeren 2026-10-19. Ett steg om gangen, med checks og code review etter hvert; commit bare når brukeren ber om det. Ingen nye pakker er planlagt.

1. **Steg 0** (gjort): beslutningene i dokumentasjonen.
2. **Steg 1** (gjort): `src/tvmaze/rateLimiter.ts` (`createRateLimiter`, `acquire(signal?)`), koblet inn i `getJson` før hvert forsøk (også retries), så 8 s-timeouten starter etter at plassen er hentet. Se «TVmaze-modulen» i `ARCHITECTURE.md`.
3. **Steg 2** (gjort, kodegjennomgått og committet, se over): ren datologikk i `src/domain/`: `day.ts` (`localDay`, `addDays`, `isValidDay`), `airing.ts` (`airingOf`, `airingDay`, `isPublished`, `compareAirings`, `findNextAiring`), `overview.ts` (`buildOverview` gir `{ today, upcoming, recent }` med én rad per serie og dag). `process.env.TZ` virker ikke i en Jest-testfil (verifisert), og `globalSetup` gir bare én sone, så sonen settes per testfil av `jest/timeZoneEnvironment.js` (ingen ny pakke; D-021). Testet i Oslo (sommertidsskiftet 2026-10-25), Los Angeles og Auckland, med manglende klokkeslett (12:00 UTC-plassholder), strømmeslipp og grensene ±7/8 dager. Fire innlagte feil (UTC-lesing av `airdate`, tillit til plassholderen, UTC-gettere, 24-timerssteg i `addDays`) ble alle fanget.
4. **Steg 3** (gjort, kodegjennomgått og committet): *Neste sending* i seriedetaljer: `formatAiring.ts`, `NextAiring.tsx`, brukt i `ShowEpisodeList.tsx` under `FollowButton`. Hele lista skannes én gang med `unpublishedEpisodes`, og `findNextAiring` kjøres over resten med en ny `new Date()` ved hver rendering. Plasseringen av komponenten (`ShowInfo`-barn, som gir et layout-hopp når episodene er lastet og kortet dukker opp over sammendraget) og at ingenting vises uten neste sending, er mine valg og ikke avklart med deg. Se hvordan det oppleves i Expo Go før noe endres.
5. **Steg 4 (neste):** `showEpisodesOptions` i `useShowEpisodes.ts` og `useFollowedEpisodes.ts` (`useQueries` med en ren `combine`).
6. **Steg 5:** Oversikt-skjermen: tynn `index.tsx` (lasting, feil, utlogget, innlogget), `EpisodeOverview.tsx` (`SectionList` med loading-, empty- og error-tilstander, fremdrift og delvise feil), `OverviewRow.tsx`, og dra-for-å-oppdatere. Kan deles i 5a og 5b.
7. **Steg 6:** manuell test i Expo Go, `npx expo export --platform android`, og oppdatering av `ARCHITECTURE.md`, denne filen og `ROADMAP.md`.

Kjent avveining (D-021): køen i begrenseren er første inn først ut, så et søk rett etter oppstart kan vente bak oversiktens kall. Hver ny migrasjon trenger `grant ... to authenticated` (D-019), men F5 har ingen. Sjekk alltid `package.json` etter `npx expo install`: pakken skal ligge i riktig seksjon og ha riktig hovedversjon (se D-012).

## Kjente bugs og blockers

- **Fulgt serie som forsvinner fra TVmaze** kan ikke tas ut av lista: raden viser «Fant ikke det du lette etter.» uten «Prøv igjen», og seriedetaljer gir samme feil uten «Følg»-knapp. Usannsynlig (TVmaze-ID-er forsvinner sjelden), og ikke løst. Vurderes når «slutt å følge» fra lista bygges, eller i F7.
- **TVmaze-kallene i lista går i kø.** Rate-begrenseren (D-021) slipper høyst 15 kall per 10 s gjennom, så en lang liste (100+ serier) fylles over tid, og rader venter på tur med «Henter serie …». Lista bruker fortsatt små `FlatList`-vinduer (`initialNumToRender={8}`, `windowSize={2}`), og en rad som forlater vinduet tas ut av køen. Rader kan stå tomme et øyeblikk ved rask rulling. 429 er fortsatt mulig hvis andre enheter på samme IP bruker TVmaze samtidig (begrenseren gjelder bare denne appen); raden viser da «Prøv igjen».
- **Lista i Mine serier oppdateres ikke når brukeren bytter tilbake til fanen**, bare når en komponent monteres (for eksempel et besøk i seriedetaljer) eller når appen endrer lista selv. En endring fra en annen enhet vises først da. Bevisst ikke løst (fokus er ikke koblet til Query, D-016).
- **Neste sending oppdateres ikke av seg selv når tiden går.** Klokka leses ved hver rendering, så teksten blir riktig når skjermen rendres, men en skjerm som står helt urørt forbi sendetidspunktet eller midnatt, viser gammel tekst til noe får den til å rendre. Et minutt-tikk (og `AppState`) er ikke bygget. Vurderes i F7.
- **«Logg inn for å følge»** sender brukeren til Mine serier uten vei tilbake til serien (`router.navigate`), og serien må åpnes på nytt etter innlogging. Valget fra D-020; `router.push` ville gitt to rader faner på stakken.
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
- Åpent produktspørsmål: bare om *Neste å se* skal peke på publiserte episoder (F6). Se `docs/PRODUCT.md`.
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
