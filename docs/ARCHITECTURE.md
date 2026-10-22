# Arkitektur

Beskriver arkitekturen som faktisk eksisterer. Spekulativ arkitektur hører ikke hjemme her; besluttet retning står i `DECISIONS.md`, planlagt arbeid i `ROADMAP.md`.

Sist oppdatert: 2026-10-22 (ren logikk for sette episoder, `watched.ts`, D-023)

## Status

Appen er et Expo-prosjekt (SDK 58, Expo Router) med fanenavigasjon. Søk og seriedetaljer fungerer mot TVmaze via TVmaze-modulen og TanStack Query (se «Dataflyt»). Oversikt viser episoder for fulgte serier i tre seksjoner (se «Oversikt-skjermen» under «Dataflyt»). Mine serier har innlogging og utlogging mot Supabase (se «Innlogging og utlogging») og viser, når man er innlogget, lista over fulgte serier. Tabellen `followed_shows` og datalaget for den finnes (se «Supabase-modulen» og «Database»), og seriedetaljer har en «Følg»-knapp som bruker dem (se «Fulgte serier» under «Dataflyt»).

Besluttet retning: en Expo-klient (React Native, TypeScript) som snakker direkte med TVmaze (seriedata, bygget) og Supabase (innlogging og brukerdata; klient, øktlagring, innlogging, datalag, «Følg»-knapp og lista i Mine serier bygget). Ingen egen server i MVP-en. Se D-001 til D-020 i `DECISIONS.md`.

## Prosjektoppsett og struktur

Valgene er begrunnet i D-008 (oppsett), D-009 (faner), D-012 (tester) og D-013 (import-alias).

```text
src/app/_layout.tsx           Rotlayout: QueryClientProvider, SessionProvider og Stack med (tabs) og show/[id]
src/app/(tabs)/_layout.tsx    Faner: Oversikt, Søk, Mine serier
src/app/(tabs)/index.tsx      Oversikt: velger visning ut fra useSession; innlogget gir EpisodeOverview
src/app/(tabs)/search.tsx     Søk: søkefelt og ShowSearchResults
src/app/(tabs)/my-shows.tsx   Mine serier: velger visning ut fra useSession (se «Innlogging og utlogging»); innlogget gir AccountBar og FollowedShowsList
src/app/show/[id].tsx         Seriedetaljer: parser id fra URL-en og viser ShowDetails
src/auth/                     SessionProvider (én lytter, i rotlayouten) og useSession (hook): hvem som er innlogget
src/components/               Komponenter og små UI-hjelpere. Tilstander: CenteredMessage,
                              ErrorState, errorMessage, canRetry. Søk: ShowListItem,
                              ShowSearchResults. Seriedetaljer: ShowDetails, ShowEpisodeList,
                              ShowInfo, SeasonHeader, EpisodeRow, TvmazeCredit, formatDate,
                              showStatusLabel, NextAiring, formatAiring. Innlogging: SignInForm, AccountBar. Følg:
                              FollowButton, followButtonTitle, FollowedShowsList, FollowedShowRow.
                              Oversikt: EpisodeOverview, FollowedOverview, OverviewList,
                              OverviewItem, OverviewStatus, overviewSections, formatEpisodes,
                              isPublishedToday, freshNow, useNowOnFocus.
                              Button er den felles knappen. Poster er plakaten i listerader.
src/query/                    TanStack Query: createQueryClient og hooks
                              (useShowSearch, useShow, useShowEpisodes, useFollowedShowIds,
                              useSetFollowed, useFollowedEpisodes, useRefreshFollowedEpisodes)
src/domain/                   Appens egne typer og rene hjelpere: Show, Episode, User, groupBySeason
                              (seasons.ts), parseShowId (showId.ts), applyFollowChange
                              (followedShows.ts) og datologikken (day.ts, airing.ts,
                              overview.ts; se «Datologikk»), nextToWatch og episodeIdsThrough
                              (watched.ts). fixtures.ts og timeZones.cases.ts er testdata,
                              ikke app-kode
jest/timeZoneEnvironment.js   Jest-miljø som setter tidssonen per testfil (se «Datologikk»)
src/tvmaze/                   TVmaze-modulen (se under); index.ts er eneste inngang
src/supabase/                 Supabase-modulen (se under); index.ts er eneste inngang
src/theme.ts                  Farger og avstander
src/theme.test.ts             Smoke-test av testoppsettet (Jest og aliaset @/)
supabase/config.toml          Supabase CLI-konfigurasjon fra `supabase init`
supabase/migrations/          Migrasjoner (D-006); se «Database»
.env.example                  Miljøvariabler uten verdier; `.env` er ikke i repoet
assets/                       Appikoner, referert fra app.json
app.json                      Expo-konfigurasjon (scheme, plugins, typedRoutes)
tsconfig.json                 strict, noUncheckedIndexedAccess, aliaset @/* og jest-typer
package.json                  Scripts og Jest-konfigurasjon (preset jest-expo)
eslint.config.js              Flat config: eslint-config-expo og Prettier
.prettierrc                   Prettier-valg
```

- **Inngangspunkt:** `"main": "expo-router/entry"` i `package.json`. Expo Router leser rutene fra `src/app/`, og hver fil der er en rute.
- **Kode som ikke er ruter** (komponenter, hooks, datalag) ligger utenfor `src/app/`. Nye mapper opprettes først når det finnes kode å legge i dem.
- **Import-alias:** `@/*` peker på `src/*` (D-013). Aliaset er definert to steder som må holdes like: `paths` i `tsconfig.json` (TypeScript og Metro) og `moduleNameMapper` i Jest-konfigurasjonen i `package.json`. Ingen `baseUrl`.
- **Kodekontroller:** `npm run typecheck` (`tsc --noEmit`), `npm run lint` (ESLint med Prettier) og `npm test` (Jest med `jest-expo`, én kjøring uten watch, D-012). Testfiler ligger ved siden av koden de tester, i `src/` men utenfor `src/app/`.

## Navigasjon

- Rot-Stacken har to skjermer: `(tabs)` uten header, og `show/[id]` med header «Serie». Seriedetaljer ligger utenfor fanene og åpnes derfor oppå fanelinjen med tilbakeknapp.
- Fanene er JS tabs (`Tabs` fra `expo-router`) med ikoner fra `expo-symbols`. Tittelen på hver fane er også tittelen i headeren.
- Dynamiske lenker skrives i objektformen, f.eks. `{ pathname: '/show/[id]', params: { id: '1' } }`. Se «Kjent svakhet» under D-008 om typede ruter.
- Et trykk på et søkeresultat åpner `/show/[id]` med serie-ID-en som `id` (som tekst). Seriedetaljer setter headertittelen til seriens navn når serien er lastet (`Stack.Screen` i `ShowDetails`); før det står «Serie».

## Tema

`src/theme.ts` eksporterer `colors` (med `error` for feiltekst under skjemaer) og `spacing` som konstanter. Det finnes ingen provider eller kontekst, og bare light-tema (mørk modus er utenfor MVP).

## Dataflyt (TanStack Query)

Beslutningene står i D-010, D-014, D-016 og D-017.

```text
søkefelt (search.tsx)  ->  ShowSearchResults  ->  useShowSearch  ->  searchShows (@/tvmaze)  ->  TVmaze
   innsendt tekst          loading/empty/error     src/query/          signal sendes videre

show/[id].tsx -> parseShowId -> ShowDetails -> useShow         -> getShow
   id fra URL      (ugyldig:      loading/error  ShowEpisodeList -> useShowEpisodes -> getShowEpisodes
                    «Fant ikke                   loading/empty/error på episodedelen
                     serien.»)
```

- **`createQueryClient()`** (`src/query/queryClient.ts`) gir `staleTime` på 60 minutter (samsvarer med TVmazes cache) og `retry: false`, siden TVmaze-modulen eier retry (D-014). Klienten opprettes én gang i `src/app/_layout.tsx` og gis til `QueryClientProvider`. Testene sjekker at en feilende spørring bare kjøres én gang.
- **Hooks** ligger i `src/query/`. `useShowSearch(query)` har nøkkelen `['shows', 'search', <trimmet tekst>]`, sender Querys `signal` inn i `searchShows`, og henter ikke noe når teksten er tom (`enabled: false`; resultatet blir `pending` med `fetchStatus: 'idle'`).
- **Søk skjer ved innsending.** `search.tsx` har to tilstander: teksten i feltet og den innsendte teksten. Bare den innsendte teksten går til hooken, så det å skrive gir ingen kall.
- **Tilstander i `ShowSearchResults`:** uten data gir `isError` en `ErrorState` (tekst fra `errorMessage(error)` ut fra `TvmazeError.kind`, og «Prøv igjen» som kaller `refetch`), ledig henting (tom søketekst) gir hjelpetekst, og ellers vises en spinner. Med data gir tom liste «Ingen serier funnet», ellers en `FlatList` med `ShowListItem`. `data` sjekkes før `isError`, se «Seriedetaljer» under.
- **Feiltekst.** `errorMessage` (`src/components/errorMessage.ts`) bruker en `switch` uten `default`, så en ny `TvmazeErrorKind` ikke kompilerer før den har en tekst. Den tekniske meldingen i `TvmazeError` vises aldri for brukeren.
- **Seriedetaljer** (D-017). `src/app/show/[id].tsx` leser `id` med `parseShowId` (`src/domain/showId.ts`): bare et positivt heltall skrevet med sifre godtas, ellers vises `CenteredMessage` med «Fant ikke serien.» uten nettverkskall. Gyldig id gir `ShowDetails`, som har `useShow(id)` med loading og `ErrorState`, og setter headertittelen til seriens navn. `ShowEpisodeList` tar over med serien, med `key` på serie-ID så åpne og lukkede sesonger ikke følger med til en annen serie.
  - **`data` sjekkes før `isError`** (i `ShowDetails`, for episodene og i `ShowSearchResults`). Feiler en bakgrunnshenting av cachet data, står spørringen i feiltilstand men beholder de gamle dataene, og dem viser vi i stedet for en helskjerms feil. `queryClient.test.ts` viser at Query oppfører seg slik. Bruk samme rekkefølge på nye skjermer som henter data.
  - **To spørringer.** `useShow` (`['shows', id]`) er liten og vises først. `useShowEpisodes` (`['shows', id, 'episodes']`) kan bli stor (opptil ca. 9 500 episoder og 4,6 MB utpakket for de lengste såpeseriene, målt 2026-10-16), så en treg eller feilende episodeliste tar ikke ned serieinfoen.
  - **Én virtualisert liste.** `ShowEpisodeList` er en `SectionList`: serieinfoen (`ShowInfo`, med kreditering «Data fra TVmaze» som lenke til `Show.tvmazeUrl`) er `ListHeaderComponent`, og hver sesong er en seksjon. Grupperingen skjer i `groupBySeason` (`src/domain/seasons.ts`), og sesongene reverseres så nyeste kommer først. Grupperingen er memoisert på episodene alene, så den ikke gjøres på nytt når en sesong åpnes eller lukkes. En lukket sesong er en seksjon med tom `data`. Hvilke sesonger brukeren har åpnet eller lukket, ligger i `useState` som overstyringer; uten overstyring er bare nyeste sesong åpen.
  - **Tilstander for episodene** vises via `ListEmptyComponent` (lista har ingen seksjoner før episodene er lastet): spinner, `ErrorState` med «Prøv igjen», eller «Ingen episoder registrert ennå». `CenteredMessage` fyller ledig plass og får derfor en minimumshøyde (160) her; den kan vokse hvis en lang melding og stor systemskrift trenger mer plass.
  - **Ingen «Prøv igjen» når det ikke hjelper.** `ErrorState` tar `onRetry` som valgfri, og `canRetry(error)` er `false` for `TvmazeError` med `not-found` og for `SupabaseDataError` med `config` (en klient som ikke kunne lages, blir stående til appen startes på nytt).
  - **Krediteringen** åpner `Show.tvmazeUrl` med `Linking.openURL`. URL-en kommer fra TVmaze og valideres bare som ikke-tom (ellers bygges den fra serie-ID-en), så åpning kan feile; da vises en `Alert`.
  - **Datoer** i episodelisten vises som `DD.MM.ÅÅÅÅ` med `formatDate`, som stokker om delene av `YYYY-MM-DD` uten `Date` og dermed uten tidssone. Mangler datoen, står det «Dato ikke satt».
  - **Neste sending** (`NextAiring`, i `ShowInfo` som `children` under `FollowButton`). Tar episodelisten (`undefined` mens den lastes eller har feilet) og bruker `unpublishedEpisodes` og `findNextAiring` (se «Datologikk»). Den viser ingenting før episodene er lastet, og ingenting når det ikke finnes noen neste sending (serien er avsluttet, eller TVmaze har ingen dato for resten); statusen i infoen over sier om serien er over. Ellers står «Neste sending», teksten fra `formatAiring` og «Sesong N, episode M · navn» (bare «Sesong N, episode M» hvis navnet er tomt, som skjemaet tillater). Beregningen er delt i to: hele episodelisten skannes bare når den endres (`useMemo` med `unpublishedEpisodes`), siden `ShowEpisodeList` rendres på nytt hver gang en sesong åpnes eller lukkes og en lang serie har tusenvis av episoder (målt 2026-10-20: ca. 11 ms per skanning av 9 500 episoder i V8, så det ville vært for mye ved hver rendering). Det som er igjen, er vanligvis noen få, og `findNextAiring` kjøres over dem ved hver rendering med en ny `new Date()`. En episode som er blitt publisert, eller en ny dag, vises dermed riktig neste gang skjermen rendres. Komponenten rendres ikke av seg selv når tiden går, så en skjerm som står helt urørt, kan vise gammel tekst til noe får den til å rendre (et minutt-tikk er ikke bygget; vurderes i F7). Query beholder samme `data`-referanse etter en henting som ikke endret noe (structural sharing), så en ny henting alene retter det ikke.
- **Fulgte serier** (D-020). Brukerens egne data har et eget Query-lag, atskilt fra TVmaze-spørringene:
  - **Nøkkel og henting.** `useFollowedShowIds(userId)` (`src/query/useFollowedShowIds.ts`) har nøkkelen `['followed-shows', userId]`, så neste bruker på enheten aldri ser forrige brukers cachede liste. `userId` navngir bare cache-oppføringen; selve kallet bruker tokenet til den som er innlogget. Hooken skal bare kalles for en innlogget bruker. Spørringen er definert én gang i `followedShowsOptions(userId)` (`queryOptions`), som både hooken og mutasjonen henter nøkkelen fra; nøkkelen bærer datatypen (`number[]`), så en endring av hva datalaget gir, gir en typefeil i mutasjonen i stedet for å gå uoppdaget. Den har `staleTime: 0` i stedet for standardens én time (som følger TVmazes cache): lista er vår, liten, og kan endres fra en annen enhet, så den hentes på nytt hver gang en komponent begynner å bruke den (monteres), mens den gamle lista vises imens. Den hentes ikke på nytt når brukeren går tilbake til en fane som allerede er åpen (fokus er ikke koblet til Query, D-016), men et besøk i seriedetaljer henter den, siden «Følg»-knappen monteres.
  - **Å følge og slutte å følge** er én mutasjon, `useSetFollowed(userId)` (`mutate({ showId, followed })`). Logikken ligger i `setFollowedOptions(queryClient, userId)` uten React, så den testes med `MutationObserver`. Cachen endres først etter at databasen har bekreftet (ikke optimistisk), med den rene funksjonen `applyFollowChange` (`src/domain/followedShows.ts`). Før det kalles `cancelQueries`: en henting av lista som startet før endringen, ville ellers lagt den gamle lista tilbake når svaret kom (en test feiler uten kallet). Er lista ikke cachet, hentes den på nytt (`invalidateQueries`) i stedet for å lages av én endring; mutasjonen venter ikke på den hentingen (endringen er allerede bekreftet, og knappen skal ikke vente på en hel liste).
  - **`FollowButton`** (i `ShowInfo` som `children`, under plakaten og faktaene) velger ut fra `useSession`: `loading` gir deaktivert «Henter …»; `error` gir feiltekst; utlogget gir «Logg inn for å følge», som kaller `router.navigate('/my-shows')` (går tilbake til fanene som allerede ligger på stakken, i stedet for å legge en ny rad faner oppå seriedetaljer); innlogget gir `SignedInFollowButton`, som er delt ut slik at hookene bare kjører for en innlogget bruker. Der gir lista som lastes en deaktivert knapp, en feil uten data feiltekst med «Prøv igjen» (utenom `config`), og ellers «Følg» eller «Slutt å følge» (`followButtonTitle`), deaktivert mens kallet pågår. Feil fra mutasjonen vises under knappen. `data` sjekkes før `isError`, som ellers.
  - **Lista i Mine serier** (`FollowedShowsList`, tatt i bruk i `my-shows.tsx` for en innlogget bruker; skjermen sender `onSelect` som åpner `/show/[id]`). Tilstandene følger de andre skjermene: lasting (spinner), feil uten data (`ErrorState` med «Prøv igjen», utenom `config`), tom liste («Du følger ingen serier ennå …») og en `FlatList` med IDene, sist fulgte først. `data` sjekkes før `isError`. Lista har bare ID-er (D-020), så hver rad (`FollowedShowRow`) henter sin egen serie med `useShow`, som er samme spørring som seriedetaljer bruker: en serie som åpnes fra lista, er allerede lastet. En rad har egne tilstander (plassholder med «Henter serie …», feiltekst med «Prøv igjen», eller `ShowListItem`), i samme størrelse så lista ikke hopper. Sorteringen er den databasen gir; sortering på tittel krever at alle seriene er lastet.
  - **Begrensning av TVmaze-kall.** Hver rad gjør ett kall (oversikten gjør to per serie og deler køen og cachen med lista, se «Episoder for oversikten»), og rate-begrenseren i TVmaze-modulen (se «TVmaze-modulen», D-021) slipper høyst 15 per 10 sekunder gjennom, så en rad kan vente noen sekunder på tur og viser «Henter serie …» imens. `FlatList` har fortsatt `initialNumToRender={8}` og `windowSize={2}`: en rad finnes bare mens den er nær skjermen, så køen holdes kort, og en rad som forlater vinduet avmonteres: kallet tas ut av køen, eller avbrytes hvis det allerede pågår (Query avbryter via `signal`; TVmaze har da telt det). En serie som kom, blir i cachen i fem minutter (Querys `gcTime`) og hentes så på nytt. `gcTime` er ikke økt, siden episodelistene i samme cache kan være flere megabyte. Prisen på det lille vinduet er at rader kan stå tomme et øyeblikk ved rask rulling. Begrenseren gjelder bare denne appinstansen, så 429 er fortsatt mulig hvis andre enheter på samme IP bruker TVmaze samtidig; raden viser da «Prøv igjen».
  - **Testing.** Bare ren logikk er testet: `applyFollowChange`, mutasjonen (følge, slutte å følge, feil, annen brukers liste, ingen cachet liste, løpet mot en eldre henting), nøkkelen, `canRetry`, `errorMessage` og `followButtonTitle`. `FollowButton`, `FollowedShowsList` og `FollowedShowRow` har ingen automatisk test (ingen renderer, se `PROJECT_STATE.md`).
- **Episoder for oversikten** (D-021). `useFollowedEpisodes(showIds)` (`src/query/useFollowedEpisodes.ts`) henter serie og episoder for hver fulgt serie og gir `{ shows, errors, total }`. `shows` er `ShowEpisodes[]` til `buildOverview`: bare serier der begge deler er kommet, i rekkefølgen til ID-ene. `errors` har én feil per serie som har feilet uten noe å vise. `total` er antallet fulgte serier; det som er igjen når de to andre er trukket fra, laster fortsatt, så skjermen kan vise fremdrift og delvise feil uten å vente på alle. Hooken tar ID-ene som parameter og leser ikke lista selv: skjermen henter lista (`useFollowedShowIds`) først og kaller hooken når den har ID-ene, som `FollowedShowsList`. Oppdatering og «prøv igjen» ligger i `useRefreshFollowedEpisodes` (se «Oversikt-skjermen»).
  - **Delt cache.** Hooken er en `useQueries` med to spørringer per serie, `showOptions(id)` og `showEpisodesOptions(id)`. De er trukket ut av `useShow` og `useShowEpisodes` (som `followedShowsOptions`), så oversikten, seriedetaljer og Mine serier bruker samme cache-oppføringer: en serie som allerede er lastet, hentes ikke på nytt. Det er to kall per serie, ikke ett (se D-021).
  - **Rekkefølgen er en del av kontrakten.** `followedEpisodesQueries` legger spørringene parvis (serie 1, episoder 1, serie 2, …) og ikke først alle seriene, siden begrenserens kø er første inn først ut: da blir de første radene ferdige tidlig. `combineFollowedEpisodes` (en ren funksjon, brukt som `combine`) setter parene sammen igjen etter plass og er avhengig av den rekkefølgen; begge ligger i samme fil. Resultatene av de to spørringene har en felles type (`Show | Episode[]`), så hver plass snevres inn etter form (bare episodene er en liste), uten `as`. Rekkefølgen kan ikke sjekkes av kompilatoren, så et resultat med feil form, eller et odde antall resultater, **kaster** (en programmeringsfeil, som `RangeError` i datologikken): ellers ville hver serie stått som «laster» for alltid uten noen forklaring. Før noe data har kommet, sier resultatene ingenting om rekkefølgen, så feilen vises først da. Funksjonen er den samme mellom rendringer, så Query bare kjører den når et resultat endres.
  - **Samme regel som ellers:** `data` før `error`. En mislykket bakgrunnshenting av en serie som har data, gjør den ikke til en feil, og en serie som mangler den ene delen uten feil, laster fortsatt. En serie har høyst én feil, og er begge deler feilet, er det seriens egen: en serie som ikke finnes, kan ikke vises uansett hva episodene gjør.
  - **Forutsetning: ingen `paused` spørringer.** En serie uten data og uten feil telles som «laster». Det stemmer så lenge en spørring uten nett feiler med `TvmazeError('network')`. Query setter den i stedet til `paused` (ingen feil, bare ventende) hvis `onlineManager` vet at enheten er frakoblet, og det gjør den bare med en lytter (NetInfo); den innebygde lytteren bruker `window.addEventListener`, som ikke finnes i React Native. Vi har ingen (D-016), så uten nett viser oversikten feil, ikke evig lasting. Kobles `onlineManager` til senere (F7), må `QueryOutcome` få `fetchStatus` og hooken en egen telling for ventende serier.
  - **Testing.** Funksjonen er testet uten React med enkle `{ data, error }`-objekter (også kastene), og sammen med spørringene mot en ekte `QueryClient` og mocket TVmaze: paring, en serie som feiler uten å ta de andre, delt cache, at `signal` sendes videre, hentinger som ikke er ferdige, og en bakgrunnshenting som feiler på en serie med data (der testen sjekker at Query selv gir `status: 'error'` med dataene i behold). Selve `useQueries`-kallet har ingen test (ingen renderer, se `PROJECT_STATE.md`).
- **Oversikt-skjermen** (D-021 og D-022, F5 steg 5). `index.tsx` velger visning ut fra `useSession`, som Mine serier: `loading`, `error` (uten «Prøv igjen»), utlogget (en tekst og «Gå til Mine serier», `router.navigate`) og innlogget, som gir `EpisodeOverview`. Lasting og feil for sesjonen er altså skrevet to ganger (her og i `my-shows.tsx`), siden det er noen få linjer og Mine serier ikke ble endret.
  - **To komponenter for to spørringer.** `EpisodeOverview` henter lista over fulgte serier (`useFollowedShowIds`) med lasting, feil (med «Prøv igjen» utenom `config`) og tom liste, som `FollowedShowsList`. Har den ID-ene, gir den dem til `FollowedOverview`, som kaller `useFollowedEpisodes`. Delingen finnes fordi hooken trenger ID-ene, og en hook kan ikke kalles etter en tidlig `return`. `data` sjekkes før `isError`, som ellers.
  - **`FollowedOverview` venter ikke på alle serier.** `loading` er `total` minus `shows` og `errors`. `OverviewStatus` viser fremdrift («Henter serier … X av Y» mens noe laster; X er serier som har kommet, ikke de som har feilet, så tallet stemmer med feillinjen) og «Kunne ikke hente N av M serier.» med én feiltekst for alle (de er vanligvis like). Den er `null` når alt er lastet uten feil. `OverviewList` er alltid en `SectionList`, også uten rader: tilstandene uten noe å liste ligger i `ListEmptyComponent`, så lista kan trekkes ned for å oppdatere i alle tilstander (`contentContainerStyle` med `flexGrow: 1` lar en sentrert melding fylle det som er igjen). Statusen er listehodet, så feil som allerede har skjedd er synlige mens resten laster, og «Ingen episoder de siste eller neste 7 dagene …» kommer når ingenting laster lenger. Har alle serier feilet og ingenting laster, er `ErrorState` (teksten til den første feilen, med «Prøv igjen») tilstanden i lista og statusen utelatt, siden den ville sagt det samme igjen.
  - **Oppdatering og «Prøv igjen»** (D-022). `useRefreshFollowedEpisodes(showIds)` gir `refresh`, `retry`, `refreshing` og `refreshError`. Begge funksjonene går gjennom `refetchFollowed`, som gjør ett `refetchQueries` med en `predicate` over spørringene til de fulgte seriene (kjent på `queryHash`) og en betingelse for hva som skal hentes:
  - `refresh` (dra ned) henter det som er foreldet (`query.isStale()`): det som har feilet (en spørring uten data er alltid foreldet) og det som er eldre enn `staleTime`. Det som er ferskt, hentes ikke (TVmaze ville gitt samme svar, og det ville kostet to kall per serie gjennom begrenseren).
  - `retry` («Prøv igjen») henter bare det som står i feil (`status === 'error'`, med eller uten data). Den skal ikke sette alle gamle serier i køen foran de få brukeren venter på; ved 30 serier er det opptil 60 kall og ca. 40 sekunder.
  - En henting som allerede pågår, avbrytes ikke (`cancelRefetch: false`; ellers ville samme forespørsel gått på nytt og havnet sist i køen). Løftet avvises aldri.
  - **Feil på serier som har data blir ikke skjult.** `useFollowedEpisodes` legger data foran feil, så en serie med gamle data som feiler ved oppdatering, er ikke en feil der og oversikten ser uendret ut. Funksjonene returnerer derfor feilene (`Error[]`) fra spørringene de selv ba om og som endte i feil mens de har data, og hooken viser den første som `refreshError`: «Kunne ikke oppdatere. (feilteksten) Oversikten viser det som ble hentet sist.» i `OverviewStatus`, med «Prøv igjen». Feil på serier uten data returneres ikke; de er allerede i `errors`, og ville stått to ganger. Feilen nullstilles når en ny henting starter.
  - **Teller, ikke flagg.** `refreshing` er sant så lenge minst én henting kjører (en teller med funksjonsoppdateringer), så den første som blir ferdig ikke slår av indikatoren mens en annen henter.
  - Brukes av dra-for-å-oppdatere (`refreshing` og `onRefresh` på `SectionList`) og av «Prøv igjen» i `OverviewStatus` og i `ErrorState` når alle har feilet. «Prøv igjen» vises bare hvis minst én feil kan hjelpe (`canRetry`; serier som ikke finnes, kan ikke hentes på nytt). Lista over fulgte serier hentes ikke av dette. Når en feilet spørring uten data hentes på nytt, nullstiller Query feilen og setter den til ventende, så serien telles som «laster» igjen og statusen viser fremdrift.
  - **Beregning og klokke.** `buildOverview(shows, now)` og `overviewSections` kjøres i en `useMemo` på `shows` og `now`. `shows` holder Query lik mellom rendringer når ingenting har endret seg (`combine`-resultatet deles strukturelt). `now` kommer fra `useNowOnFocus` (`src/components/`): den ligger i state, leses på nytt når skjermen får fokus (`useFocusEffect` fra `expo-router`) hvis forrige lesing er et minutt gammel eller mer eller er på en annen dag (`freshNow`, ren funksjon med test), og byttes ut ved første rendering etter at dagen har skiftet (`localDay(now) !== localDay(new Date())`; å sette state under rendering er Reacts måte å justere state til noe som har endret seg). Samme `now` går til alle radene (`formatAiring`, `isPublishedToday`), så en rad aldri sier «I dag» i en annen seksjon enn den ble sortert til. Fokus er navigasjonens, ikke appens: å komme tilbake fra en annen app gir ikke fokus, og ingenting rendrer av seg selv ved midnatt, så en skjerm som står helt urørt, viser gammel dag til noe får den til å rendre (D-022; `AppState` og minutt-tikk vurderes i F7). Fokus kommer også med første rendering, noen millisekunder etter at `now` ble lest, og `freshNow` gir da samme `Date` tilbake, så React hopper over renderingen; det samme gjelder en rask tilbakegang fra seriedetaljer. Ellers bygges oversikten på nytt over alle episodene, ikke målt. Beregningen kjøres også hver gang en serie kommer, så den gjøres opptil `total` ganger under første lasting; ikke målt. Brukeren droppet målingene av første lasting med mange serier 2026-10-21 (D-021 godtok uten måling), så tid, minne og om skjermen hakker mens store lister tolkes, er ukjent. Brukeren prøvde oversikten på Android og rapporterte at den var fin.
  - **Seksjoner og rader.** `overviewSections` gir *I dag*, *Neste 7 dager* og *Nylig publisert* i den rekkefølgen og utelater en seksjon uten rader. `OverviewItem` viser plakat (`Poster`, den felles plakaten i listerader som også `ShowListItem` og plassholderen i `FollowedShowRow` bruker; `ShowInfo` har en større og egen), serienavn, `formatAiring(row.airing, now)` og episodeteksten, og et trykk åpner seriedetaljer. Episodeteksten kommer fra `formatEpisodes.ts`: `formatEpisode` («Sesong 2, episode 5 · Navn», trukket ut av `NextAiring`, som bruker den) for én episode, og `formatEpisodeGroup` for flere på samme dag («8 episoder · Sesong 2», uten sesongen hvis de ligger i flere). En rad i *I dag* får « · publisert» etter dag og klokkeslett når episoden er ute (`isPublishedToday(row, now)`: raden er på dagen i dag og *alle* episodene i den er ute, så en dobbeltepisode med 18:00 og 22:00 ikke er «publisert» klokka 19:00; raden påstår aldri mer enn det som er sant. En episode uten dato regnes som ikke ute). De to andre seksjonene har ingen markering, siden alt før i dag er publisert og alt etter ikke er det. Ordlyden og utseendet (lite dempet tekst etter klokkeslettet) er mine valg.
  - **Testing.** `formatEpisodes`, `overviewSections`, `isPublishedToday` og `freshNow` er testet. `refreshFollowedEpisodes` og `retryFollowedEpisodes` er testet mot en ekte `QueryClient` med observatører, falsk klokke og mocket TVmaze: feilet hentes igjen, ferskt ikke, over en time gammelt hentes av `refresh` men ikke av `retry`, bare de oppgitte seriene, en pågående henting avbrytes ikke, feil på serier med data returneres og feil på serier uten data gjør det ikke, og ingenting kaster. Seks av dem er sjekket ved å legge inn feilen midlertidig (uten foreldet-betingelsen, `cancelRefetch: true`, `retry` som henter alt foreldet, uten datasjekken på de skjulte feilene, `some` i stedet for `every` i `isPublishedToday`, og uten dagssjekken i `freshNow`). `useRefreshFollowedEpisodes` (tellerne og feilen rundt løftene), `useNowOnFocus` og komponentene har ingen automatiske tester (ingen renderer, se `PROJECT_STATE.md`).
- **Bilder** (D-018). `ShowListItem` og `ShowInfo` bruker React Natives `Image` med fast størrelse. Uten bilde vises en grå boks.
- **Ikke satt opp:** `focusManager` og `onlineManager` (se D-016 og D-022: oversikten bruker navigasjonens fokus selv, ikke Querys). `gcTime` er Querys standard (5 minutter).

## Datologikk

Ren logikk for episodeoversikten i `src/domain/` (D-021, reglene i «Episodeoversikten» i `PRODUCT.md`). Den bruker bare domenetypene (`Episode`, `Show`), ingen React og ingenting fra TVmaze. `unpublishedEpisodes` og `findNextAiring` brukes av *Neste sending* i seriedetaljer (via `NextAiring` og `formatAiring`, se «Seriedetaljer»), og `buildOverview` av Oversikt-skjermen (se «Oversikt-skjermen»). «Nå» sendes alltid inn som en `Date`, så ingenting leser klokka selv.

- **Dager** (`day.ts`) er strenger på formen `YYYY-MM-DD`, uten tidssone. `localDay(instant)` gir dagen på enhetens klokke (lokale gettere), så det samme tidspunktet er ulike dager for ulike brukere. `dayOfWeek(day)` gir ukedagen (0 er søndag, som `Date.getDay`) via `Date.UTC`, så den ikke avhenger av sonen. `addDays(day, n)` regner med `Date.UTC`, så sommertid aldri flytter en dag; den kaster `RangeError` for en dag som ikke finnes (så data utenfra sjekkes først med `isValidDay`, som også avviser `2026-02-30` og år før 100), for et `days` som ikke er et helt tall, og for et resultat utenfor årene 0100–9999 (det ville ikke vært en `YYYY-MM-DD`-dag). `localDay` kaster for en ugyldig `Date`, i stedet for å gi `NaN-NaN-NaN`, som alle sammenligninger ville tatt feil av uten at noe feilet. Det samme gjelder «nå» i `isPublished`, `findNextAiring` og `buildOverview`; det er en programmeringsfeil, aldri data fra TVmaze.
- **Når en episode publiseres** (`airing.ts`). `airingOf(episode)` gir `{ kind: 'time', at }` når TVmaze har klokkeslett (`airtime` satt og `airstamp` på formen `…T…` med `Z` eller `±HH:mm` på slutten, slik TVmaze oppgir den; en `airstamp` uten offset leses som lokal tid eller UTC-midnatt avhengig av form og JS-motor, så den stoles ikke på), ellers `{ kind: 'day', day }` fra `airdate` hvis den er en ekte dag, ellers `null`. Uten klokkeslett er `airstamp` bare plassholderen 12:00 UTC og brukes aldri, heller ikke når den bærer en dato (den ville havnet på dagen etter øst for UTC+12). En episode med bare `airstamp`-plassholder og uten `airdate` har ingen dato og er ikke med. `isPublished` sammenligner tidspunktet med nå, eller dagen med dagen på klokka nå (en episode uten klokkeslett er publisert fra starten av dagen). `compareAirings` sorterer på dag, så de uten klokkeslett før de med, så på tidspunkt. `findNextAiring` gir første episode som ikke er publisert (uavhengig av listerekkefølgen; ved likt tidspunkt vinner den første i lista), eller `null`. `unpublishedEpisodes(episodes, now)` beholder bare episodene med dato som ikke er publisert ennå, i gitt rekkefølge. Siden tiden bare publiserer flere, gir `findNextAiring` over resultatet samme svar som over hele lista for enhver senere «nå» (testet mot et utvalg av senere tidspunkt), så en skjerm kan skanne en lang liste én gang og spørre på nytt senere over det som er igjen. Det forutsetter at klokka ikke stilles tilbake.
- **Oversikten** (`overview.ts`). `buildOverview(shows, now)` tar `{ show, episodes }` per fulgt serie og gir `{ today, upcoming, recent }`: i dag, de syv dagene etter i dag, og de syv dagene før. Hver rad er én serie og én dag (`OverviewRow`: `show`, `day`, `episodes` i gitt rekkefølge, og `airing` for den tidligste). Episoder uten dato og alt utenfor vinduet utelates. `today` og `upcoming` har tidligste først, `recent` siste først; likt tidspunkt sorteres på laveste serie-ID i alle tre (i `recent` er det bare tidsrekkefølgen som er snudd), så rekkefølgen ikke avhenger av om sorteringen er stabil.
- **Sette episoder** (`watched.ts`, D-023, reglene i «Sette episoder» i `PRODUCT.md`). Samme regel for «publisert» som i oversikten: `airingOf` gir en dato og `isPublished` er sann, så en episode uten brukbar dato er aldri publisert. `nextToWatch(episodes, watchedIds, now)` gir *Neste å se*: første episode i *listens* rekkefølge som er publisert og ikke i `watchedIds` (en `ReadonlySet<number>`), eller `null`. Rekkefølgen er listens (TVmaze lister i sendingsrekkefølge), ikke sortert på tidspunkt, så en episode uten dato midt i lista bare hoppes over. Sett-ID-er som ikke finnes i lista, ignoreres. `episodeIdsThrough(episodes, episodeId, now)` gir ID-ene «marker til og med denne» setter inn: publiserte episoder fra starten av lista til og med den valgte, også de som allerede er sette (innsettingen ignorerer duplikater). Er den valgte episoden ikke i lista eller ikke publisert, blir svaret en tom liste. Begge kaster `RangeError` for en ugyldig `Date` som «nå», også med en tom liste, og ingen av dem leser klokka selv. De er ikke koblet til noe ennå.
- **Testing.** `day.test.ts`, `airing.test.ts`, `overview.test.ts` og `watched.test.ts` bygger tidspunkt på enhetens klokke (`localTime` i `fixtures.ts`), så de gir samme svar i alle tidssoner. Sonefølsomme tilfeller ligger i `timeZones.cases.ts`, som `timeZones.oslo.test.ts`, `timeZones.losAngeles.test.ts` og `timeZones.auckland.test.ts` kjører hver i sin sone: Oslo (der brukeren er, sommertiden slutter 2026-10-25), Los Angeles (vest for UTC: `YYYY-MM-DD` lest som UTC-midnatt havner på dagen før) og Auckland (UTC+12 og østover: plassholderen 12:00 UTC havner på dagen etter, klokka 01:00 under sommertid, UTC+13, som i oktober). Hver sone tester også sin egen sommertidsdag (25 eller 23 timer lang).
- **Tekst for en sending** (`formatAiring(airing, now)` i `src/components/`, ikke i `src/domain/`, siden den lager norsk visningstekst). Dagen regnes som i resten av datologikken (`airingDay` og `localDay`): «I dag», «I morgen» (`addDays`), ellers faste norske ukedagsnavn og `formatDate`, f.eks. «Fredag 23.10.2026». En sending med klokkeslett får « kl. HH:mm» på enhetens klokke (lokale gettere, ikke UTC-gettere); en med bare dag får ingen klokkeslett. Det betyr at klokkeslettet er det brukeren ser på sin egen klokke, ikke nettverkets lokale tid. `formatAiring.test.ts` kjører i én sone, Oslo (`@jest-environment-options`, som sonetestene i `src/domain/`). De fleste tilfellene bygger tidspunkt med `localTime` og ville gitt samme svar i alle soner, og sommertidsskiftet 2026-10-25 er ekte i Oslo. Den siste `describe` bruker faste UTC-tidspunkt, og det er den som fanger lesing av UTC i stedet for klokka: klokkeslettet (en amerikansk kveldsepisode er 03:00 i Oslo, ikke 01:00), dagen til sendingen, og «i dag» rett etter midnatt på klokka (verifisert 2026-10-20 ved å legge inn begge feilene midlertidig). Sonetilfellene ligger ikke i `timeZones.cases.ts`, så en endring i ordlyden brekker ikke domenetestene, og `src/domain/` importerer ingenting fra `src/components/`. Én sone er nok her fordi `airingDay` og `localDay` allerede er testet i alle tre.
- **Tidssonen i Jest.** `process.env.TZ` i en testfil gjør ingenting, siden Jest gir testen en kopi av `process`. `jest/timeZoneEnvironment.js` er miljøet `jest-expo`-presettet selv bruker (stien hentes fra `require('jest-expo/jest-preset').testEnvironment`), utvidet med at det setter `TZ` i den ekte prosessen. En testfil der skiller seg dermed fra de andre bare på tidssone. Det er ikke et vanlig `jest-environment-node`, av to grunner som begge ble funnet i code review. Et `require` fra roten gir Jest 29-kopien som ligger øverst i `node_modules` (`@react-native/jest-preset` låser den), mens Jest og `jest-expo` kjører Jest 30. Og Jest 30-kopien alene feiler ved teardown («You are trying to `require` a file outside of the scope of the test code»), fordi Expo installerer globaler som lazy getters som Jest leser etter testen; `jest-expo` sitt miljø har en lapp for nettopp det. Miljøet er ingen egen avhengighet i `package.json`, men følger `jest-expo`. Sonen velges øverst i testfilen med `@jest-environment-options {"timeZone": "…"}`, og miljøet avviser et navn det ikke kjenner (ellers faller V8 stille tilbake til UTC). Etter hver fil settes sonen tilbake *ved navn*: på Windows gjenoppretter ikke `delete process.env.TZ` maskinens sone, så uten dette ville sonen lekket inn i neste testfil i samme worker. Testene kjører i Node (V8), ikke i Hermes.

## TVmaze-modulen

All TVmaze-kode ligger i `src/tvmaze/` (D-004, D-015). Resten av appen importerer bare fra `@/tvmaze` (`index.ts`) og får appens egne typer fra `@/domain`, aldri rå TVmaze-svar.

```text
src/tvmaze/index.ts        Offentlig API: searchShows, getShow, getShowEpisodes, TvmazeError
src/tvmaze/client.ts       fetch med timeout, retry, 429, avbrytelse og rate-begrenser
src/tvmaze/rateLimiter.ts  createRateLimiter: høyst 15 kall per 10 s (D-021)
src/tvmaze/schemas.ts      Zod-skjema for rå svar, og parseList for lister
src/tvmaze/mappers.ts      Rå data til domenetyper
src/tvmaze/errors.ts       TvmazeError og TvmazeErrorKind
src/tvmaze/fixtures.ts     Oppdiktede svar i TVmazes form, brukt bare av tester
src/tvmaze/*.test.ts       Tester ved siden av koden de tester
```

**Offentlig API.** Alle funksjonene tar valgfri `{ signal }` (en `AbortSignal`), så kall kan avbrytes, f.eks. av TanStack Query.

| Funksjon | Kaller | Returnerer |
|---|---|---|
| `searchShows(query)` | `/search/shows?q=` | `Show[]`, mest relevant først. Tom eller blank `query` gir `[]` uten kall. Ingen treff gir `[]`. |
| `getShow(id)` | `/shows/:id` | `Show` |
| `getShowEpisodes(showId)` | `/shows/:id/episodes` | `Episode[]` i sendingsrekkefølge. Spesialepisoder hentes ikke (TVmaze utelater dem som standard). |

Sesonger har ikke eget kall; UI grupperer episodene på `season`. *Neste sending* utledes fra episodelisten, ikke fra `nextepisode`-embed (D-021).

**Feil.** Alle feil kastes som `TvmazeError` med `kind` (og `status` når det finnes en HTTP-respons). UI velger tekst ut fra `kind`.

| `kind` | Betyr | Prøves på nytt |
|---|---|---|
| `not-found` | HTTP 404 | Nei |
| `rate-limited` | HTTP 429 | Ja (se under) |
| `timeout` | Ingen svar innen tidsfristen | Ja |
| `network` | `fetch` feilet (ingen forbindelse e.l.) | Ja |
| `server` | HTTP 5xx, eller en annen uventet statuskode (f.eks. 400) | Bare 5xx |
| `invalid-response` | Svaret er ikke JSON, ikke en liste der det skulle vært en, eller mangler påkrevde felter | Nei |
| `aborted` | Kalleren avbrøt via `signal` | Aldri |

**Retry (D-014).** Konstantene står øverst i `client.ts` og dekkes av tester som sjekker ventetidene på millisekundet:

- 3 forsøk totalt, 8 s timeout per forsøk. Timeouten gjelder også lesing av svaret. Verste tilfelle er ca. 27 s.
- Ventetid før forsøk 2 og 3: 1 s og 2 s. Ved 429: `Retry-After` (sekunder) hvis headeren finnes, ellers 2 s og 4 s. Er `Retry-After` over 10 s, gis det opp med en gang. En `Retry-After` som ikke er et heltall (f.eks. en HTTP-dato) behandles som om den manglet. TVmazes dokumentasjon nevner ikke headeren; fallbacken er den viktige banen.
- Avbrytelse stopper både pågående kall og ventetid. Modulen bruker bare `AbortController` og `addEventListener`, siden `AbortSignal.timeout`, `AbortSignal.any` og `signal.reason` ikke er garantert i React Native.

**Rate-begrenser (D-021).** `rateLimiter.ts` (`createRateLimiter({ maxCalls, windowMs })` gir `acquire(signal?)`) lar høyst 15 forsøk starte per 10 sekunder; konstantene står øverst i `client.ts`. TVmaze lover minst 20 per 10 s per IP (D-003), og de siste 5 er margin til andre enheter på samme IP.

- Alle forsøk går gjennom den, også retries. `getJson` henter plassen rett før `attemptRequest`, så 8 s-timeouten bare måler TVmaze og aldri tid i køen.
- En plass er ledig igjen 10 s etter at den ble gitt (glidende vindu, ikke faste intervaller). De som venter, slippes frem i den rekkefølgen de kom; en timer vekker køen når den eldste plassen utløper.
- Et kall som avbrytes i køen, forlater den uten å bruke en plass og avvises med `aborted`. `getJson` sjekker `signal` én gang til etter at plassen er gitt: `attemptRequest` hører bare en avbrytelse som kommer etter at den har startet, og mellom «plassen er gitt» og «forsøket starter» går det en mikrotask.
- Tilstanden ligger i minnet, per appinstans. Står en gitt plass i fremtiden (klokka er stilt tilbake), regnes den som utløpt, så vi ikke venter like lenge som klokka flyttet seg.
- Ingen prioritet: et søk rett etter oppstart kan vente bak kall for andre skjermer. Bygges bare hvis det merkes (D-021).

**Validering og normalisering.**

- Zod-skjemaene beskriver bare feltene vi bruker. Påkrevd er det en post ikke kan fungere uten (`id` og `name` på serier, pluss `season` og `number` på episoder); resten kan mangle eller være `null`. Ukjente felter fjernes.
- Lister: er svaret ikke en liste, kastes `invalid-response`. Ugyldige elementer hoppes over, og `console.warn` melder hvor mange. En enkelt `getShow` med ugyldige data gir `invalid-response`.
- Tomme strenger blir `null` (observert: `airtime`, `airdate`, `summary`). `airstamp` beholdes selv når `airtime` er `null`; TVmaze fyller da inn 12:00 UTC som plassholder, og F5 må ikke tolke det som et ekte klokkeslett. Dato- og tidsfelt er strenger; modulen tolker dem ikke.
- `summary` konverteres fra HTML til ren tekst: avsnitt og `<br>` blir linjeskift, andre tagger fjernes, og `&amp;`, `&lt;`, `&gt;`, `&quot;`, `&apos;`, `&nbsp;` og numeriske entiteter dekodes.
- `status` mappes til `ShowStatus`; en ukjent verdi gir `'unknown'`, ikke feil. `originalPlatform` er `network` hvis den finnes, ellers `webChannel`.
- Bilde-URL-er oppgraderes fra `http://` til `https://` (Android blokkerer klartekst-HTTP som standard). Ingen av de ca. 630 observerte bildene var `http`.

**Testing.** `jest-expo` erstatter `fetch` med React Natives polyfill, som ikke gir ekte nettverk i Jest. Testene mocker derfor `fetch` (`jest.spyOn(globalThis, 'fetch')`) med `Response`-objekter og bruker fake timers for retry og timeout. `rateLimiter.test.ts` tester begrenseren med falsk klokke; `client.test.ts` og `index.test.ts` erstatter den med en mock (en som slipper alt gjennom, og i `client.test.ts` en som testen styrer), så kallene i de filene ikke venter på en ekte kø. Mot det ekte API-et ble modulen verifisert 2026-10-16 (12 serier med episodelister, 2 søk og en 404) ved å kompilere den med `tsc` og kjøre den under Node; det er ikke en del av repoet.

**Avhengigheter.** `zod` 4.6.7 (D-011). Android-bundelen (Hermes) vokste fra 2,6 til 3,3 MB da modulen ble importert fra en rute, i hovedsak på grunn av Zod (målt 2026-10-16). `@tanstack/react-query` 5.104.3 (D-010) tok den til 3,4 MB sammen med søkeskjermen (målt 2026-10-16).

## Supabase-modulen

All Supabase-kode ligger i `src/supabase/` (D-019). Resten av appen importerer bare fra `@/supabase` (`index.ts`). Foreløpig er det bare innloggingen som bruker den (se «Innlogging og utlogging»).

```text
src/supabase/index.ts            Offentlig API: getSupabase, onUserChange, signIn, signOut, listFollowedShowIds, followShow, unfollowShow, listWatchedEpisodeIds, markEpisodesWatched, markEpisodeUnwatched, SupabaseAuthError, SupabaseDataError
src/supabase/auth.ts             onUserChange, signIn og signOut, med oversetting av Supabase-feil
src/supabase/followedShows.ts    listFollowedShowIds, followShow og unfollowShow (se under)
src/supabase/watchedEpisodes.ts  listWatchedEpisodeIds, markEpisodesWatched og markEpisodeUnwatched (se under)
src/supabase/dataRequest.ts      execute og dataError: kjører ett kall og oversetter feil til SupabaseDataError, delt av de to datalagfilene
src/supabase/errors.ts           SupabaseAuthError og SupabaseDataError, med hver sin kind-type
src/supabase/client.ts           getSupabase: createClient<Database> med øktlagring og AppState-kobling
src/supabase/config.ts           readSupabaseConfig: validerer URL og nøkkel
src/supabase/database.types.ts   Generert av `supabase gen types` (D-020); redigeres aldri for hånd
src/supabase/secureStorage.ts    secureSessionStorage: økten i SecureStore, delt i biter
src/supabase/*.test.ts           Tester ved siden av koden de tester
```

**Fulgte serier (`followedShows.ts`, D-020).** Tre funksjoner, alle mot `followed_shows`. De tar og gir bare TVmaze-ID-er (`number`), aldri rader eller Supabase-typer, og avviser med `SupabaseDataError`.

- `listFollowedShowIds()` gir ID-ene, sist fulgte først (`created_at` synkende). Utlogget gir databasen feil (`not-signed-in`), ikke en tom liste. Supabase gir maks 1000 rader; en så lang liste er ikke forventet, og det er ikke bygget noe for den.
- `followShow(id)` sender bare ID-en; `user_id` fylles inn av databasen. Å følge en serie som allerede er fulgt (unik-brudd, `23505`) regnes som vellykket, siden brukeren ender i ønsket tilstand. Andre brudd, som fremmednøkkel, er feil.
- `unfollowShow(id)` sletter på ID. RLS begrenser det til brukerens egne rader, så å slette noe som ikke finnes (eller en annen brukers rad) treffer 0 rader og er ikke en feil.
- **Feil.** `kind` er `config` (klienten kunne ikke lages; årsaken logges), `not-signed-in` (42501 eller 401: ingen gyldig økt), `rate-limited` (429), `unavailable` (status 0, altså ingen forbindelse eller tidsavbrudd, eller 5xx) og `unknown`. `postgrest-js` returnerer feil i stedet for å kaste dem, og nettfeil kommer som status 0. Alt `supabase-js` likevel kaster, f.eks. at SecureStore feiler under lesing av økten, blir `unknown`. Meldingen er databasens eller nettets egen tekst; skjermene skal velge tekst ut fra `kind`.
- **Testing.** `followedShows.test.ts` erstatter `getSupabase` med en kjede av mockfunksjoner og sjekker hva vi ber om (eksakt rad ved innsetting, sortering) og hvordan svarene blir til `kind`. Ekte RLS-oppførsel gjennom API-et er ikke testet i Jest; se «Database».

**Sette episoder (`watchedEpisodes.ts`, D-023).** Tre funksjoner, alle mot `watched_episodes`. Som for fulgte serier tar og gir de bare TVmaze-ID-er, og avviser med `SupabaseDataError`. `kind` og oversettingen av feil er de samme (se over): `followedShows.ts` og denne filen deler `execute` og `dataError` i `dataRequest.ts`.

- `listWatchedEpisodeIds(showId)` gir IDene til episodene i én serie som brukeren har markert, stigende. Listen er **per serie**, ikke for hele brukeren: i F6 er seriedetaljer eneste sted som trenger den. Den leses i sider på 1000 (Supabases grense per svar). Hver side spør etter IDene *etter den siste som ble sett* (`gt` og `limit`), ikke etter et radområde: kommer eller forsvinner en rad mellom to kall, flytter et område seg og hopper over eller gjentar en rad, mens «etter denne IDen» ikke gjør det. En side som er kortere enn 1000, er den siste; er den nøyaktig full, spørres det en gang til, og en tom side avslutter. Feiler en side, avvises hele kallet, så listen aldri er en halv sannhet. Antakelsen om at «max rows» er minst 1000 (standard) står i kommentaren: er den satt lavere, ser en full side kort ut og listen ender for tidlig. Brukeren bekreftet 2026-10-22 at innstillingen i det hostede prosjektet står på 1000.
- `markEpisodesWatched(showId, episodeIds)` er én `upsert` med `onConflict: 'user_id,tvmaze_episode_id'` og `ignoreDuplicates: true`, som PostgREST gjør om til `INSERT … ON CONFLICT (user_id, tvmaze_episode_id) DO NOTHING`. Episoder som allerede er markert, hoppes over, så å markere igjen lykkes. Klienten sender bare `tvmaze_episode_id` og `tvmaze_show_id` per rad. supabase-js lister kolonnene fra nøklene i radene (`columns=`), så `user_id` er ikke med og databasens `default auth.uid()` brukes, som i `followShow`. `onConflict` må nevne begge nøkkelkolonnene selv om `user_id` ikke sendes: konflikten er på brukerens egen rad, så to brukere kan markere samme episode. Alle episodene går i ett kall, som databasen kjører som én setning: enten er alle markert eller ingen. En tom liste sender ingenting. Én innsetting på flere tusen rader (ca. 0,5 MB for 9 500 episoder) er ikke prøvd mot det ekte API-et.
- `markEpisodeUnwatched(episodeId)` sletter på episode-ID. RLS begrenser det til brukerens egne rader, så å slette noe som ikke er markert (eller en annen brukers rad) treffer 0 rader og er ikke en feil.
- **Testing.** `watchedEpisodes.test.ts` bruker samme kjede av mockfunksjoner som `followedShows.test.ts` og sjekker hva vi ber om (kjeden `eq`, `gt`, `order`, `limit`; eksakt rad og eksakte valg ved opplasting, så en ekstra `user_id` feiler testen), sidene (under, nøyaktig på og over grensen på 1000, og at en feil på en senere side avviser alt) og at hver funksjon går gjennom feiloversettingen. Tre feil ble lagt inn midlertidig og alle ble fanget (uten `ignoreDuplicates`, en neste side som starter forfra, og `user_id` sendt av klienten). Mot det ekte API-et er ingenting av dette prøvd; at databasen godtar `ON CONFLICT (user_id, tvmaze_episode_id) DO NOTHING` er prøvd i SQL (se «Database»).

- **Miljøvariabler** (`.env`, aldri committet; `.env.example` har navnene): `EXPO_PUBLIC_SUPABASE_URL` og `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Begge er offentlige, siden `EXPO_PUBLIC_*` havner i app-bundelen. `client.ts` leser dem som `process.env.NAVN` (Expo inlines bare slike direkte oppslag) og sender dem til `readSupabaseConfig`. Den godtar bare en https-URL og en nøkkel som starter med `sb_publishable_`. Secret-nøkler, `service_role` og eldre `anon`-nøkler avvises med en feilmelding som ikke gjentar nøkkelen. Mangler `.env` eller er den feil, kaster `getSupabase()` en feil som sier hva som må rettes. Importen av `@/supabase` kaster ikke.
- **Klienten** (`client.ts`). `getSupabase()` lager klienten ved første kall og husker den. En feil huskes ikke, så neste kall sjekker miljøet på nytt. Skjermer og hooks skal kalle den inne i en funksjon eller effekt, ikke på modulnivå, slik at en feil blir en feiltilstand og ikke en krasj mens appen lastes (alle ruter lastes ved oppstart i produksjon). Klienten bruker `autoRefreshToken`, `persistSession` og `detectSessionInUrl: false` (en native app har ingen URL å lese økten fra). En `AppState`-lytter starter og stopper tokenfornyelsen når appen går til og fra forgrunnen, slik Supabase anbefaler for React Native. Lytteren legges til én gang sammen med klienten, og fornyelsen stoppes med en gang hvis appen starter i `background`. Etter en Fast Refresh av `client.ts` i utvikling oppstår en ekstra klient og lytter; det skjer ikke i en bygget app. Typene finnes i `database.types.ts`, men klienten er ikke typet med dem ennå (`createClient<Database>` kommer med datalaget).
- **Øktlagring** (`secureStorage.ts`). SecureStore (Keychain på iOS, Keystore på Android) har historisk avvist verdier over ca. 2048 byte, og en Supabase-økt er større. Økten deles derfor i biter på 600 tegn (høyst 1800 byte i UTF-8), lagret som `<nøkkel>.0`, `<nøkkel>.1` osv. Et surrogatpar (f.eks. en emoji) deles aldri på midten. Alle kall bruker `WHEN_UNLOCKED_THIS_DEVICE_ONLY`. `<nøkkel>.count` er tallet på biter, og er alltid det høyeste antallet som kan finnes: `7` når verdien er komplett og `w7` mens en skriving pågår.
  - **Én operasjon om gangen.** `supabase-js` 2.118 bruker ingen lås rundt lagringen som standard («lockless», se `GoTrueClient.js`), og leser økten (`getSession()`) på hvert REST-kall. Uten kø kunne en lesing midt i en tokenfornyelse se en halvskrevet verdi, behandle brukeren som utlogget og sende kallet uten brukerens token. En enkel kø i minnet kjører `getItem`, `setItem` og `removeItem` etter hverandre. Én feil stopper ikke køen.
  - **Skriving:** telleren settes til `w<grense>` (grensen er det største av forrige grense og nytt antall biter), så skrives bitene, så slettes rester etter en tidligere og lengre verdi, og til slutt skrives telleren som et tall. En avbrutt skriving leses derfor som «ingen økt», aldri som en blanding av gamle og nye biter. Feiler selve markøren, er den gamle verdien uendret.
  - **Lesing:** bitene leses parallelt. Er telleren `w…`, mangler en bit eller er telleren ulesbar (ikke et tall, eller over 100), gir `getItem` `null`. En ulesbar teller regnes som 100 biter («verste fall»).
  - **Sletting:** bitene først og telleren sist, opp til tellerens grense. Ingen biter blir liggende igjen uten at telleren peker på dem, heller ikke etter en avbrutt skriving. En avbrutt sletting gir `null` ved lesing, og et nytt forsøk fullfører den.
  - **Testing:** `jest.mock('expo-secure-store')` med et minnelager. Testene dekker logikken (biter, grenser, avbrudd, overlapp og skadede data), ikke selve Keychain eller Keystore, som bare kan prøves på enhet (prøvd på Android 2026-10-17, se «Innlogging og utlogging»; iOS ikke). `client.test.ts` erstatter `react-native`, `supabase-js`, `config` og `secureStorage`, og sjekker bare når og hvordan klienten lages.
- **Avhengigheter.** `@supabase/supabase-js` 2.118 og `expo-secure-store` ~58.0.2 i `dependencies`, `supabase` (CLI) 2.121.0 i `devDependencies`. Android-bundelen (Hermes) er 4,1 MB med Mine serier som kaller `getSupabase()` (`npx expo export`, målt 2026-10-17; 3,4 MB 2026-10-16 med søkeskjermen, før seriedetaljer og Supabase). At `supabase-js` bundles med Metro er bekreftet av eksporten, og at den starter i Expo Go på Android er bekreftet av testen 2026-10-17.

## Innlogging og utlogging

Valgene står i D-019. Kontoen opprettes i Supabase-dashboardet; appen har ingen registrering.

```text
_layout.tsx -> SessionProvider -> onUserChange -> supabase.auth.onAuthStateChange
                (src/auth/)        (@/supabase)
                    | SessionContext
                    v
my-shows.tsx -> useSession
   loading
   error:      ErrorState (uten «Prøv igjen»)
   signed-out: SignInForm -> signIn  -> auth.signInWithPassword
   signed-in:  AccountBar -> signOut -> auth.signOut({ scope: 'local' })
```

- **Økttilstand.** `useSession()` (`src/auth/useSession.ts`) gir `loading` til Supabase har lest økten fra lageret, og så `signed-out`, `signed-in` (med en `User`: id og e-post) eller `error`. `SessionProvider` (`src/auth/SessionProvider.tsx`, montert i rotlayouten, D-020) abonnerer med `onUserChange` i en effekt og legger tilstanden i `SessionContext`; `useSession()` leser den derfra og kaster hvis den brukes utenfor en provider (en feil i koden, ikke noe en skjerm kan rette). `supabase-js` sender `INITIAL_SESSION` til hver ny lytter, også når lesingen av lageret feiler (da som `null`), så `getSession()` trengs ikke. Det er bare én lytter, så økten leses fra SecureStore én gang ved oppstart (telleren og bitene, noen få lesinger gjennom køen), og alle skjermer får samme svar samtidig uten å starte i `loading` på nytt. Før 2026-10-19 hadde hver skjerm sin egen lytter (D-019).
- **Stabil tilstand.** `keepIfUnchanged` (`useSession.ts`) beholder forrige tilstandsobjekt når bruker-id og e-post er like, eller når det er utlogget igjen. `supabase-js` gjentar hendelser for samme bruker (`TOKEN_REFRESHED` ca. hver time, og `SIGNED_IN` kan komme igjen), hver med et nytt objekt. Uten dette ville alle skjermer rendret på nytt, og alt som avhenger av `user`, ville kjørt på nytt.
- **Uten nett ved oppstart.** Er tokenet utløpt og appen starter uten nett, prøver `supabase-js` å fornye det med økende ventetid (200 ms, 400 ms, … i opptil ca. 25 s) før `INITIAL_SESSION` sendes. Økten står i `loading` hele den tiden (ventetiden regnes fra oppstart, siden provideren lytter fra da), og Mine serier viser så innloggingsskjemaet, siden den utløpte økten leses som `null`. Økten slettes ikke (en nettverksfeil er ikke endelig), og `supabase-js` fornyer den av seg selv når nettet er tilbake (hvert 30. sekund), så skjermen går da over til innlogget. Ingen tidsgrense eller egen tilstand for dette er bygget. Kjent svakhet; se «Kjente bugs» i `PROJECT_STATE.md`.
- **Tokens forlater ikke modulen.** `onUserChange` oversetter `Session` til `User` (`src/domain/user.ts`), så skjermene aldri ser tokens. Testen bruker eksakt likhet og feiler hvis et felt til kommer med.
- **Konfigurasjonsfeil er en tilstand, ikke et kast.** Kan ikke klienten lages (vanligvis feil `.env`), kaller `onUserChange` lytteren med `{ status: 'error', error }` (kind `config`) og gjør ingenting mer. `signIn` og `signOut` avviser i stedet med samme feil. Alt som feiler under opprettingen regnes som `config`, ikke bare feil fra `readSupabaseConfig`. Brukeren får en generell tekst («Innloggingen kunne ikke startes. Prøv å starte appen på nytt.») uten utviklerinstruksjoner, og den ekte årsaken (f.eks. hvilken variabel som mangler) skrives med `console.error` i `authClient()`. Meldingene inneholder aldri en nøkkel. Feilen er ikke forbigående, så skjermen viser teksten uten «Prøv igjen».
- **Feil.** `signIn` og `signOut` avviser med `SupabaseAuthError` (ikke Supabases egen `AuthError`) med en `kind`; `errorMessage` velger norsk tekst ut fra den, og den tekniske meldingen vises aldri.

  | `kind` | Når |
  |---|---|
  | `config` | Klienten kunne ikke lages |
  | `invalid-credentials` | `invalid_credentials` (feil e-post eller passord) |
  | `email-not-confirmed` | `email_not_confirmed` (kontoen ble opprettet uten Auto Confirm) |
  | `rate-limited` | HTTP 429 eller `over_request_rate_limit` |
  | `unavailable` | Ingen forbindelse, tidsavbrudd eller 5xx (`AuthRetryableFetchError`) |
  | `unknown` | Alt annet, også feil Supabase kaster i stedet for å returnere, f.eks. at lagring i SecureStore feiler |

- **Utlogging gjelder bare denne enheten** (`scope: 'local'`). Supabases standard, `global`, logger ut alle enheter. Selv om forespørselen om å tilbakekalle økten feiler (f.eks. uten nett), fjerner `supabase-js` økten fra enheten før feilen meldes. Skjermen har da allerede gått over til utlogget, så ingen feil vises, men refresh-tokenet er ikke tilbakekalt på serveren.
- **Skjemaet** (`SignInForm`) ber om e-post og passord, trimmer e-posten, og deaktiverer knappen når et felt er tomt eller et kall pågår. Tastaturets «go»-tast går utenom knappen og får egen tilbakemelding («Fyll inn e-post og passord.»). Et kall som allerede pågår, stoppes av en `useRef`, siden `submitting` er state og først endres etter en rendring. En feiltekst fjernes når brukeren endrer et felt. Passordet ligger bare i komponentens state og logges aldri. Videre validering overlates til Supabase.
- **Query-cachen er ikke knyttet til brukeren.** Ingen brukerdata hentes ennå. F4 må enten nøkle spørringene på bruker-id eller tømme cachen ved utlogging, ellers kan neste innloggede bruker se forrige brukers data.
- **Testing.** `auth.test.ts` erstatter `getSupabase` med en falsk klient og bruker de ekte feilklassene fra `supabase-js`. `useSession.test.ts` tester den rene funksjonen `keepIfUnchanged`. Selve hooken og skjemaene har ingen automatiske tester (se «Kjente bugs og blockers» i `PROJECT_STATE.md`). Mot det ekte prosjektet: ett forsøk med feil passord fra Node (2026-10-17) ga `AuthApiError`, status 400, `invalid_credentials`. Brukeren prøvde hele flyten i Expo Go på Android 2026-10-17, før rettelsene etter code review: skjemaet, feil passord, innlogging, at økten består etter at appen er lukket og åpnet igjen, utlogging og innlogging uten nett. Det bekrefter også SecureStore-adapteren og at `supabase-js` starter i Expo Go. iOS er ikke prøvd.

## Database

Skjema og RLS endres bare via migrasjoner i `supabase/migrations/` (D-006), anvendt med `npx supabase db push` mot det koblede prosjektet. Valgene bak tabellene står i D-020 (`followed_shows`) og D-023 (`watched_episodes`). Datalaget står under «Supabase-modulen».

**`public.followed_shows`** (migrasjon `20261017154214_create_followed_shows.sql`): én rad per bruker og fulgt serie.

| Kolonne | Type | Merknad |
|---|---|---|
| `user_id` | `uuid`, påkrevd | `default auth.uid()`, fremmednøkkel til `auth.users` med `on delete cascade` |
| `tvmaze_show_id` | `integer`, påkrevd | `check (tvmaze_show_id > 0)` |
| `created_at` | `timestamptz`, påkrevd | `default now()` |

Primærnøkkelen er `(user_id, tvmaze_show_id)`, så en serie ikke kan følges to ganger.

- **Tilgang:** RLS er på. `authenticated` har `select`, `insert` og `delete` (ingen `update`), og `anon` har ingenting. Hver av de tre policyene er `to authenticated` og bruker `(select auth.uid()) = user_id` (`using` for select og delete, `with check` for insert). Klienten sender bare `tvmaze_show_id`; `user_id` settes av databasen fra JWT-en og kan ikke velges.
- **Bekreftet mot det hostede prosjektet (2026-10-17 og 2026-10-19):** RLS på, rettighetene og policyene over (lest fra katalogen), og at et kall uten innlogging gir 42501 på både GET og POST. En kryss-bruker-test med to brukere, kjørt som rollen `authenticated` med hver brukers `sub`-claim (ikke gjennom API-et, og rullet tilbake), viste at en bruker bare ser og sletter egne rader, ikke kan sette inn rader for en annen, og ikke kan oppdatere. Testen ligger ikke i repoet. Samme sjekk med ekte JWT gjennom API-et er ikke gjort ennå.
- **Typer:** `src/supabase/database.types.ts` er generert med `npx supabase gen types typescript --linked --schema public` og redigeres aldri for hånd. Generer på nytt etter hver migrasjon. ESLint ignorerer filen.

**`public.watched_episodes`** (migrasjon `20261021142113_create_watched_episodes.sql`, anvendt på det hostede prosjektet 2026-10-21): én rad per bruker og episode brukeren har markert som sett.

| Kolonne | Type | Merknad |
|---|---|---|
| `user_id` | `uuid`, påkrevd | `default auth.uid()`, fremmednøkkel til `auth.users` med `on delete cascade` |
| `tvmaze_episode_id` | `integer`, påkrevd | `check (tvmaze_episode_id > 0)` |
| `tvmaze_show_id` | `integer`, påkrevd | `check (tvmaze_show_id > 0)` |
| `created_at` | `timestamptz`, påkrevd | `default now()` |

Primærnøkkelen er `(user_id, tvmaze_episode_id)`, så en episode ikke kan markeres to ganger av samme bruker, mens to brukere godt kan markere samme episode.

- **Tilgang:** som `followed_shows`: RLS på, `authenticated` har `select`, `insert` og `delete` (ingen `update`), `anon` har ingenting, og de tre policyene er `to authenticated` med `(select auth.uid()) = user_id`. Klienten sender episode-ID og serie-ID; `user_id` settes av databasen.
- **Ingen fremmednøkkel mot `followed_shows`:** historikken beholdes når brukeren slutter å følge serien, og slettes med kontoen (D-023). Databasen sjekker heller ikke at episoden hører til serien; en feil verdi rammer bare brukerens egne rader.
- **Sider må sorteres på `tvmaze_episode_id`,** ikke `created_at`: alle rader fra én innsetting av mange episoder får samme `created_at`, og sider uten entydig sortering kan hoppe over eller gjenta rader.
- **Verifisert mot det hostede prosjektet (2026-10-21):** typene er generert, og et testskript (19 sjekker, alle bestått; brukeren kjørte det i dashboardets SQL-editor) viste at RLS er på, at det er tre policyer bare for `authenticated` som sammenligner `auth.uid()` med `user_id`, at `anon` ikke har rettigheter og `authenticated` bare `select`, `insert` og `delete`, at en bruker bare ser og sletter egne rader og ikke kan sette inn rader for en annen (42501), at `update` er avvist (42501), at `check`-reglene gir 23514, og at `insert … on conflict (user_id, tvmaze_episode_id) do nothing` hopper over episoder som allerede er markert uten å støte på en annen brukers rad for samme episode. Skriptet laget to midlertidige brukere i en transaksjon som ble rullet tilbake, og kjørte som rollen `authenticated` eller `anon` med hver brukers `sub`-claim. Det gikk altså ikke gjennom API-et (PostgREST) med en ekte JWT, og skriptet ligger ikke i repoet. Hva PostgREST sender for en upsert som ignorerer duplikater, er ikke prøvd; det avgjøres i steg 3.
- **Datalaget finnes** (se «Supabase-modulen»). Query-lag og skjermer finnes ikke ennå (F6 steg 5 og 6).

## Hva som skal beskrives her

Hver rad fylles ut når tilsvarende kode faktisk finnes, i fasen som er oppgitt.

| Område | Status | Fylles ut i |
|---|---|---|
| Apparkitektur, mappestruktur og moduler | Grunnoppsett, delte komponenter, tema, domenetyper, TVmaze-modul og Query-oppsett finnes (se over) | Utvides etter hvert |
| Navigasjon (Expo Router) | Faner og rute til seriedetaljer finnes; Søk og seriedetaljer er bygget, Mine serier har innlogging, Oversikt viser episoder for fulgte serier | Utvides ved behov |
| Eksterne integrasjoner: TVmaze (modul, feilhåndtering, normalisering) | Modulen finnes og er koblet til søk, seriedetaljer og oversikten (se over) | Utvides ved behov |
| Dataflyt (TVmaze og Supabase til skjerm) | TVmaze til søk og seriedetaljer via TanStack Query finnes (se «Dataflyt»); Supabase-økten via `SessionProvider` og `useSession` finnes, og Mine serier bruker den (se «Innlogging og utlogging»); datalaget for fulgte serier finnes (se «Supabase-modulen»), er koblet til Query, «Følg»-knappen og lista i Mine serier (se «Fulgte serier»); episoder for oversikten via TanStack Query (se «Episoder for oversikten») | Utvides i F6 (sette episoder) |
| Miljøvariabler og konfigurasjon | To variabler for Supabase, validert ved oppstart (se «Supabase-modulen») | Utvides ved behov |
| Autentisering | Klient, øktlagring, innlogging og utlogging finnes og er prøvd på Android i Expo Go (se «Innlogging og utlogging») | Utvides ved registrering før offentlig publisering |
| Database: tabeller, RLS-policyer, migrasjoner | `followed_shows` og `watched_episodes` finnes (se «Database»); RLS for `watched_episodes` er verifisert på databasenivå | Utvides i F6 |
| API-grenser (hva klienten kan og ikke kan skrive) | Klienten skriver bare `followed_shows` (bare med ID-en) og `watched_episodes` (bare med episode- og serie-ID), og RLS begrenser til egne rader (se «Database»); datalaget har ingen annen skrivevei | Utvides i F6 |
