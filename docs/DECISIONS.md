# Beslutninger

Viktige arkitektur- og produktbeslutninger som fremtidige sesjoner må kjenne til. Trivielle kodevalg logges ikke.

Sist oppdatert: 2026-10-16 (D-017 og D-018 lagt til; «Bilder» er avgjort)

## Format

- Hver beslutning har ID (D-001 osv.), status og dato, og feltene Kontekst, Beslutning, Begrunnelse og Konsekvenser.
- Status: **Besluttet** eller **Erstattet av D-0xx**. Beslutninger slettes aldri; en ny beslutning som endrer en gammel, får egen ID, og den gamle markeres som erstattet.
- Nye beslutninger legges nederst. Valg som ikke er tatt ennå, står i «Åpne beslutninger» og flyttes hit når de avgjøres.
- Ikke ta et åpent valg i stillhet i en kodeoppgave. Diskuter det med brukeren først.

## Åpne beslutninger

Anbefalingene er forslag, ikke avgjort.

| Avgjøres før | Spørsmål | Anbefaling |
|---|---|---|
| F3 | Innlogging | E-post med engangskode: ingen passord, ingen reset-flyt og ingen deep link. Egen SMTP trengs før andre brukere slipper til. |
| F3 | Region, dev-miljø, øktlagring, typer, `.env` | EU-region (kan ikke endres senere). Hostet dev-prosjekt med CLI-migrasjoner; lokal Docker er valgfritt. Øktlagring etter gjeldende offisielle Supabase/Expo-guide. Genererte databasetyper. |
| F5 | Hente episoder for mange fulgte serier | Avveining mellom fulle episodelister per serie (store for lange serier), små kall med `nextepisode` / `previousepisode`, og schedule-endepunktene. Start med episodelister per serie, cache og begrenset samtidighet, og mål faktisk datamengde. |
| F5 | Dato og tid | Innebygd `Intl` med små, testede hjelpefunksjoner. Datobibliotek bare hvis vi trenger det. |
| Varsler | Lokale planlagte varsler eller server-push | Avgjøres når vi kommer dit. Lokale varsler krever ingen backend. Push krever TVmaze-synk, cron, push-tokens og development build. |
| Publisering | Appnavn og bundle-ID, personvern, kontosletting, SMTP, sosial innlogging, TVmaze-lisensens (CC BY-SA) konsekvenser | Avgjøres når vi kommer dit. Se «Før offentlig publisering» i `ROADMAP.md`. |

Åpne produktspørsmål (kalenderuke eller 7 dager osv.) står i `PRODUCT.md`.

## D-001: Expo, React Native og TypeScript (strict)

- **Status:** Besluttet 2026-10-16
- **Kontekst:** Appen skal være en ekte mobilapp for Android og iOS. Utvikling skjer på Windows, som verken har iOS-simulator eller Xcode.
- **Beslutning:** Expo (managed workflow, Continuous Native Generation), React Native og TypeScript med `strict`.
- **Begrunnelse:** Expo er den offisielt anbefalte veien for nye React Native-apper. Expo Go gir rask utvikling uten Android Studio eller Xcode, og EAS kan bygge iOS i skyen. Strict TypeScript fanger feil ved eksterne grenser.
- **Konsekvenser:** Native moduler utenfor Expo-økosystemet krever development build eller config plugins (se D-007). Expo Go følger alltid nyeste SDK, så SDK-oppgraderinger må planlegges.

## D-002: Expo Router til navigasjon

- **Status:** Besluttet 2026-10-16
- **Kontekst:** Appen trenger skjermer, faner og en rute til seriedetaljer.
- **Beslutning:** Expo Router (filbasert ruting).
- **Begrunnelse:** Standard i Expo. Deep links er innebygd, noe vi trenger senere til innlogging og varsler.
- **Konsekvenser:** Filstrukturen i app-mappen definerer rutene. Plasseringen (`src/app/`) er besluttet i D-008.

## D-003: TVmaze som hovedkilde for seriedata

- **Status:** Besluttet 2026-10-16
- **Kontekst:** Appen trenger søk, serieinfo, episoder og sendetider. Kilden skal være gratis og enkel å komme i gang med.
- **Beslutning:** TVmaze (offentlig API) er hovedkilde.
- **Begrunnelse:** Gratis, krever ingen API-nøkkel, har presise sendetider (`airstamp`) og endepunkter for søk, episoder, schedule og oppdateringer.
- **Konsekvenser:**
  - Rate limit: minst 20 kall per 10 sekunder per IP. Overskridelse gir HTTP 429, og klienten må vente noen sekunder.
  - Svar cacher i opptil 60 minutter hos TVmaze, så nye data kan være en time forsinket. Bilder kan caches på ubestemt tid.
  - Lisensen er CC BY-SA: appen må kreditere TVmaze med lenke. ShareAlike-konsekvenser avklares før offentlig publisering.
  - `network` / `webChannel` er originalplattformen, ikke norsk tilgjengelighet.
  - Alternativer vurdert: TMDB (krever nøkkel, svakere sendetider, men har watch providers for Norge; mulig supplement senere), TheTVDB (krever lisens, vilkår må sjekkes), Trakt (brukersentrert, OAuth).

## D-004: Appen kaller TVmaze direkte, gjennom én isolert modul

- **Status:** Besluttet 2026-10-16
- **Kontekst:** Spørsmålet er om TVmaze skal kalles fra appen eller via en egen server (f.eks. Supabase Edge Function).
- **Beslutning:** Appen kaller TVmaze direkte. All TVmaze-kode ligger i én modul som normaliserer svarene til appens egne domenetyper. UI-koden ser aldri rå TVmaze-data.
- **Begrunnelse:** Det finnes ingen hemmelighet å beskytte, siden API-et er åpent og uten nøkkel. En mellomtjeneste ville gi ekstra drift uten gevinst i MVP-en. Rate limit gjelder per IP og skalerer dermed med antall enheter.
- **Konsekvenser:** Ingen delt cache mellom brukere. Brukere på samme mobilnett kan dele IP-adresse og få 429, så klienten må håndtere 429 med ventetid og retry. Trengs TVmaze-data på serversiden senere (f.eks. til push-varsler), er det en ny beslutning.

## D-005: Supabase (Auth, Postgres, RLS) lagrer brukerdata

- **Status:** Besluttet 2026-10-16
- **Kontekst:** Fulgte serier og sette episoder må lagres per bruker, og appen skal kunne bli offentlig.
- **Beslutning:** Brukerdata ligger i Supabase Postgres med Supabase Auth og Row Level Security. Brukertabellene refererer til TVmaze-ID-er (f.eks. `tvmaze_show_id`). Det finnes ingen delte cache-tabeller i MVP-en, og delte data skrives aldri fra klienten.
- **Begrunnelse:** Dataene er relasjonelle og passer i SQL. Auth og RLS gir tryggere autorisasjon enn klientkode. Backup og synk mellom enheter følger med.
- **Konsekvenser:** Å følge en serie krever innlogging. Gratisnivået pauser prosjekter som har vært inaktive i en uke. Region velges i F3 og kan ikke endres senere. Når varsler kommer, trengs sannsynligvis TVmaze-synk, og det blir en egen beslutning. Alternativer vurdert: bare lokal lagring (ingen backup eller synk, og dataene må flyttes senere), TVmaze-synk i Supabase fra start (mange bevegelige deler allerede i MVP-en).

## D-006: Skjema og RLS endres bare via migrasjoner

- **Status:** Besluttet 2026-10-16
- **Kontekst:** Databaseskjema og RLS-policyer er sikkerhetskritiske og må kunne reproduseres.
- **Beslutning:** Alle skjemaendringer og policyer er migrasjonsfiler i repoet (Supabase CLI), aldri manuelle endringer i dashboardet. RLS slås på i samme migrasjon som tabellen opprettes.
- **Begrunnelse:** Reproduserbart miljø, endringer kan gjennomgås i git, og ingen tabell eksisterer et øyeblikk uten RLS.
- **Konsekvenser:** Supabase CLI trengs fra F3 (kjøres via `npx`; er ikke installert i dag). Migrasjonene er sannheten om databasen (se prioriteringen i `CLAUDE.md`).

## D-007: Expo Go som utviklingsmiljø inntil native behov oppstår

- **Status:** Besluttet 2026-10-16
- **Kontekst:** Windows-maskinen har ikke Android SDK eller Xcode, og MVP-en trenger ikke native moduler.
- **Beslutning:** Vi utvikler i Expo Go. Frem til noe annet er besluttet brukes bare biblioteker som fungerer der.
- **Begrunnelse:** Raskest mulig oppstart uten native toolchain.
- **Konsekvenser:** Expo Go støtter ikke remote push-varsler på Android (fra SDK 53), så varsler krever development build via EAS. På iOS krever en development build på fysisk enhet i tillegg en betalt Apple Developer-konto. Bibliotek med egen native kode utenfor Expo Go er utelukket til da.

## D-008: Prosjektoppsett (mal, mappestruktur, strengere TypeScript, Prettier)

- **Status:** Besluttet 2026-10-16
- **Kontekst:** F0b skulle sette opp Expo-prosjektet, og fire valg sto åpne: prosjektmal, plassering av rutene, `noUncheckedIndexedAccess` og Prettier.
- **Beslutning:** Malen `blank-typescript` (Expo SDK 58) med manuelt oppsett av Expo Router etter gjeldende dokumentasjon. Rutene ligger i `src/app/`, og kode som ikke er ruter, ligger utenfor `src/app/`. TypeScript har `strict` og `noUncheckedIndexedAccess`. Prettier kjøres gjennom ESLint (`eslint-plugin-prettier`), så `npm run lint` fanger både feil og formatering, og `npm run lint -- --fix` retter formatering.
- **Begrunnelse:** Manuelt oppsett gjør hver dependency synlig, mens standardmalen har eksempelkode og pakker vi ikke trenger ennå. `noUncheckedIndexedAccess` fanger mulig `undefined` ved oppslag, nyttig for API-data. Prettier gir renere diffs.
- **Konsekvenser:**
  - `react-dom` er en direkte dependency, låst til SDK-versjonen (19.3.0), selv om appen ikke har web. `@radix-ui` (via `expo-router`) krever den som peer-avhengighet, og uten låsing velger npm en nyere versjon som ikke passer med `react` 19.3.0.
  - `typedRoutes` er slått på i `app.json` etter Expos installasjonsguide, så ruter i `Link` og `router` typesjekkes.
  - Kjent svakhet (observert 2026-10-16): utviklingsserveren i watch-modus (`npm start`) skriver `.expo/types/router.d.ts` feil hver gang en fil under `src/` endres. Dynamiske ruter som `show/[id]` types som statiske, og filer utenfor `src/app` (f.eks. `src/theme.ts`) dukker opp som falske ruter (`/../theme`). En ny oppstart av serveren gir riktige typer. Dynamiske lenker skrives derfor i objektformen (`{ pathname: '/show/[id]', params: { id } }`), som typesjekker i begge tilstandene. Forstyrrer dette fortsatt, kan `typedRoutes` slås av.
  - Fra malen er `AGENTS.md`, `LICENSE`, `.claude/settings.json`, `App.tsx`, `index.ts`, web-oppsett og ubrukte ikoner ikke tatt med.
  - Alternativ vurdert: standardmalen (`default`) med eksempelkode, som gir raskere start men mer å rydde bort.

## D-009: Faner med JS tabs og ikoner fra expo-symbols

- **Status:** Besluttet 2026-10-16
- **Kontekst:** F1 trenger fanenavigasjon. Expo Router har både JS tabs (`Tabs`) og native tabs (`NativeTabs`), og fanene trenger ikoner.
- **Beslutning:** JS tabs (`Tabs` fra `expo-router`) i gruppen `src/app/(tabs)/` med fanene Oversikt, Søk og Mine serier. Seriedetaljer (`src/app/show/[id].tsx`) ligger i rot-Stacken utenfor fanene, så skjermen åpnes oppå fanelinjen med tilbakeknapp. Ikoner kommer fra `expo-symbols` (SF Symbols på iOS, Material Symbols på Android). Farger og avstander er konstanter i `src/theme.ts`, uten tema-bibliotek og bare for light-tema.
- **Begrunnelse:** JS tabs er bundlet med Expo Router, gir full kontroll over farger og header per skjerm, og virker i Expo Go (D-007). Native tabs har ingen header (hver fane må ha sin egen Stack), begrenset styling og kjente begrensninger for `FlatList`, og dokumentasjonen sier ikke noe om Expo Go-støtte. `@expo/vector-icons` er ikke installert og omtales som utfaset i Expos dokumentasjon.
- **Konsekvenser:**
  - To nye pakker: `expo-symbols` og `expo-font`. Den siste er en påkrevd peer-avhengighet av `expo-symbols`, og begge følger med Expo Go.
  - Hvert ikon trenger både et iOS-navn og et Android-navn.
  - Går vi til native tabs senere, må fane-layouten og header-oppsettet skrives om.
  - Alternativer vurdert: native tabs, og ingen ikoner i F1 (ikoner ville da komme i F7).

## D-010: TanStack Query til datahenting

- **Status:** Besluttet 2026-10-16
- **Kontekst:** F2 er første fase som henter data fra et eksternt API, og hver skjerm trenger loading-, empty- og error-tilstand. F5 skal senere hente episoder for mange serier.
- **Beslutning:** TanStack Query (`@tanstack/react-query`) brukes til å hente og cache TVmaze-data i skjermene.
- **Begrunnelse:** Cache, loading- og error-tilstand, avbrytelse og deduplisering av like kall følger med, og vi slipper å skrive og feilsøke det selv (race conditions ved navigasjon). Cachen hjelper også i F5. Ren JavaScript, så det virker i Expo Go (D-007).
- **Konsekvenser:**
  - Ny avhengighet som må vedlikeholdes. Kompatibilitet med React 19.3 og Expo SDK 58 og React Natives oppsett for fokus og nettstatus sjekkes mot gjeldende offisiell dokumentasjon før installasjon.
  - Hvor retry ved 429 og timeout bor (TVmaze-modulen eller Query), er et åpent punkt i «Åpne beslutninger». D-004 krever at klienten håndterer 429.
  - Alternativ vurdert: egen hook med `useEffect` (ingen ny pakke, men vi skriver cache og feilhåndtering selv, og må sannsynligvis skrive den om i F5).

## D-011: Zod til validering av TVmaze-data

- **Status:** Besluttet 2026-10-16
- **Kontekst:** TVmaze-svar kan ha manglende eller `null`-felter. `CLAUDE.md` forbyr `as` og `!` for å få typefeil til å forsvinne, og krever validering ved eksterne grenser.
- **Beslutning:** Zod (`zod`) brukes til å validere TVmaze-svar og normalisere dem til appens egne domenetyper, inne i TVmaze-modulen (D-004).
- **Begrunnelse:** Ett skjema gir både runtime-sjekk og TypeScript-type, så de ikke kommer ut av synk. Manglende og `null`-felter håndteres eksplisitt der svaret kommer inn.
- **Konsekvenser:**
  - Ny avhengighet, og brukeren må lære skjema-API-et. Kompatibilitet med TypeScript 6 sjekkes mot gjeldende dokumentasjon før installasjon.
  - Zod-skjemaene og rå TVmaze-typer forblir i TVmaze-modulen; UI-koden ser bare domenetypene.
  - Alternativ vurdert: håndskrevne type guards (ingen ny pakke, men mer kode å skrive og teste per type).

## D-012: jest-expo til tester

- **Status:** Besluttet 2026-10-16
- **Kontekst:** F2 krever tester for TVmaze-modulen (feil, 429, normalisering), og senere faser (F5) har logikk som må testes, f.eks. datoer og tidssoner.
- **Beslutning:** `jest-expo` med Jest, installert med `npx expo install` så versjonene passer SDK 58. Et `test`-script legges i `package.json` når oppsettet finnes.
- **Begrunnelse:** Expos dokumenterte vei, og den dekker komponenttester senere hvis vi trenger det.
- **Konsekvenser:**
  - Flere dev-avhengigheter og noe oppsett (inkludert at aliaset i D-013 må speiles i Jest-konfigurasjonen med `moduleNameMapper`).
  - **Jest 30, ikke 29 (2026-10-16):** Expos dokumentasjon sier at `jest-expo` i SDK 58 krever Jest 30, og `jest-expo` har selv Jest 30-avhengigheter. Likevel velger `npx expo install` Jest `~29.7.0`, og `expo-doctor` forventer den versjonen. Vi bruker Jest 30 og `@types/jest` 30, og har lagt `jest` og `@types/jest` i `expo.install.exclude` i `package.json` så `expo-doctor` ikke feiler på det. Rettes opp når Expo oppdaterer sin versjonstabell: fjern da `exclude`.
  - `test`-scriptet er `jest` uten watch-modus, så det kan kjøres som en ren sjekk. Watch: `npm test -- --watch`.
  - Alternativ vurdert: Vitest (raskere for ren logikk, men utenfor Expos dokumenterte vei).

## D-013: Import-alias `@/*` for `src/*`

- **Status:** Besluttet 2026-10-16
- **Kontekst:** Rutefilene importerer med relative stier som `../../components/...`, og de blir lengre og skjøre når mappene vokser.
- **Beslutning:** Imports bruker aliaset `@/*`, som peker på `src/*`, definert med `paths` i `tsconfig.json`. Ingen ny pakke.
- **Begrunnelse:** Korte, stabile imports som ikke brekker når filer flyttes.
- **Konsekvenser:** Expos dokumentasjon bekrefter at Expo CLI støtter `tsconfig`-paths uten ekstra pakke. Eksisterende relative imports er omskrevet i samme oppgave som innførte aliaset (2026-10-16). Aliaset er satt opp med bare `paths` (`"@/*": ["./src/*"]`), uten `baseUrl`, siden `baseUrl` ikke trengs og TypeScript 6 har utfaset det. Aliaset må speiles i Jest-konfigurasjonen (se D-012). Endres `tsconfig.json`, må Expo-serveren startes på nytt.

## D-014: Retry ved HTTP 429 og timeout skjer i TVmaze-modulen

- **Status:** Besluttet 2026-10-16
- **Kontekst:** D-004 krever at klienten håndterer 429 med ventetid og retry. Med TanStack Query (D-010) kunne retry skje to steder: i TVmaze-modulen eller i Query. Gjør begge det, får vi dobbel retry, som gir flere kall mot TVmaze akkurat når vi er rate-limitet.
- **Beslutning:** TVmaze-modulen eier retry. Den respekterer `Retry-After` ved 429 og har et begrenset antall forsøk. TanStack Query gjør ikke retry for feil fra modulen; en feil som når skjermen, er endelig, og brukeren kan prøve på nytt fra error-tilstanden.
- **Begrunnelse:** Retry er en egenskap ved TVmaze (rate limits, timeout), ikke ved UI-laget, og hører derfor hjemme i den isolerte modulen (D-004). Da kan den testes uten React, og antall kall mot TVmaze er forutsigbart.
- **Konsekvenser:**
  - Antall forsøk, ventetid og hva som regnes som retry-verdig (429, timeout, nettverksfeil, evt. 5xx) fastsettes i TVmaze-modulen og dekkes av tester.
  - `QueryClient` settes opp slik at Query ikke prøver på nytt for disse feilene. Det konkrete oppsettet gjøres når TanStack Query installeres.
  - Alternativ vurdert: retry bare i Query (enkelt oppsett, men modulen kan ikke respektere `Retry-After`, og testing krever React).

## D-015: TVmaze-modulen, domenetyper og feilmodell

- **Status:** Besluttet 2026-10-16
- **Kontekst:** D-004 krever én isolert TVmaze-modul. Da den ble bygget (F2 steg 2), måtte noen valg tas som UI-koden og senere faser (F4, F5, F6) bygger på: hvor domenetypene bor, hvordan feil og ugyldige data behandles, og hvordan HTML i beskrivelser vises.
- **Beslutning:**
  - Modulen ligger i `src/tvmaze/`, og `index.ts` er eneste inngang for resten av appen. Domenetypene `Show` og `Episode` ligger i `src/domain/`, ikke i modulen.
  - Feil kastes som `TvmazeError` med `kind` (`not-found`, `rate-limited`, `timeout`, `network`, `server`, `invalid-response`, `aborted`). UI velger tekst ut fra `kind`.
  - Svar valideres med Zod (D-011). Bare felt en post ikke kan fungere uten, er påkrevd. I lister hoppes ugyldige elementer over (med `console.warn`); er selve svaret ikke en liste, er det `invalid-response`.
  - `summary` konverteres fra HTML til ren tekst i modulen.
  - Spesialepisoder hentes ikke (TVmaze utelater dem som standard), og *Neste sending* utledes fra episodelisten. Dato- og tidsfelt beholdes som strenger der tomme verdier er `null`; modulen tolker dem ikke.
- **Begrunnelse:** Domenetyper i egen mappe gjør at datalaget (F4, F6) og UI kan bruke dem uten å importere fra TVmaze-mappen, og avhengighetsretningen er enkel: `tvmaze` kjenner `domain`, ikke omvendt. Å hoppe over ugyldige elementer gjør at én rar episode ikke ødelegger en hel liste. Ren tekst unngår en ny pakke for å vise HTML i React Native. Åpne produktspørsmål (spesialepisoder) og datahenting i F5 er ikke avgjort her, og modulen binder dem ikke.
- **Konsekvenser:**
  - Elementer som feiler validering, forsvinner uten at brukeren ser det. `console.warn` gir bare et spor i utvikling.
  - Fet og kursiv i beskrivelser går tapt. Ønsker vi formatering senere, trengs en HTML-visning og dermed en ny avhengighet (og en ny beslutning).
  - Vil vi ha spesialepisoder, må `Episode` få et felt for episodetype, skjemaet må tillate `number: null`, og kallet må sende `specials=1`.
  - Retry-tall og øvrige detaljer står i `ARCHITECTURE.md` (D-014 peker dit).
  - Alternativer vurdert: domenetyper inne i `src/tvmaze/` (én mappe mindre, men koblingen til kilden følger med typene), beholde HTML og vise den med `react-native-render-html` (ny pakke), og la hele svaret feile ved ett ugyldig element (forutsigbart, men sårbart for enkeltposter).

## D-016: Query-oppsett, plassering og søk ved innsending

- **Status:** Besluttet 2026-10-16
- **Kontekst:** F2 steg 3 koblet TVmaze-modulen til første skjerm. D-014 lot det konkrete `QueryClient`-oppsettet stå åpent, og tre valg måtte tas: når søket kjøres, hvor lenge data regnes som ferske, og hvor Query-koden bor.
- **Beslutning:**
  - `createQueryClient()` i `src/query/queryClient.ts` setter `staleTime` til 60 minutter og `retry: false`. Hooks (`useShowSearch`, senere `useShow` og `useShowEpisodes`) ligger i `src/query/`. `QueryClientProvider` ligger i `src/app/_layout.tsx`.
  - Søk kjøres ved innsending (søkeknappen på tastaturet), ikke mens man skriver.
  - Vi setter ikke opp `focusManager` eller `onlineManager`.
- **Begrunnelse:** 60 minutter samsvarer med TVmazes egen cache (D-003), så å hente oftere gir samme data. `retry: false` oppfyller D-014: modulen eier retry, og en ekstra runde i Query ville gitt flere kall akkurat når vi er rate-limitet. Søk ved innsending gir færrest kall mot rate limit (20 per 10 s) og trenger ingen debounce-hook. En egen `src/query/`-mappe holder Query-nøkler og klientoppsett ute av skjermene og kan testes uten React.
- **Konsekvenser:**
  - `retry: false` gjelder alle spørringer. Når Supabase-spørringer kommer (F3/F4), kan de trenge retry; da overstyres det per spørring, eller standarden endres med en ny beslutning.
  - `staleTime` hjelper bare så lenge dataene er i cachen. Querys standard `gcTime` (5 minutter) fjerner inaktive spørringer, uavhengig av `staleTime`.
  - `onlineManager` krever `expo-network` eller NetInfo, en ny pakke. Uten den pauser ikke Query spørringer uten nett; kallet feiler i stedet med en `network`-feil, og brukeren får feiltekst med «Prøv igjen». Uten `focusManager` hentes ikke data på nytt når appen kommer tilbake i forgrunnen. Med 60 minutters `staleTime` ville det sjelden skjedd uansett.
  - Går vi til søk mens man skriver senere, er det en avgrenset endring i søkeskjermen pluss en liten debounce-hook; modulen berøres ikke.
  - Alternativer vurdert: søk mens man skriver med debounce (responsivt, men flere kall og mer tilstand), `staleTime` på 5 minutter (friskere data, men flere kall som gir samme svar), og Query-kode direkte i rutefilene (færre filer, men skjermene får Query-nøkler og feillogikk).

## D-017: Seriedetaljer, sammenleggbare sesonger og id fra URL-en

- **Status:** Besluttet 2026-10-16
- **Kontekst:** F2 steg 4 viser sesonger og episoder. Størrelsen på episodelisten varierer mye (målt mot TVmaze 2026-10-16, utpakket størrelse; svaret er gzip-komprimert over nettet): Breaking Bad 62 episoder og 49 KB, The Simpsons 806 episoder og 0,7 MB, Days of Our Lives 9 520 episoder i 59 sesonger og 4,6 MB, med opptil 262 episoder i én sesong. `id` i `show/[id]` kommer fra URL-en og kan være hva som helst når lenken er skrevet for hånd (deep link).
- **Beslutning:**
  - Sesonger og episoder vises i én `SectionList`. Sesongene er sammenleggbare og står nyeste først, og bare den nyeste er åpen til brukeren trykker på en overskrift. Episodene står stigende innen en sesong. Serieinfoen er `ListHeaderComponent`, ikke en `ScrollView` rundt lista. Hvilke sesonger brukeren har åpnet eller lukket, er lokal tilstand i komponenten.
  - Serien (`useShow`) og episodene (`useShowEpisodes`) er to uavhengige spørringer, så serieinfoen vises selv om episodelista er treg eller feiler. Hver del har egen loading-, empty- og error-tilstand.
  - Episoderader viser bare nummer, navn og sendedato. Datoer vises som `DD.MM.ÅÅÅÅ` ved å stokke om delene av `YYYY-MM-DD`, uten `Date` eller `Intl`; valget av datobibliotek (F5) er ikke tatt.
  - `id` leses av `parseShowId`: bare et positivt heltall skrevet med sifre godtas. En ugyldig id vises som «ikke funnet» uten nettverkskall. «Prøv igjen» utelates når et nytt forsøk ikke kan hjelpe (`canRetry`: serien finnes ikke hos TVmaze).
  - *Neste sending* vises ikke i seriedetaljer i F2. Den krever datologikk (`airstamp`, manglende klokkeslett, strømmeslipp) som hører til F5.
- **Begrunnelse:** Alle sesonger åpne ville gitt opptil 9 520 rader å scrolle. `SectionList` er virtualisert og innebygd, og en sammenlagt sesong er en seksjon uten rader, så vi slipper å flate ut lista selv. En liste inni en `ScrollView` mister virtualiseringen, derfor ligger serieinfoen i listehodet. Nyeste sesong først gjør at den åpne sesongen alltid er øverst, uansett hvor mange sesonger serien har. To spørringer holder den lille serien adskilt fra den potensielt store episodelista. `Number()` og `parseInt` godtar `"12abc"`, `""` og `"1e3"`, så id-en parses strengt.
- **Konsekvenser:**
  - Hele episodelista ligger i Query-cachen (`gcTime` 5 minutter) mens den er i bruk. For de største seriene er det flere MB.
  - Timeouten på 8 sekunder (D-014) gjelder også lesing av svaret, og er ikke endret. Days of Our Lives (9 520 episoder) ble testet i Expo Go 2026-10-16, og brukeren rapporterte at hastigheten var fin. Det er ikke målt i millisekunder og gjelder bare brukerens nett, så et tregt mobilnett kan fortsatt gi timeout. Viser det seg at timeout eller parsing på Hermes er et problem, blir det en ny beslutning.
  - Verifisert under Node 2026-10-16: alle 9 520 episoder av Days of Our Lives passerer valideringen uten advarsler, og henting, parsing og validering tok ca. 0,4 sekunder. Tallet gjelder ikke Hermes eller mobilnett.
  - Spesialepisoder er fortsatt utelatt (D-015). Neste sending og dato-/tidsformatering avgjøres i F5.
  - Alternativer vurdert: alle sesonger åpne (enklest, men uegnet for lange serier), sesongvelger med én sesong om gangen (kompakt, men 59 valg i en rad er klønete og skjuler resten), `?embed=episodes` på serie-kallet (ett kall, men alt-eller-ingenting og endring i TVmaze-modulen), og å sende `Number(id)` rett til `getShow` (kompilerer, men gir et meningsløst kall for en ugyldig id).

## D-018: React Natives `Image` til bilder

- **Status:** Besluttet 2026-10-16
- **Kontekst:** Bildevalget sto åpent siden F0a. Søket (F2 steg 3) bruker React Natives `Image`, og seriedetaljene (steg 4) legger til én plakat. Ingen skjerm har ennå en lang liste med mange bilder.
- **Beslutning:** Appen bruker React Natives innebygde `Image`. `expo-image` brukes ikke nå.
- **Begrunnelse:** `Image` fungerer i Expo Go uten ny pakke og ga ingen innvendinger i manuell test. Det som ville gjort `expo-image` verdt det (mange plakater i lange lister, flimring, kontroll over cache), hører til Mine serier og Oversikt (F4/F5).
- **Konsekvenser:**
  - Ingen overgangsanimasjon eller plassholder mens bildet lastes, utover den grå boksen vi tegner selv. Cachen følger plattformens standard.
  - Revurderes hvis listene i F4/F5 med mange plakater flimrer eller laster bilder om igjen. `expo-image` virker i Expo Go (D-007), men er en ny pakke og krever en ny beslutning.
  - Alternativ vurdert: `expo-image` (bedre caching, overganger og plassholdere, men en ekstra avhengighet uten påvist behov).
