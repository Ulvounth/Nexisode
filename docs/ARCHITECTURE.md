# Arkitektur

Beskriver arkitekturen som faktisk eksisterer. Spekulativ arkitektur hører ikke hjemme her; besluttet retning står i `DECISIONS.md`, planlagt arbeid i `ROADMAP.md`.

Sist oppdatert: 2026-10-16 (seriedetaljer lagt til; data-før-feil også i søket)

## Status

Appen er et Expo-prosjekt (SDK 58, Expo Router) med fanenavigasjon. Søk og seriedetaljer fungerer mot TVmaze via TVmaze-modulen og TanStack Query (se «Dataflyt»). Oversikt og Mine serier er fortsatt plassholder-skjermer. Det finnes ingen Supabase- eller datalagskode.

Besluttet retning: en Expo-klient (React Native, TypeScript) som snakker direkte med TVmaze (seriedata, bygget) og Supabase (innlogging og brukerdata, ikke bygget). Ingen egen server i MVP-en. Se D-001 til D-018 i `DECISIONS.md`.

## Prosjektoppsett og struktur

Valgene er begrunnet i D-008 (oppsett), D-009 (faner), D-012 (tester) og D-013 (import-alias).

```text
src/app/_layout.tsx           Rotlayout: QueryClientProvider og Stack med (tabs) og show/[id]
src/app/(tabs)/_layout.tsx    Faner: Oversikt, Søk, Mine serier
src/app/(tabs)/index.tsx      Oversikt (plassholder)
src/app/(tabs)/search.tsx     Søk: søkefelt og ShowSearchResults
src/app/(tabs)/my-shows.tsx   Mine serier (plassholder)
src/app/show/[id].tsx         Seriedetaljer: parser id fra URL-en og viser ShowDetails
src/components/               Komponenter og små UI-hjelpere. Tilstander: CenteredMessage,
                              ErrorState, errorMessage, canRetry. Søk: ShowListItem,
                              ShowSearchResults. Seriedetaljer: ShowDetails, ShowEpisodeList,
                              ShowInfo, SeasonHeader, EpisodeRow, TvmazeCredit, formatDate,
                              showStatusLabel. PlaceholderScreen for skjermer som ikke er bygget.
src/query/                    TanStack Query: createQueryClient og hooks
                              (useShowSearch, useShow, useShowEpisodes)
src/domain/                   Appens egne typer og rene hjelpere: Show, Episode, groupBySeason
                              (seasons.ts) og parseShowId (showId.ts)
src/tvmaze/                   TVmaze-modulen (se under); index.ts er eneste inngang
src/theme.ts                  Farger og avstander
src/theme.test.ts             Smoke-test av testoppsettet (Jest og aliaset @/)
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

`src/theme.ts` eksporterer `colors` og `spacing` som konstanter. Det finnes ingen provider eller kontekst, og bare light-tema (mørk modus er utenfor MVP).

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
  - **Ingen «Prøv igjen» ved not-found.** `ErrorState` tar `onRetry` som valgfri, og `canRetry(error)` er `false` bare for `not-found`.
  - **Krediteringen** åpner `Show.tvmazeUrl` med `Linking.openURL`. URL-en kommer fra TVmaze og valideres bare som ikke-tom (ellers bygges den fra serie-ID-en), så åpning kan feile; da vises en `Alert`.
  - **Datoer** vises som `DD.MM.ÅÅÅÅ` med `formatDate`, som stokker om delene av `YYYY-MM-DD` uten `Date` og dermed uten tidssone. Mangler datoen, står det «Dato ikke satt». Dette binder ikke F5-valget om `Intl`.
- **Bilder** (D-018). `ShowListItem` og `ShowInfo` bruker React Natives `Image` med fast størrelse. Uten bilde vises en grå boks.
- **Ikke satt opp:** `focusManager` og `onlineManager` (se D-016). `gcTime` er Querys standard (5 minutter).

## TVmaze-modulen

All TVmaze-kode ligger i `src/tvmaze/` (D-004, D-015). Resten av appen importerer bare fra `@/tvmaze` (`index.ts`) og får appens egne typer fra `@/domain`, aldri rå TVmaze-svar.

```text
src/tvmaze/index.ts        Offentlig API: searchShows, getShow, getShowEpisodes, TvmazeError
src/tvmaze/client.ts       fetch med timeout, retry, 429 og avbrytelse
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

Sesonger har ikke eget kall; UI grupperer episodene på `season`. *Neste sending* utledes fra episodelisten, ikke fra `nextepisode`-embed (hvordan F5 henter data, er fortsatt åpent, se `DECISIONS.md`).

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

**Validering og normalisering.**

- Zod-skjemaene beskriver bare feltene vi bruker. Påkrevd er det en post ikke kan fungere uten (`id` og `name` på serier, pluss `season` og `number` på episoder); resten kan mangle eller være `null`. Ukjente felter fjernes.
- Lister: er svaret ikke en liste, kastes `invalid-response`. Ugyldige elementer hoppes over, og `console.warn` melder hvor mange. En enkelt `getShow` med ugyldige data gir `invalid-response`.
- Tomme strenger blir `null` (observert: `airtime`, `airdate`, `summary`). `airstamp` beholdes selv når `airtime` er `null`; TVmaze fyller da inn 12:00 UTC som plassholder, og F5 må ikke tolke det som et ekte klokkeslett. Dato- og tidsfelt er strenger; modulen tolker dem ikke.
- `summary` konverteres fra HTML til ren tekst: avsnitt og `<br>` blir linjeskift, andre tagger fjernes, og `&amp;`, `&lt;`, `&gt;`, `&quot;`, `&apos;`, `&nbsp;` og numeriske entiteter dekodes.
- `status` mappes til `ShowStatus`; en ukjent verdi gir `'unknown'`, ikke feil. `originalPlatform` er `network` hvis den finnes, ellers `webChannel`.
- Bilde-URL-er oppgraderes fra `http://` til `https://` (Android blokkerer klartekst-HTTP som standard). Ingen av de ca. 630 observerte bildene var `http`.

**Testing.** `jest-expo` erstatter `fetch` med React Natives polyfill, som ikke gir ekte nettverk i Jest. Testene mocker derfor `fetch` (`jest.spyOn(globalThis, 'fetch')`) med `Response`-objekter og bruker fake timers for retry og timeout. Mot det ekte API-et ble modulen verifisert 2026-10-16 (12 serier med episodelister, 2 søk og en 404) ved å kompilere den med `tsc` og kjøre den under Node; det er ikke en del av repoet.

**Avhengigheter.** `zod` 4.6.7 (D-011). Android-bundelen (Hermes) vokste fra 2,6 til 3,3 MB da modulen ble importert fra en rute, i hovedsak på grunn av Zod (målt 2026-10-16). `@tanstack/react-query` 5.104.3 (D-010) tok den til 3,4 MB sammen med søkeskjermen (målt 2026-10-16).

## Hva som skal beskrives her

Hver rad fylles ut når tilsvarende kode faktisk finnes, i fasen som er oppgitt.

| Område | Status | Fylles ut i |
|---|---|---|
| Apparkitektur, mappestruktur og moduler | Grunnoppsett, delte komponenter, tema, domenetyper, TVmaze-modul og Query-oppsett finnes (se over) | Utvides etter hvert |
| Navigasjon (Expo Router) | Faner og rute til seriedetaljer finnes; Søk og seriedetaljer er bygget, Oversikt og Mine serier er plassholdere | Utvides i F4 og F5 |
| Eksterne integrasjoner: TVmaze (modul, feilhåndtering, normalisering) | Modulen finnes og er koblet til søk og seriedetaljer (se over) | Utvides i F5 (oversikt over mange serier) |
| Dataflyt (TVmaze og Supabase til skjerm) | TVmaze til søk og seriedetaljer via TanStack Query finnes (se «Dataflyt»); Supabase ikke etablert | Utvides i F4 |
| Miljøvariabler og konfigurasjon | Ingen miljøvariabler ennå | F3 |
| Autentisering | Ikke etablert | F3 |
| Database: tabeller, RLS-policyer, migrasjoner | Ikke etablert | F4 |
| API-grenser (hva klienten kan og ikke kan skrive) | Ikke etablert | F4 |
