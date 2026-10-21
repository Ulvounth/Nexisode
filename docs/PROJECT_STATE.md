# Prosjektstatus

Sist oppdatert: 2026-10-21 (F5 ferdig, prøvd av brukeren; neste er F6)

Handoff for nye Claude-sesjoner. Skrives om ved hver statusendring: utdatert status erstattes, ikke bygges på. Ikke en changelog. Hold under ca. 80 linjer.

## Kort status

F0a, F0b, F1, F2, F3, **F4 (fulgte serier)** og **F5 (episodeoversikt)** er ferdige. Brukeren har prøvd innloggingsflyten i Expo Go på Android 2026-10-17, «Følg»-knappen og lista 2026-10-19, og *Neste sending* og oversikten 2026-10-21 (rapportene har vært uten detaljer; om F5 sa brukeren at «testingen var fin»). Valgene for F3 står i D-019 (e-post og passord uten registrering i appen, økten i SecureStore delt i biter, ett hostet EU-prosjekt), for F4 i D-020 (bare TVmaze-ID i databasen, datalag i `src/supabase/`, økt i kontekst, Query-nøkler med bruker-id) og for F5 i D-021 og D-022 (se «F5 for referanse»). Neste fase er **F6** (sette episoder, *Neste å se*), ikke startet. Brukeren droppet målingene av første lasting med mange serier, og sa at andre feil tas når de dukker opp, «når førstepilot er ferdig».

## Hva fungerer nå

- Tre faner (Oversikt, Søk, Mine serier) og ruten `show/[id]`. **Søk** (D-016) og **seriedetaljer** (D-017) fungerer mot TVmaze, med loading-, empty- og error-tilstander. Seriedetaljer har en **«Følg»-knapp** og *Neste sending* (vises ikke når serien ikke har en). **Mine serier** viser innloggingsskjema (e-post og passord) når utlogget, og når innlogget e-post med «Logg ut» og lista over fulgte serier (sist fulgte først; trykk åpner seriedetaljer). **Oversikt** viser *I dag*, *Neste 7 dager* og *Nylig publisert* for en innlogget bruker (én rad per serie og dag; trykk åpner seriedetaljer), med fremdrift («Henter serier … X av Y») og «Kunne ikke hente N av M serier» mens og etter at seriene lastes; utlogget gir en tekst med «Gå til Mine serier». Dra ned (også uten rader) oppdaterer det som har feilet eller er over en time gammelt, og melder det hvis oppdateringen feiler; «Prøv igjen» (på feilene, og når alle har feilet) henter bare det som har feilet; og rader i *I dag* får « · publisert» når alle episodene i raden er ute (D-022). Prøvd av brukeren på Android i Expo Go 2026-10-21.
- **TVmaze-modulen** i `src/tvmaze/` med domenetyper i `src/domain/` (D-015) og en rate-begrenser på 15 kall per 10 s (D-021), **Query-oppsett** i `src/query/` (D-016), delte komponenter i `src/components/` og **økt-konteksten** i `src/auth/` (`SessionProvider` i rotlayouten, `useSession`). Struktur, dataflyt og feilmodell står i `docs/ARCHITECTURE.md`.
- **Datologikken** for episodeoversikten (`day.ts`, `airing.ts` og `overview.ts` i `src/domain/`, D-021) er bygget og testet. `unpublishedEpisodes` og `findNextAiring` brukes av *Neste sending* (via `NextAiring` og `formatAiring` i `src/components/`), og `buildOverview` av Oversikt-skjermen. `useFollowedEpisodes` i `src/query/` henter serie og episoder for alle fulgte serier og gir `ShowEpisodes[]` til den, med fremdrift og delvise feil. Tester kjører i Oslo, Los Angeles og Auckland via `jest/timeZoneEnvironment.js` (se «Datologikk» i `ARCHITECTURE.md`).
- **Supabase-modulen** i `src/supabase/` (D-019): `config.ts` (bare en publishable key godtas), `secureStorage.ts` (økten i SecureStore delt i biter, én operasjon om gangen), `client.ts` (`getSupabase()`, lat) og `auth.ts` (`onUserChange`, `signIn`, `signOut`; feil som `SupabaseAuthError` med `kind`) og `followedShows.ts` (`listFollowedShowIds`, `followShow`, `unfollowShow`; feil som `SupabaseDataError` med `kind`; brukes av «Følg»-knappen via `src/query/`). Skjermene ser bare en `User` (id og e-post), aldri tokens. Utlogging gjelder bare denne enheten. `supabase/config.toml` kommer fra `supabase init`; kjør aldri `supabase config push` uten `config diff` først. CLI-en er logget inn og koblet til prosjektet `episodehub` (ref `eldcqbyqkepfiwarkzvv`, eu-west-1) siden 2026-10-17. Kontoen har to andre prosjekter som ikke er våre (`roboconnect`, `stockagent`): bruk bare `--linked`, aldri `--project-ref` for dem.
- Felles farger og avstander i `src/theme.ts`. Imports bruker aliaset `@/*` (D-013). Jest kjører med `jest-expo` (D-012). Bilder: React Natives `Image` (D-018).
- Verifisert 2026-10-20 (etter siste kodeendring): `npm run typecheck`, `npm run lint` og `npm test` (431 tester, 36 suiter) er grønne. `npx expo export --platform android` bygger (til en midlertidig mappe utenfor repoet); Hermes-bundelen er 4,1 MB. `npx expo-doctor` gir 19 av 20: `expo` (58.0.12, forventet ~58.0.14) og `expo-router` (58.0.21, forventet ~58.0.23) er patch-versjoner bak; ikke oppgradert. Mot det ekte prosjektet ga et forsøk med feil passord `invalid_credentials`/400, og `GET /auth/v1/settings` viser `disable_signup: true`.
- Manuell test i Expo Go på Android (brukerens rapporter): F1 og F2 bestått. F3 2026-10-17, punkt 1–6: skjemaet, feil passord, innlogging, **økten består etter at appen er lukket og åpnet igjen** (første ekte prøve av SecureStore), utlogging, og innlogging uten nett. Testen ble gjort **før** rettelsene etter code review (se under). F5 2026-10-21: *Neste sending* og oversikten, «fin», uten detaljer. Skjermene og hooken har ingen automatiske tester; bare ren logikk testes.
- Tabellen `followed_shows` finnes i det hostede prosjektet (migrasjon `20261017154214`, D-020; `migration list --linked` viser den på både lokal og remote 2026-10-19). Datalaget er testet med mocket klient og har sendt ekte kall fra «Følg»-knappen i brukerens test 2026-10-19. Claude leste aldri radene (en spørring mot produksjonsdata ble avslått av verktøyet i økten); se «Pågående / uferdig arbeid» for det brukeren så i dashboardet. `.env` finnes lokalt, er fylt inn og er ignorert av git.

## Pågående / uferdig arbeid

Ingenting pågår. F5 er ferdig og committet.

**F5 for referanse (valgene står i D-021 og D-022, reglene i «Episodeoversikten» i `PRODUCT.md`, strukturen i `ARCHITECTURE.md` under «Dataflyt», «Datologikk» og «TVmaze-modulen»):** beslutningene (`5da24aa`), rate-begrenser i TVmaze-modulen (`d938874`), datologikken i `src/domain/` med tester i tre tidssoner (`0de26da`), *Neste sending* i seriedetaljer (`6d2a87a`), hooken `useFollowedEpisodes` (`ad91650`) og Oversikt-skjermen med «Prøv igjen», dra-for-å-oppdatere, oppfriskning ved fokus og « · publisert» (`409f4eb`). Hvert steg ble kodegjennomgått, og rettelsene ligger i commitene.

**Åpent fra F5, bevisst ikke gjort:**

- Første lasting med mange serier er ikke målt (tid, minne, om skjermen hakker mens store lister tolkes); brukeren droppet målingene 2026-10-21, og D-021 godtok det uten måling. Regnet ut: ca. 30 s for 30 serier uten noe i cachen (to kall per serie, 15 per 10 s). Merkes det, er `?embed=episodes` på serie-kallet et åpent alternativ (begge deler i ett kall), men det krever en ny funksjon i TVmaze-modulen og at ett svar skrives til to Query-nøkler; se D-021.
- Ikke automatisk testet, siden det krever en renderer (`@testing-library/react-native`, en ny pakke som ikke er besluttet): `useQueries`-kallet i `useFollowedEpisodes`, tellerne og feilen i `useRefreshFollowedEpisodes`, `useNowOnFocus` og alle komponentene. Ren logikk, og spørringene mot en ekte `QueryClient` med mocket TVmaze, er testet.
- Ordlyd og utseende i oversikten er mine forslag, ikke avklart på forhånd (« · publisert», «Kunne ikke oppdatere …», teksten for utlogget, radoppsettet, at en seksjon uten rader utelates, ukedager med stor forbokstav). Brukeren kommenterte dem ikke i testen.
- Lista over fulgte serier (Supabase) hentes ikke av dra-for-å-oppdatere. `RangeError` fra `formatAiring` krever en klokke på 9999-12-31, og fallbacken i `formatDayWithWeekday` kreves av `noUncheckedIndexedAccess`.
- Fremdriften i oversikten (`total` minus `shows` og `errors`) stemmer bare så lenge ingen spørring blir `paused`; se «Episoder for oversikten» i `ARCHITECTURE.md`. Kobles `onlineManager` til senere, må hooken få en egen telling.

**F4 for referanse (valgene står i D-020, strukturen i `ARCHITECTURE.md` under «Supabase-modulen» og «Fulgte serier»):** tabell og RLS (`5857f25`), typet klient og datalaget `src/supabase/followedShows.ts` med `SupabaseDataError` (`18137dc`), `SessionProvider` i rotlayouten (`c4f575c`), Query-laget med `followedShowsOptions` og `useSetFollowed` (`6b3f396`), `FollowButton` i seriedetaljer (`dbe5ae6`) og lista i Mine serier (`ad73891`). Alle ble kodegjennomgått, og rettelsene ligger i commitene.

**RLS er verifisert.** På databasenivå 2026-10-17 og 2026-10-19, mot det ekte prosjektet: RLS er på, `anon` har ingen rettigheter (et ekte API-kall uten innlogging fikk 42501 på GET og POST), `authenticated` har select, insert og delete (ikke update), og policyene har riktig rolle og uttrykk. Kryss-bruker-testen (to brukere i dashboardet: den opprinnelige og en testbruker; 13 sjekker, alle bestått) kjørte som rollen `authenticated` med hver brukers `sub`-claim i én transaksjon som ble rullet tilbake. Gjennom appen og det ekte API-et ble brukeren bedt om å følge som den vanlige brukeren, se at lista er tom som testbrukeren, følge en annen serie og se at bare egne serier står der. Brukeren rapporterte 2026-10-19 at «testen gikk bra», uten detaljer om hvilke punkter. Tabellen var tom i dashboardet da brukeren sjekket etterpå (skjermbilde), trolig fordi seriene ble tatt ut igjen; det er ikke bekreftet. Kryss-bruker-sjekken gjennom API-et er altså rapportert bestått, ikke observert i radene. Testen ligger ikke i repoet.

F3 steg 2 (`c037e6a`) la til `src/auth/`, `src/supabase/auth.ts` og `errors.ts`, `src/domain/user.ts` og `src/components/{SignInForm,AccountBar,Button}.tsx`. `ErrorState` bruker nå den felles `Button`.

Rettelsene etter code review i F3 kom etter brukerens manuelle test og er ikke prøvd for hånd: `keepIfUnchanged`, vakt mot dobbel innsending og «Fyll inn e-post og passord.» på «go» med tomme felt i `SignInForm`, og en generell tekst for `config` (årsaken logges med `console.error`). De er dekket av tester der det går (`keepIfUnchanged`, feilteksten og loggingen), men ikke selve skjemaet.

**Ikke bekreftet:**

- iOS: ingenting er prøvd der.
- At skjemaet oppfører seg riktig etter code review-rettelsene i F3 (to minutter i Expo Go: trykk «go» med tomme felt, og feil passord).
- Lista i Mine serier med mange serier etter rate-begrenseren: at rader venter på tur med «Henter serie …» i stedet for å gi 429, og at de står tomme et øyeblikk ved rask rulling. Begrenseren er bare testet med falsk klokke og mocket `fetch`, ikke mot TVmaze. «Følg»-knappen og lista er prøvd av brukeren med få serier, uten detaljer.
- Fra F2: at feiltilstanden i episodedelen (`minHeight: 160`) ser riktig ut med stor systemskrift, og at søket ser riktig ut etter rettelsen av tilstandsrekkefølgen. Det samme gjelder oversikten: oppførselen med stor systemskrift er ukjent.
- Oversiktens spesialtilfeller som krever tid eller dårlig nett: «Kunne ikke oppdatere» (krever data over en time gamle og så flymodus), og at « · publisert» og dagen retter seg etter at et sendetidspunkt eller midnatt er passert. Brukerens «fin» omfattet ikke detaljer, så det er ikke bekreftet at disse ble prøvd.
- Datologikken er testet i Node (V8); på Android (Hermes) er den prøvd av brukeren 2026-10-21 uten innvendinger, men ikke på iOS. `new Date(streng)` leser bare en `airstamp` på formen `…T…` med `Z` eller `±HH:mm` (andre former faller tilbake til `airdate`).
- Spesialepisoder er ikke hentet (D-015) og er avgjort utenfor F5.

## Neste planlagte oppgave

**F6** (`docs/ROADMAP.md`): tabell for sette episoder med RLS, markering av sett eller usett (også «marker alt til og med denne som sett») og *Neste å se* per fulgt serie. Ikke startet, og et roadmap-punkt er ikke tillatelse til å implementere det: start med en plan og beslutninger med brukeren (`DECISIONS.md`). Det åpne produktspørsmålet må avgjøres først: skal *Neste å se* bare peke på publiserte episoder? Forslag: ja, og er man à jour, vises *Neste sending* i stedet (se `docs/PRODUCT.md`). Mønsteret fra F4 gjelder: migrasjon der RLS slås på i samme migrasjon som tabellen, `grant ... to authenticated` i hver ny migrasjon (D-019), datalag i `src/supabase/`, Query-nøkler med bruker-id, og `npx supabase gen types typescript --linked --schema public` på nytt etter migrasjonen (D-020). Sjekk alltid `package.json` etter `npx expo install`: pakken skal ligge i riktig seksjon og ha riktig hovedversjon (se D-012).

Kjent avveining (D-021): køen i begrenseren er første inn først ut, så et søk rett etter oppstart kan vente bak oversiktens kall.

## Kjente bugs og blockers

- **Fulgt serie som forsvinner fra TVmaze** kan ikke tas ut av lista: raden viser «Fant ikke det du lette etter.» uten «Prøv igjen», og seriedetaljer gir samme feil uten «Følg»-knapp. Usannsynlig (TVmaze-ID-er forsvinner sjelden), og ikke løst. Vurderes når «slutt å følge» fra lista bygges, eller i F7.
- **TVmaze-kallene i lista går i kø.** Rate-begrenseren (D-021) slipper høyst 15 kall per 10 s gjennom, så en lang liste (100+ serier) fylles over tid, og rader venter på tur med «Henter serie …». Lista bruker fortsatt små `FlatList`-vinduer (`initialNumToRender={8}`, `windowSize={2}`), og en rad som forlater vinduet tas ut av køen. Rader kan stå tomme et øyeblikk ved rask rulling. 429 er fortsatt mulig hvis andre enheter på samme IP bruker TVmaze samtidig (begrenseren gjelder bare denne appen); raden viser da «Prøv igjen».
- **Lista i Mine serier oppdateres ikke når brukeren bytter tilbake til fanen**, bare når en komponent monteres (for eksempel et besøk i seriedetaljer) eller når appen endrer lista selv. En endring fra en annen enhet vises først da. Bevisst ikke løst (fokus er ikke koblet til Query, D-016).
- **Neste sending og oversikten oppdateres ikke av seg selv når tiden går.** *Neste sending* leser klokka ved hver rendering, og oversikten leser den når fanen får fokus og når dagen har skiftet (`useNowOnFocus`, D-022), så begge blir riktige når skjermen rendres. En skjerm som står helt urørt forbi sendetidspunktet eller midnatt, viser gammel tekst (og oversikten mangler « · publisert») til noe får den til å rendre; fokus er navigasjonens, så å komme tilbake fra en annen app teller ikke. Et minutt-tikk og `AppState` er ikke bygget. Vurderes i F7. En episode som slippes mens appen står åpen, dukker opp i oversikten først når TVmaze-dataene er over en time gamle og noe henter dem på nytt (dra-for-å-oppdatere).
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
