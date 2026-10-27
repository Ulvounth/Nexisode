# Beslutninger

Viktige arkitektur- og produktbeslutninger som fremtidige sesjoner må kjenne til. Trivielle kodevalg logges ikke.

Sist oppdatert: 2026-10-27 (D-033: kontosletting, F10 steg 5a; D-032: innstillinger, F10 steg 4; D-031: appnavnet Nexisode; D-030: veien til butikk, F10)

## Format

- Hver beslutning har ID (D-001 osv.), status og dato, og feltene Kontekst, Beslutning, Begrunnelse og Konsekvenser.
- Status: **Besluttet** eller **Erstattet av D-0xx**. Beslutninger slettes aldri; en ny beslutning som endrer en gammel, får egen ID, og den gamle markeres som erstattet.
- Nye beslutninger legges nederst. Valg som ikke er tatt ennå, står i «Åpne beslutninger» og flyttes hit når de avgjøres.
- Ikke ta et åpent valg i stillhet i en kodeoppgave. Diskuter det med brukeren først.

## Åpne beslutninger

Anbefalingene er forslag, ikke avgjort.

| Avgjøres før | Spørsmål | Anbefaling |
|---|---|---|
| Varsler | Lokale planlagte varsler eller server-push | Avgjøres når vi kommer dit. Lokale varsler krever ingen backend. Push krever TVmaze-synk, cron, push-tokens og development build. |
| Publisering (F10) | Delvis avgjort i D-030, D-031 og D-033 (2026-10-27; kontosletting er en databasefunksjon, D-033): begge butikkene, passord pluss kode for registrering og glemt passord, innstillinger bak tannhjul, ingen språkvelger, personlig Google-konto, navnet Nexisode, Supabase Pro utsatt, domenet er et underdomene av andreasulvund.no, pakkenavnet er no.andreasulvund.nexisode. Åpent: iOS bundle-ID, søk etter lignende navn og i butikkene for Nexisode (TMview ga ingen treff på selve navnet), når Supabase Pro skal tas, EAS eller Mac for iOS-bygg, SMTP-leverandør, sosial innlogging, TVmaze-lisensens (CC BY-SA) konsekvenser | Avgjøres i hvert sitt steg i «Steg i F10» i `ROADMAP.md`. |

Åpne produktspørsmål står i `PRODUCT.md`.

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

## D-019: Innlogging med e-post og passord, øktlagring i SecureStore og Supabase-oppsett

- **Status:** Besluttet 2026-10-17
- **Kontekst:** F3 hadde åpne valg om innlogging, region, dev-miljø, øktlagring, typer og `.env`. Anbefalingen var først e-post med engangskode. Under oppsettet 2026-10-17 viste dashboardet at e-postmalene ikke kan redigeres med den innebygde e-posttjenesten («Set up custom SMTP to edit templates»). Standardmalen har bare en lenke og ingen `{{ .Token }}`, så appen får ingen kode. Supabases dokumentasjon regner dessuten engangskode og magic link som produksjonsbruk som krever egen SMTP. Den innebygde tjenesten sender bare til teammedlemmer og maks 2 e-poster i timen. Antakelsen om at SMTP først trengs når andre brukere slipper til, var derfor feil.
- **Beslutning:**
  - **Innlogging:** e-post og passord (`signInWithPassword`). Appen har ingen registreringsskjerm. Kontoen opprettes i Supabase-dashboardet (Authentication → Users → Add user, med Auto Confirm), og «Allow new users to sign up» skrus av. Innlogging og utlogging bor i fanen «Mine serier». Søk og seriedetaljer krever ikke innlogging.
  - **Supabase-oppsett:** ett hostet prosjekt i en EU-region (kan ikke endres senere) og Supabase CLI som pinnet devDependency, kjørt med `npx supabase`. `supabase init` er gjort. `login` og `link` venter til F4, siden F3 ikke har migrasjoner. Ingen lokal Docker-stack. Eget produksjonsprosjekt er en ny beslutning før publisering.
  - **Dashboard-innstillinger som ikke ligger i repoet:** «Enable Data API» på. «Automatically expose new tables» av, så hver migrasjon gir tilgang eksplisitt med `grant ... to authenticated` (aldri til `anon`); mangler en `grant`, svarer API-et `42501 permission denied`. «Enable automatic RLS» på som sikkerhetsbrems; migrasjonene slår fortsatt på RLS selv (D-006). Brukeren bekreftet 2026-10-17 at anbefalingene ble fulgt ved opprettelsen av prosjektet.
  - **Øktlagring:** `expo-secure-store` alene (Keychain og Keystore), med økten delt i biter på høyst 1800 byte over flere nøkler (`src/supabase/secureStorage.ts`) og `WHEN_UNLOCKED_THIS_DEVICE_ONLY`, så økten ikke følger med sikkerhetskopier til en annen enhet. Ingen egen kryptokode. Adapteren kjører én operasjon om gangen, og en teller (`7`, eller `w7` mens en skriving pågår) sier alltid hvor mange biter som kan finnes.
  - **Klienten** lages ved første kall til `getSupabase()`, ikke når modulen importeres, så en feil i `.env` blir en feil skjermene kan håndtere i stedet for en krasj mens appen lastes.
  - **Miljøvariabler:** `EXPO_PUBLIC_SUPABASE_URL` og `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` i `.env` (aldri committet), og `.env.example` uten verdier. Klienten godtar bare en https-URL og en `sb_publishable_`-nøkkel.
  - **Genererte databasetyper** utsettes til F4, siden F3 ikke har tabeller.
- **Begrunnelse:** Passordinnlogging sender ingen e-post, så den innebygde tjenesten holder. Med én bruker og stengt registrering er angrepsflaten liten. SecureStore alene er kryptert av operativsystemet, er én Expo-pakke som følger med Expo Go (D-007) og krever ingen egen kryptokode. Supabases `LargeSecureStore` trenger `aes-js` (sist publisert 2023), AsyncStorage og `react-native-get-random-values`, som ikke står på Expos liste over moduler som følger med SDK 58 (`bundledNativeModules.json`), så den er ikke sikret å virke i Expo Go. Expo-guidens `expo-sqlite` localStorage lagrer økten ukryptert. Å skru av automatisk eksponering av nye tabeller samsvarer med D-006 og blir Supabases standard for nye prosjekter fra 2026-05-30 og for alle eksisterende fra 2026-10-30. Eldre `anon`-nøkler avvises fordi de ikke kan skilles fra `service_role` uten å dekode nøkkelen, og fordi Supabase avvikler dem. `CLAUDE.md` sier hva som får ligge i bundelen («publishable/anon-nøkkel»), ikke at begge må godtas. `supabase-js` 2.118 bruker ingen lås rundt lagringen som standard og leser økten på hvert REST-kall, så adapteren kjører én operasjon om gangen: en lesing kan ellers se en halvskrevet verdi og gi et kall uten brukerens token, som RLS besvarer med en tom liste uten feilmelding. `getSupabase()` er lat fordi Expo Router laster alle ruter ved oppstart i produksjon, så en kast ved import ville felt hele appen.
- **Konsekvenser:**
  - Før offentlig publisering trengs registrering i appen, e-postbekreftelse, passordreset og egen SMTP, eventuelt et bytte til engangskode. Det blir en ny beslutning.
  - Glemt passord kan bare nullstilles i dashboardet. Supabases standardkrav til passord er minst 6 tegn, så bruk et langt passord.
  - En avbrutt skriving gir «ingen økt», og brukeren logger inn på nytt; det gamle innholdet er da tapt. Ingen biter blir liggende igjen etter utlogging, siden telleren alltid sier hvor mange som kan finnes, og en ulesbar teller regnes som 100. Køen og `w`-markøren kom til etter code review 2026-10-17.
  - Adapteren er egen kode å vedlikeholde (ca. 150 linjer, pluss tester), og ikke mønsteret Supabase dokumenterer. Den er testet mot en minnebasert erstatning i Jest, og på Android i Expo Go 2026-10-17 bestod økten da appen ble lukket og åpnet igjen; iOS er ikke prøvd. Hvis en fremtidig `supabase-js` tar i bruk en lås rundt lagringen, er køen overflødig men ufarlig.
  - Skjermer og hooks må kalle `getSupabase()` inne i en funksjon eller effekt, ikke på modulnivå. Kallet kaster hvis `.env` er feil.
  - `supabase/config.toml` styrer den lokale stacken, som vi ikke bruker. Registrering og automatisk eksponering av nye tabeller er skrudd av i filen, som i det hostede prosjektet. Kjør aldri `supabase config push` uten `supabase config diff` først: den overskriver hostede auth- og API-innstillinger med filen, blant annet `site_url`, som peker på `http://127.0.0.1:3000`.
  - `npx expo install expo-secure-store` la config-pluginen `expo-secure-store` i `app.json`.
  - Utlogging bruker `scope: 'local'` (lagt til 2026-10-17, F3 steg 2). Supabases standard, `global`, logger ut alle enheter, og Supabase anbefaler `local` for en «Logg ut»-knapp. Er nettet borte, fjerner `supabase-js` økten fra enheten likevel, men refresh-tokenet blir ikke tilbakekalt på serveren.
  - Hver skjerm som trenger økten, kaller `useSession()` og får sin egen lytter; det er ingen provider (2026-10-17). Det er det enkleste mens bare Mine serier bruker den. Prisen er at hver ny lytter gir nye lesinger fra SecureStore og starter i `loading`. Trenger F4 økten flere steder, bytt til en kontekst i rotlayouten. *(Erstattet av D-020 og gjennomført 2026-10-19: `SessionProvider` i rotlayouten har nå den ene lytteren.)*
  - Alternativer vurdert: engangskode (krever SMTP), magic link (deep link og tillatt redirect-URL, upålitelig i Expo Go, krever også SMTP), `LargeSecureStore`, `expo-sqlite` localStorage, AsyncStorage, og en lokal Docker-stack ved siden av det hostede prosjektet.

## D-020: Fulgte serier lagres som bare TVmaze-ID, datalag i `src/supabase/` og økt i kontekst

- **Status:** Besluttet 2026-10-17
- **Kontekst:** F4 er første fase med brukerdata. Valgene var hva en rad i «fulgte serier» skal inneholde, hvor databasekoden bor, og hvordan flere skjermer får tak i innloggingsstatus (D-019 og `ARCHITECTURE.md` varslet en kontekst hvis F4 trengte økten flere steder).
- **Beslutning:**
  - Tabellen `public.followed_shows` har primærnøkkel `(user_id, tvmaze_show_id)` og `created_at`. Den lagrer bare TVmaze-ID-en, ikke navn eller bilde. `user_id` har `default auth.uid()`, så klienten sender bare ID-en og kan ikke velge en annen bruker. RLS er på i samme migrasjon. `authenticated` har `select`, `insert` og `delete` (ingen `update`, siden en rad ikke har noe å endre), og `anon` har ingenting. Alle tre policyene er `to authenticated` med `(select auth.uid()) = user_id`.
  - Databasekoden ligger i `src/supabase/` (ny fil for fulgte serier) og eksporteres via `@/supabase`. Feil fra datalaget får en egen feilklasse med `kind`, parallelt med `SupabaseAuthError`.
  - Innloggingsstatus flyttes til en kontekst i rotlayouten. `useSession()` beholder signaturen, men leser fra en provider med én lytter.
  - Query-nøkler for brukerdata inneholder bruker-id, så neste innloggede bruker aldri kan se forrige brukers cachede liste.
  - Databasetyper genereres med `npx supabase gen types typescript --linked --schema public` til `src/supabase/database.types.ts`, og filen sjekkes inn i repoet (utsatt fra F3, D-019). Filen er generert og redigeres aldri for hånd; ESLint ignorerer den, så en ny generering gir en diff med bare skjemaendringene. Den genereres på nytt etter hver migrasjon.
- **Begrunnelse:** Bare ID gir det enkleste skjemaet og alltid ferske data, og F5 må uansett hente seriedata per fulgt serie. Navn og bilde kan legges til senere med en additiv migrasjon. Ett datalag i den eksisterende modulen gjenbruker klienten og feilmønsteret fra `auth.ts`. Seriedetaljer ligger utenfor fanene og trenger brukeren til «Følg»-knappen; med en hook per skjerm ville knappen vist en lastetilstand hver gang skjermen åpnes.
- **Konsekvenser:**
  - Mine serier henter hver fulgt serie fra TVmaze (`getShow`, ett kall per serie). TVmaze tillater 20 kall per 10 sekunder, og modulen prøver bare tre ganger (D-014), så en lang liste kan gi 429 hvis alle kallene går samtidig. Antall samtidige kall må begrenses; hvordan, avgjøres sammen med datahentingen i F5.
  - Å legge til `update` senere krever en ny migrasjon med både `grant` og policy.
  - Genererte typer kan gå ut av synk hvis noen glemmer å generere dem på nytt etter en migrasjon. Typesjekken fanger det først når koden bruker en kolonne som mangler.
  - Alternativ vurdert: lagre navn og bilde-URL i raden (rask liste uten TVmaze-kall, men foreldede data og at klienten skriver TVmaze-avledet tekst til databasen).

## D-021: Episodeoversikten henter hele episodelister, TVmaze-modulen begrenser kallene, og datoer regnes med `Date` i enhetens tidssone

- **Status:** Besluttet 2026-10-19
- **Kontekst:** F5 er første fase som trenger episoder for alle fulgte serier. Tre ting sto åpne: hvordan episodene hentes (D-017 og D-020 utsatte det hit), hvordan kallene mot TVmaze holdes under grensen (D-020 utsatte den ekte begrenseren hit), og hvordan datoer og klokkeslett regnes (tidligere anbefaling: `Intl` med små hjelpefunksjoner). TVmazes dokumentasjon (sjekket 2026-10-19) lover «at least 20 calls every 10 seconds per IP» og 429 ved overskridelse, og nevner ingen `Retry-After`. Produktreglene for oversikten er avgjort med brukeren og står i `PRODUCT.md` («Episodeoversikten»).
- **Beslutning:**
  - **Henting:** `getShowEpisodes` per fulgt serie, med den eksisterende Query-nøkkelen `['shows', id, 'episodes']`. Oversikten og seriedetaljer deler dermed cache. Ingen endring i TVmaze-modulens offentlige API.
  - **Rate-begrenser:** i TVmaze-modulen, som eier alt som gjelder TVmazes grenser (D-014). Høyst 15 kall per 10 sekunder, glidende vindu, først inn først ut. Alle forsøk går gjennom den, også retries. Plassen hentes før 8 sekunders-timeouten starter, så tid i køen ikke gir timeout. Et kall som avbrytes mens det står i køen, forlater den.
  - **Dato og tid:** `Date` med lokale gettere (enhetens tidssone), og faste norske ukedagsnavn. Ingen `Intl` og intet datobibliotek. Dager er strenger på formen `YYYY-MM-DD`, og ± dager regnes med `Date.UTC`, så sommertid ikke flytter dager. Dagregelen står i `PRODUCT.md`.
  - **Strømmeslipp:** flere episoder av samme serie samme dag vises som én rad.
  - **Ikke gjort:** prioritet for interaktive kall (søk, seriedetaljer) foran oversiktens kall. Køen er første inn først ut.
- **Begrunnelse:** Hele episodelister er den eneste kilden som gir strømmeslipp og daglige serier. `nextepisode` gir bare én episode, og dokumentasjonen bekrefter ikke at `previousepisode` kan embeddes. Schedule-endepunktene er per dag og land (`/schedule/web` per dag), og `/schedule/full` er «several MB» for alle serier, ikke bare våre. Begrenseren hører hjemme i modulen, ikke i Query eller skjermene, for å være samme sted som retry (D-014): da kan den testes uten React, og det finnes ett sted som vet hva TVmaze tåler. 15 og ikke 20 gir margin til andre enheter på samme IP, siden grensen er per IP og vi ikke ser dem. Enhetens lokale dag er det brukeren mener med «i dag», og vi trenger ikke andre tidssoner, så `Date` er nok. Bruker vi ikke `Intl`, slipper vi å avhenge av at norsk språkdata finnes på alle enheter (ikke undersøkt).
- **Konsekvenser:**
  - Første lasting er **to kall per fulgt serie**, ikke ett: `getShowEpisodes` for episodene og `getShow` for navn og plakat til raden, siden episodelisten ikke bærer serien (rettet 2026-10-20 da hooken ble bygget; opprinnelig sto «ett kall per fulgt serie»). Med begrenseren på 15 kall per 10 sekunder tar 30 serier uten noe i cachen ca. 30 sekunder å laste fullt (60 kall). En serie som allerede ligger i cachen (åpnet i seriedetaljer eller vist i Mine serier), hentes ikke på nytt, og spørringene ligger parvis (serie, så episoder) så de første radene blir ferdige tidlig. Merkes det på enhet, er `?embed=episodes` på serie-kallet et åpent alternativ (begge deler i ett kall), men det krever en ny funksjon i TVmaze-modulen og at ett svar skrives til to Query-nøkler; D-017 avviste det for seriedetaljer (alt-eller-ingenting, og endring i modulen). Ikke besluttet. Lange serier er store (opptil 4,6 MB utpakket, D-017), og alle fulgte serier ligger i cachen samtidig mens oversikten er i bruk (`gcTime` 5 minutter). Er dette et problem på en ekte enhet, blir det en ny beslutning.
  - Køen er første inn først ut, så et søk rett etter oppstart kan vente bak oversiktens kall: med 30 serier opptil ca. 10 sekunder de første sekundene. Prioritet bygges bare hvis det merkes i praksis.
  - Begrenseren er per appinstans. Flere enheter på samme IP kan fortsatt til sammen gå over TVmazes grense, og 429 håndteres da som før (D-014).
  - Skifter brukeren tidssone (reiser), flytter episoder seg mellom dagene i oversikten. Det er ønsket.
  - Datologikken testes mot flere tidssoner (Oslo, Los Angeles og Auckland). Avgjort 2026-10-19 da testene ble skrevet: `process.env.TZ` i en testfil virker ikke (Jest gir testen en kopi av `process`; verifisert på Windows), og `globalSetup` ville gitt én sone for alle tester. Et lite eget Jest-miljø (`jest/timeZoneEnvironment.js`, bygd på miljøet `jest-expo`-presettet selv bruker; ingen ny pakke i `package.json`) setter sonen per testfil via `@jest-environment-options`. Det setter sonen tilbake ved navn etter hver fil, siden `delete process.env.TZ` ikke gjenoppretter maskinens sone på Windows. Se «Datologikk» i `ARCHITECTURE.md`.
  - Spesialepisoder er fortsatt utelatt (D-015).
  - Alternativer vurdert: `nextepisode`/`previousepisode` per serie (små svar, men mister strømmeslipp og daglige serier), schedule-endepunktene (feil form for «mine serier»), begrensning i Query (`QueryClient` har ingen innebygd rate-begrenser, og retries i modulen ville gått utenom den), `Intl` for datoer (kortere kode, men avhengig av språkdata på enheten), og et datobibliotek (ny pakke uten påvist behov).

## D-022: Oversikten oppdateres ved å hente det som har feilet eller er gammelt, og regnes på nytt når fanen får fokus

- **Status:** Besluttet 2026-10-20. Revidert samme dag etter code review av steg 5b: «Prøv igjen» og dra-for-å-oppdatere gjør ikke lenger det samme, en mislykket oppdatering skjules ikke, og «publisert» krever at alle episodene i raden er ute (se under).
- **Kontekst:** Code review av oversikten (F5 steg 4 og 5a) pekte på tre ting som ikke hadde noe svar: oversikten hadde ingen «Prøv igjen» eller dra-for-å-oppdatere (er alle serier feilet, er skjermen en blindvei), en fane som står åpen blir foreldet siden fokus ikke er koblet til Query (D-016), og en rad i *I dag* sier ikke om episoden allerede er ute. TVmaze cacher svar i 60 minutter (D-003), og D-021 begrenser oss til 15 kall per 10 sekunder.
- **Beslutning:**
  - **Dra-for-å-oppdatere** henter på nytt det som er foreldet: det som har feilet eller er eldre enn `staleTime` (en time). **«Prøv igjen»** henter bare det som står i feil. Begge er ett `refetchQueries` med en `predicate` over spørringene til de fulgte seriene. En henting som allerede pågår, avbrytes ikke (`cancelRefetch: false`). Lista over fulgte serier (Supabase) hentes ikke av dette; den hentes når oversikten monteres og endres av appen selv.
  - **En oppdatering som feiler på serier som har data, meldes.** Oversikten legger data foran feil (`ARCHITECTURE.md`), så uten dette ville en mislykket oppdatering sett ut som en vellykket en. Hentefunksjonene returnerer feilene fra spørringene de selv ba om, og oversikten viser «Kunne ikke oppdatere …» med «Prøv igjen».
  - **Dra ned virker i alle tilstander,** også når det ikke er noe å liste. Tilstandene uten rader ligger inni lista (`ListEmptyComponent`).
  - Fokus kobles ikke til Query. I stedet leser `FollowedOverview` klokka på nytt når skjermen får fokus (`useFocusEffect` fra `expo-router`, ingen ny pakke), men bare hvis forrige lesing er et minutt gammel eller på en annen dag, og når dagen har skiftet ved en rendering, og bygger oversikten på nytt for den. `focusManager` og `onlineManager` settes fortsatt ikke opp (D-016). `AppState` (appen kommer tilbake i forgrunnen) var ikke med; D-024 la det til.
  - Rader i *I dag* får « · publisert» når alle episodene i raden er ute (`isPublishedToday`), med klokka fra samme lesing. Rader i de to andre seksjonene har ingen markering, siden seksjonen sier det.
- **Begrunnelse:** En tvunget henting innenfor timen gir samme data fra TVmaze, men koster to kall per serie gjennom begrenseren (60 kall, ca. 30 sekunder for 30 serier) og får skjermen til å se ut som den laster for ingenting. «Det som er gammelt eller feilet» er det brukeren faktisk ber om ved å dra ned. «Prøv igjen» er for noen få serier brukeren venter på, og skal ikke stå bak alle gamle serier i køen (første utkast lot de to gjøre det samme; code review viste at en fane som har stått åpen i over en time da ville køet opp til 60 kall foran de få som feilet). «Alle episodene» og ikke «den første» fordi en dobbeltepisode eller en sesongslipp med flere klokkeslett ellers påstår mer enn det som er sant. Å koble fokus til Query ville hentet alt som er gammelt hver gang man bytter fane, og er en større endring enn problemet krever. Klokka er det som gjør oversikten foreldet (dag, «I dag», «publisert»), ikke dataene, og den kan leses på nytt uten nett.
- **Konsekvenser:**
  - Dra-for-å-oppdatere innenfor timen gjør ingenting synlig (indikatoren går av med en gang), siden alt er ferskt. Det er ment.
  - Meldingen «Kunne ikke oppdatere» står til neste henting starter. Skulle serien bli hentet på nytt av noe annet i mellomtiden, står meldingen igjen til da. Det er akseptert.
  - En skjerm som står urørt over midnatt eller forbi klokkeslettet til en episode, viser gammel dag eller mangler « · publisert» til noe får den til å rendre. Fokus er navigasjonens: å komme tilbake fra en annen app gir ikke fokus. Vurderes i F7 sammen med minutt-tikket for *Neste sending* (`AppState` er gjort i D-024; minutt-tikket er ikke bygget).
  - En episode som slippes mens appen står åpen, dukker opp først når TVmaze-dataene er over en time gamle og noe henter dem på nytt (dra-for-å-oppdatere eller ny montering).
  - Alternativer vurdert: tvungen henting av alt (flest kall, ingen nytte innenfor TVmazes cache), å koble `focusManager` til navigasjonens fokus (global endring for en skjerm), `AppState` nå (flere flater å teste, kan vente til F7), og å merke *I dag*-rader ved å dempe de publiserte (utseende i stedet for tekst; ordlyd og utseende er brukerens valg, og teksten er enklest å bytte).

## D-023: Sette episoder lagres som én rad per episode, historikken beholdes, og bare publiserte episoder kan markeres

- **Status:** Besluttet 2026-10-21. Tre av valgene er svar fra brukeren (*Neste å se*, hvor den vises, og historikken); resten er forslag brukeren så før beslutningen og ikke innvendte mot. Det som ikke er avgjort, står sist under Konsekvenser. Valget om at markeringen venter på databasen ble tatt med brukeren 2026-10-22 (F6 steg 5), og valget om serier man ikke følger samme dag (F6 steg 6).
- **Kontekst:** F6 er første fase der brukeren skriver episodedata. Det åpne produktspørsmålet i `PRODUCT.md` (skal *Neste å se* bare peke på publiserte episoder?) måtte avgjøres, og skjemaet måtte velges. Supabase gir høyst 1000 rader per spørring (se `followedShows.ts`), og en lang serie kan ha tusenvis av episoder (D-017).
- **Beslutning:**
  - ***Neste å se*** er første episode i serien, i TVmazes rekkefølge, som er publisert og ikke markert som sett. Finnes ingen, har serien ingen *Neste å se*, og *Neste sending* sier hva som kommer. (Brukerens svar.)
  - **Visning i F6:** bare i seriedetaljer, ved siden av episodelisten og *Neste sending*. Ikke i Oversikt, ikke på radene i Mine serier, og ikke markering fra oversikten. (Brukerens svar.)
  - **Markering krever innlogging, ikke at man følger serien** (avgjort 2026-10-22; brukeren svarte «bare gjør som du anbefaler» på denne anbefalingen). Innlogget kan man markere episoder i alle serier, og *Neste å se* vises for alle. Utlogget vises ingen markering, bare en tekst om å logge inn. Begrunnelse: man kan hoppe inn midt i en serie før man følger den, historikken beholdes uansett for serier man ikke følger, og skjermen slipper en sjekk mot lista over fulgte serier.
  - **Tabell:** `public.watched_episodes` med `user_id` (`default auth.uid()`, fremmednøkkel til `auth.users` med `on delete cascade`), `tvmaze_episode_id` og `tvmaze_show_id` (begge `integer` og `> 0`) og `created_at`. Primærnøkkel `(user_id, tvmaze_episode_id)`. RLS er på i samme migrasjon, `authenticated` har `select`, `insert` og `delete` (ingen `update`), og policyene er de samme som for `followed_shows` (D-020).
  - **Historikken beholdes** når brukeren slutter å følge en serie: ingen fremmednøkkel mot `followed_shows`. Følger man serien igjen, er fremdriften der. Den slettes med kontoen. (Brukerens svar.)
  - **Én rad per sett episode.** «Marker til og med denne» setter inn alle publiserte episoder fra starten av listen og til og med denne i én innsetting som ignorerer de som allerede er sett. Usett er sletting av én rad.
  - **Bare publiserte episoder kan markeres** (`airingOf` gir en dato og `isPublished` er sann, som i F5). «Til og med denne» tar bare med publiserte episoder.
  - **Markeringen venter på databasen** (avgjort med brukeren 2026-10-22): cachen og skjermen endres først når databasen har bekreftet, som «Følg» (D-020), ikke optimistisk. Feiler kallet, er alt som før og en feilmelding vises, så det er ingenting å rulle tilbake. Query-nøkkelen har bruker-id og serie-id.
  - **Datalaget henter i sider** (høyst 1000 per spørring) og gir bare episode-ID-er, som `listFollowedShowIds`. Listen hentes per serie (`listWatchedEpisodeIds(showId)`), ikke for hele brukeren, siden seriedetaljer er eneste sted som trenger den i F6 (valgt i steg 3). Skal Oversikt vise *Neste å se* senere, trengs en ny funksjon.
- **Begrunnelse:** Én rad per episode kan uttrykke at man hoppet over en episode og at én episode settes tilbake til usett, og skjemaet er det samme mønsteret som `followed_shows`. Et «sett til og med»-punkt per serie er enklere å lagre, men kan ikke gjøre noen av delene. `tvmaze_show_id` er ikke nødvendig for appen (episode-ID-er er unike hos TVmaze), men uten den kan man ikke spørre eller slette per serie i SQL, og den kan ikke fylles inn i etterkant uten å hente alle seriene fra TVmaze. Bare publiserte episoder fordi en framtidig episode ikke kan være sett, og fordi *Neste å se* ellers ville pekt på noe som ikke finnes ennå. Å beholde historikken unngår at et utilsiktet trykk på «Slutt å følge» sletter fremdriften.
- **Konsekvenser:**
  - «Til og med denne» på en lang serie gir mange rader i én innsetting (opptil flere tusen for de lengste såpeseriene). Akseptert for personlig bruk; måles ikke på forhånd.
  - Klienten sender begge ID-ene, og databasen sjekker ikke at episoden hører til serien. Feil verdi rammer bare brukerens egne rader.
  - Rader for serier brukeren ikke lenger følger, blir liggende. Appen leser dem når serien åpnes i seriedetaljer, også uten at serien følges (se over).
  - Bevegelsene i seriedetaljer er mitt forslag, ikke avklart på forhånd: trykk på sirkelen markerer eller setter tilbake én episode, og hold inne på en episode markerer alle til og med den, etter en bekreftelse. De kan byttes uten å røre lagrings- og Query-laget. Brukeren prøvde dem i Expo Go 2026-10-22 («alt fungerer og sirkelen er bra»); «hold inne», bekreftelsen og ordlyden ble ikke kommentert.
  - Hvert trykk venter på nettverket. «Til og med denne» på en lang serie er én forespørsel med opptil flere tusen rader og kan ta merkbar tid (ikke målt). Brukeren meldte ingen problemer med tregheten i håndtesten 2026-10-22 (tiden er fortsatt ikke målt; en lang serie er rapportert prøvd, uten detaljer). Merkes det for tregt, er alternativet å oppdatere med en gang og hente lista på nytt fra databasen ved feil; det er mer kode, og en markering kan da hoppe tilbake først etter lang tid uten nett. Byttet gjøres i Query-laget (`setWatchedOptions`), ikke i skjermene.
  - Alternativer vurdert: å oppdatere med en gang og rulle tilbake ved feil (raskere å krysse av mange episoder, men mer kode og en markering som kan hoppe tilbake etter lang tid uten nett), et «sett til og med»-punkt per serie (en rad per serie, men ingen hopp over episoder og ingen usett per episode), fremmednøkkel mot `followed_shows` med cascade (ryddig, men sletter fremdriften), og bare `tvmaze_episode_id` uten serie-ID (smalere rad, men kan ikke fylles ut senere).

## D-024: Klokka leses på nytt når appen kommer tilbake i forgrunnen

- **Status:** Besluttet 2026-10-22. Utvider D-022, som lot `AppState` vente til F7. Brukeren valgte dette som F7 steg 1, og omfanget («bare klokka») blant to alternativer.
- **Kontekst:** Fokus er navigasjonens: en skjerm beholder fokus mens appen ligger i bakgrunnen. Står Oversikt eller seriedetaljer åpen over natten, viser de derfor gammel dag, gamle « · publisert»-merker og ingen sirkel på en episode som er kommet ut, til noe får skjermen til å rendre (D-022).
- **Beslutning:**
  - `useOnAppActive(callback)` (`src/components/`) kaller `callback` hver gang `AppState` blir `active`.
  - `useNowOnFocus` (oversikten) leser klokka også da, med samme regel som ved fokus (`freshNow`: bare hvis forrige lesing er et minutt gammel eller på en annen dag).
  - `ShowEpisodeList` teller returene i state og tar tallet med i `extraData` til listen, sammen med `watching` i ett memoisert objekt. Komponenten rendres da på nytt, så *Neste sending* og *Neste å se* (som leser klokka ved hver rendering) følger med, og radene tegnes på nytt med ny klokke.
  - Dataene hentes **ikke** på nytt, og Querys `focusManager` kobles ikke til `AppState`. Dra-for-å-oppdatere gjelder som før.
- **Begrunnelse:** Det er den vanligste daglige feilen (åpne appen om morgenen etter at den har stått natten over), og rettelsen trenger ingen ny pakke. `focusManager` er en global endring: alle foreldede spørringer ville hentes ved hver retur, D-016 satte det bevisst ikke opp, og det gir flere TVmaze-kall mot rate-begrenseren. Om det skal gjøres, er et eget valg.
- **Konsekvenser:**
  - Dataene kan fortsatt være over en time gamle etter retur: en episode som er lagt til hos TVmaze i mellomtiden, vises først etter dra-for-å-oppdatere. Det samme gjelder lista i Mine serier.
  - Et minutt-tikk er ikke bygget: en skjerm som står urørt i forgrunnen forbi midnatt eller et sendetidspunkt, er fortsatt gammel til noe rendrer den.
  - Hver retur rendrer `ShowEpisodeList` på nytt og tegner radene i vinduet på nytt (billig, ikke målt). Oversikten bygges på nytt bare når `freshNow` slipper det gjennom.
  - Hooken og skjermene har ingen automatiske tester (ingen renderer); `freshNow` er testet.
  - `AppState` brukes ellers bare i Supabase-klienten (auto-refresh av token).
- **Alternativer vurdert:** å koble `focusManager` til `AppState` (se over), og et minutt-tikk (flere rendringer og et intervall som må stoppes i bakgrunnen, for en feil som sjelden treffer).

## D-025: Appnavnet EpisodeHub beholdes midlertidig, med Android-pakkenavnet `no.andreasulvund.episodehub`

- **Status:** Besluttet 2026-10-22 (F8 steg 1). Brukeren sa at «episodehub» er ledig (sjekket av brukeren, ikke sagt hvor) og at deep link-schemet beholdes «enn så lenge». Pakkenavnet er mitt forslag etter at brukeren spurte hva jeg anbefalte; brukeren har ikke bekreftet det eksplisitt. **Erstattet av D-031 (2026-10-27): visningsnavn, `slug`, `scheme` og pakkenavn er byttet til Nexisode, `nexisode` og `no.andreasulvund.nexisode`.**
- **Kontekst:** Appen skal bli internasjonal (`PRODUCT.md`), så norske navn falt bort. Brukeren fikk en liste med alternativer (Cue, Pilot, Slate, Seen, Tuned, Airtime, og EpisodeHub); Neste falt bort fordi Neste Oyj er et stort finsk drivstoffselskap. Ingen av navnene er varemerkesjekket av Claude.
- **Beslutning:**
  - **Visningsnavn** (`name`), **`slug`** og **`scheme`** er uendret: `EpisodeHub`, `episodehub` og `episodehub`.
  - **Android-pakkenavn** (`android.package` i `app.json`): `no.andreasulvund.episodehub`, reversert fra brukerens eget domene `andreasulvund.no`.
  - **iOS bundle-ID** settes ikke nå. Det avgjøres før en iOS-build eller publisering, og kan da bli samme streng.
- **Begrunnelse:** Navnet koster ingenting å beholde, fungerer på engelsk, og 10 tegn er ikke for langt. Svakheten er at det er generisk og beskrivende («episode» og «hub»): lite særegent i butikken og svakt som varemerke. Det er likevel uproblematisk nå, siden visningsnavnet kan byttes når som helst, også etter publisering, og siden `slug`, `scheme` og pakkenavn ikke trenger å likne på det. Pakkenavnet følger konvensjonen med et domene brukeren eier. Et pakkenavn bygget på et domene man ikke eier (f.eks. `com.episodehub.app`) kan kollidere med andre.
- **Konsekvenser:**
  - Pakkenavnet kan endres fritt til appen publiseres i Google Play, og kan ikke endres etterpå. Det inneholder brukerens fulle navn og er synlig i Play-lenken. Skulle appen få en bedrift eller et annet utgiverledd, må pakkenavnet byttes før publisering.
  - Navnet er ikke varemerkesjekket. Før butikk bør brukeren sjekke Patentstyret, TMview, WIPO og USPTO (se `ROADMAP.md`, «Før offentlig publisering»).
  - Byttes visningsnavnet senere, endres bare `name` i `app.json` og ikonet. Logoen i F8 steg 2 tegnes derfor som et symbol som fungerer uten tekst.
  - Ingen kode i `src/` bruker navnet eller schemet, så ingenting annet må endres ved et bytte. Schemet brukes bare av Expo Router til deep links, og ingen innloggingsflyt er avhengig av det (D-019).
- **Alternativer vurdert:** å bytte navn nå til Cue, Pilot eller et annet kort navn (bedre i butikken, men et valg som ikke haster for en APK på egen telefon), pakkenavn uten brukerens navn (`com.episodehub.app`, men bygget på et domene brukeren ikke eier), og `scheme` og `slug` endret til et fremtidig navn nå (ingen gevinst før navnet er valgt).

## D-026: Designretning «rolig» med turkis aksent, lys og mørk modus etter telefonen, og logo 1

- **Status:** Besluttet 2026-10-22 (F8 steg 2). Brukerens svar: retning C («rolig»), men Oversikt «mer lik» retning B, og logo 1; mockupen fikk kommentaren «ser veldig bra ut». Det som er mine valg, er merket under. Kodestrukturen for temaet ble godkjent av brukeren 2026-10-22 («ja, gjør som du anbefaler») og står under Beslutning.
- **Kontekst:** Brukeren liker at appen er enkel å skjønne, men vil ha et mer moderne og finere utseende og ba om «noe i midten» mellom en mørk TV-app og noe lyst og luftig. Mockup med tre retninger (A myke kort, B plakat først, C rolig) og tre logoer ble laget som en privat side utenfor repoet (https://claude.ai/artifact/Sn7go7MLLV7kCWmEsNKXpG), med fiktive serier. Dagens tema (`src/theme.ts`) har seks faste farger, bare lys modus, og skriftstørrelser og avrundinger hardkodet i 13 komponenter.
- **Beslutning:**
  - **Grunnretning: C.** Turkis aksent, flate flater, tynne linjer, ingen kort rundt radene.
  - **Oversikt: radene som i B.** Plakat 52×74 med avrunding 10, serienavn 17/600, dag og klokkeslett i aksentfarge (med « · publisert» dempet), episoder dempet, skillelinje mellom radene, og seksjonstitlene (*I dag*, *Neste 7 dager*, *Nylig publisert*) som 20/700. Fanelinja er som i C. Denne kombinasjonen er ikke tegnet i mockupen.
  - **Seriedetaljer: som C.** Plakat 84×120 med avrunding 8, «Følg» som 48 høy knapp med avrunding 10, *Neste å se* og *Neste sending* side om side i én flate (`surface`, avrunding 12) med tynn skillelinje, sesongoverskrift med en linje etter seg, sett episode som utfylt aksentsirkel og *Neste å se*-episoden som sirkel med aksentkant.
  - **Mørk modus følger telefonen.** Ingen manuell bryter (manuelt temavalg er en senere idé).
  - **Paletter** (nøklene `bg`, `surface`, `text`, `muted`, `line`, `accent`, `onAccent`, `soft`, `error`; i dagens tema heter de `background`, `surface` (ny), `text`, `textMuted`, `border`, `primary`, `onAccent` (ny), `soft` (ny), `error`):

    | | bg | surface | text | muted | line | accent | onAccent | soft | error |
    |---|---|---|---|---|---|---|---|---|
    | Lys | `#FFFFFF` | `#F2F5F5` | `#0F1B1A` | `#52645F` | `#E3E9E8` | `#0F766E` | `#FFFFFF` | `#DDF1EE` | `#B91C1C` |
    | Mørk | `#0B1211` | `#131C1B` | `#E8F1EF` | `#93A8A5` | `#1F2B29` | `#5EEAD4` | `#0B1211` | `#12332F` | `#F87171` |

  - **Kontrast, regnet ut 2026-10-22 (WCAG, krav 4,5:1 for tekst):** lys: `text` mot `bg` 17,62 og mot `surface` 16,07; `muted` mot `bg` 6,27, mot `surface` 5,72 og mot `soft` 5,35; `accent` mot `bg` 5,47, mot `surface` 4,99 og mot `soft` 4,66; `onAccent` mot `accent` 5,47; `error` mot `bg` 6,47 og mot `surface` 5,90. Mørk: `text` mot `bg` 16,47 og mot `surface` 15,10; `muted` mot `bg` 7,56, mot `surface` 6,93 og mot `soft` 5,44; `accent` mot `bg` 12,80, mot `surface` 11,74 og mot `soft` 9,22; `onAccent` mot `accent` 12,80; `error` mot `bg` 6,85 og mot `surface` 6,28. `line` er bare dekor (skillelinjer og plakatplassholder) og er ikke regnet mot 3:1.
  - **Regler som følger av regnestykket:** `muted` og `accent` i lys modus er så vidt over grensen og skal ikke lysnes. Kanten på inputfelt bruker `muted` (minst 3:1), ikke `line` (som i F7 steg 2). `placeholderTextColor` er `muted` (den var satt til den gamle `textMuted` fra F2/F3, men ikke regnet ut; det er nå gjort, så punktet fra F7 steg 2 er lukket).
  - **Skriftskala** (mitt forslag, utledet fra mockupen), i px: 12 etikett (700, store bokstaver, 0,06 em), 13 liten, 14 sekundær, 15 brødtekst, 17 radtittel, 20 tittel. Systemskriften beholdes (ingen ny skrift og ingen ny pakke), og den skalerer med systemet som i dag.
  - **Avrunding** (mitt forslag): 8, 10 og 12 som over. Plakater i lister bruker 10, plakat i seriedetaljer 8, knapper 10 og flater 12.
  - **Logo: logo 1**, en fremdriftsring med en avspillingstrekant, tegnet som symbol uten tekst (navnet kan bli byttet, D-025). Fargen settes til `#0F766E` (aksenten i lys modus) som standard; det er mitt forslag, og den endelige fargen avgjøres i F8 steg 8 (ikon). **Steg 8 (2026-10-23):** `#0F766E` er brukt som bunnfarge i ikonet og som splash i lys modus, og `#5EEAD4` (aksenten i mørk modus) i mørk modus; brukeren har ikke kommentert fargen. PNG-ene lages av SVG-er i `assets/source/` (se «Ikon og splash» i `ARCHITECTURE.md`).
  - **Kodestruktur (F8 steg 3a):** `lightColors` og `darkColors` i `src/theme.ts`, `useTheme()` og `useThemedStyles()` i `src/useTheme.ts` (bygger på `useColorScheme()`, ingen provider for fargene), navigasjonen temas med `ThemeProvider` og `DefaultTheme` fra `expo-router` (`src/navigationTheme.ts`), og `userInterfaceStyle: "automatic"`. Hver komponent lager stilene sine med en `createStyles(colors)` på modulnivå. Radius og skriftskala blir konstanter først når komponentene bruker dem (steg 5–7), ikke på forhånd. Det gamle `colors`-objektet ble fjernet i steg 3b. En liten `Spinner` (aksentfarge) erstatter de 8 `ActivityIndicator`-ene, og `OverviewList` har en egen `RefreshControl` i aksent- og flatefarge. `expo-system-ui` (~58.0.6) er installert etter at brukeren sa ja: Expo skriver at Android i en development build ignorerer `userInterfaceStyle` uten den.
- **Begrunnelse:** C er den roligste og står nærmest «enkel å skjønne» som brukeren liker. B-radene gir Oversikt, som er skjermen man ser mest, større plakater og mer TV-følelse uten at hele appen blir mørk. Å la mørk modus følge telefonen koster ingen innstillinger og ingen ekstra lagring. Systemskriften holder pakkene uendret og passer med D-007. Logo 1 er den som tåler monokrom og små størrelser best: ringen og trekanten leser som «fremdrift» og «spill av» også i 32 px.
- **Konsekvenser:**
  - Alle komponenter som bruker `colors` (27 filer) må over til de to palettene i F8 steg 3, og Oversikt og Seriedetaljer bygges om til layouten over i steg 5–7. Plassholderfargen for plakater og skillelinjene bruker `line`.
  - Mockupen er ikke kode. Plakatene der er fargeflater; i appen er de bilder fra TVmaze. Kombinasjonen C-fanelinje og B-rader i Oversikt ses først i Expo Go.
  - Den uskarpe plakaten bak seriehodet i B (og en `blurRadius` på `Image`) tas ikke med.
  - Feilfargen i mørk modus (`#F87171`) og logofargen er mine valg som brukeren ikke har kommentert.
  - Mockupen ligger bare i en privat side utenfor repoet. Verdiene over er det som gjelder; siden er et visuelt referansepunkt.
- **Alternativer vurdert:** A (myke kort, indigo; tydelige seksjoner, men tyngre med kort rundt alt), B hele veien (oransje, uskarp plakat bak seriehodet; mest TV-følelse, men en hardkodet bakgrunn å vedlikeholde og mer komplisert), manuell lys og mørk bryter (krever lagring og en innstillingsskjerm), og logo 2 (episodeliste) og logo 3 (kalender med avspillingstrekant).

## D-027: Språk: et eget typet språklag med engelsk som grunnspråk, og `expo-localization`

- **Status:** Besluttet 2026-10-22 (F8 steg 4). Brukeren svarte «gå for det du anbefaler» og «greit ja» på at `expo-localization` installeres. 4a er bygget 2026-10-22 (språklaget, datoene og tekstene utenfor React; se «Språk» i `ARCHITECTURE.md`); 4b er bygget 2026-10-23 (tekstene i komponentene og skjermene, ca. 60 tekster i 27 filer; Claude skrev de engelske tekstene, og de er forslag).
- **Kontekst:** Appen skal bli internasjonal (`PRODUCT.md`). I dag er ca. 70 norske tekster skrevet direkte i omtrent 33 filer, og flere bygges utenfor React (`errorMessage`, `formatAiring`, `formatEpisode`, `showStatusLabel`, `followButtonTitle`, seksjonstitlene i Oversikt). Datoene er norske: `formatDate` bygger «DD.MM.YYYY» for hånd uten `Date` (så tidssoner ikke flytter dagen), ukedagene står i en liste, og «kl.» er hardkodet. Expos guide anbefaler `expo-localization` for telefonens språk og en egen pakke for oversettelser (eksempelet bruker `i18n-js`). Den sier at Android ikke nullstiller appen når systemspråket byttes, og at `Intl` finnes på alle plattformer med Hermes.
- **Beslutning:**
  - **Eget tynt språklag:** én ordbok per språk som typede objekter, `en` som grunnspråk og `nb` som oversettelse. `nb` må ha alle nøkler fra `en`, ellers feiler kompileringen. `t('nøkkel', verdier)` kan kalles fra vanlige funksjoner, ikke bare fra komponenter. Flertall via `Intl.PluralRules`.
  - **Én ny pakke:** `expo-localization`, som leser telefonens språkliste. Ingen oversettelsespakke.
  - **Språk:** første støttede språk i telefonens liste, ellers engelsk. `nb`, `nn` og `no` gir norsk. Språket leses på nytt når appen kommer tilbake i forgrunnen (`useOnAppActive`, D-024).
  - **Datoer og klokkeslett** med `Intl` på språk og region fra telefonen. Det tidssonesikre grepet i `formatDate` beholdes: det bygges ikke en `Date` av en ren dato i lokal tid.
  - **To omganger:** 4a er språklaget, datoformatene og tekstene som bygges utenfor React, med tester og de eksisterende testene som sjekker norske tekster oppdatert. 4b er tekstene i komponentene og skjermene.
  - **Utenfor:** manuell språkvelger i appen, flere språk enn engelsk og norsk, og oversettelse av innhold fra TVmaze (beskrivelser, episodenavn og sjangre står på originalspråket).
- **Begrunnelse:** To språk og ca. 70 tekster er lite nok til at et eget lag er kort å lese og vedlikeholde (omtrent 60 linjer pluss tester), i tråd med `CLAUDE.md` om få pakker og enkle løsninger. Typene fanger manglende oversettelser, noe `i18n-js` og `i18next` ikke gjør uten ekstra oppsett. `Intl.PluralRules` følger språkets egne flertallsregler. Alle kall er `t('nøkkel', verdier)`, så et bytte til en pakke senere er mekanisk.
- **Konsekvenser:**
  - Vi vedlikeholder lagret selv, og får ingen verktøy for oversettere (f.eks. eksport av ordbøker i et vanlig format). Hvor mange språk det kan vokse til før en pakke lønner seg, er ikke avgjort.
  - Datoformatet og ukedagene blir de `Intl` gir. På norsk gir det liten forbokstav på ukedagene. **Avgjort i 4a (Claudes valg, ikke spurt om):** stor forbokstav beholdes, siden datoen står først i en linje (`Fredag 23.10.2026`). Klokkeslettet følger språkets klokke: `08:05` med null på 24-timersspråk (`hourCycle: 'h23'`) og `8:05 PM` på amerikansk engelsk (endret etter code review: først ble det `08:05 PM`). At `Intl` virker som forventet i Hermes i denne appen, er ikke prøvd; Node har full ICU, og testene sier ingenting om Android.
  - `supportedLocales: ["en", "nb"]` er lagt til i pluginen i `app.json` (4a), etter pluginens kildekode: Android skriver `locales_config.xml` (språkvalg per app), og iOS får `CFBundleLocalizations`. Pluginen virker ikke i Expo Go, så det er ikke prøvd før F9.
  - Hele treet bygges opp igjen når språket eller regionen skifter (`key` på `Stack` i rotlayouten), og navigasjonen nullstilles da. Det er det enkleste som også oppdaterer rader som er husket av listene; alternativet er at hver komponent abonnerer på språket selv.
  - Språket leses via `AppState`, som besluttet, og i tillegg via `useLocales()` fra `expo-localization` (lagt til etter code review: Android kan endre språket uten at appen forlater forgrunnen). `Intl.PluralRules` er ikke kjent i Hermes; `tCount` faller tilbake til regelen for engelsk og norsk (1 er `one`, resten `other`), så et nytt språk med andre flertallsregler krever at fallbacken vurderes.
  - `dayOfWeek` i `src/domain/day.ts` er fjernet med testene sine, siden ukedagen nå kommer fra `Intl`.
  - Testene må sette språk eksplisitt, siden Jest ikke har en telefon.
  - Brukeren har ikke sett eller godkjent de engelske tekstene. Claude skriver dem, og de er forslag.
- **Alternativer vurdert:** `i18n-js` (Expos eksempel; flertall og innsetting ferdig, men tekstnøkler uten typesjekk og enklere flertallsregler), `i18next` med `react-i18next` (de facto-standard, men tre pakker for to språk), og å la tekstene stå norske (utelukker det internasjonale målet).

## D-028: APK bygges lokalt på brukerens Windows-maskin, ikke med EAS Build

- **Status:** Besluttet 2026-10-23 (F9). Første APK bygget og installert samme dag; brukeren svarte «Det funker!» (uten detaljer per punkt).
- **Kontekst:** F9 skulle gi en APK på brukerens egen telefon. `ROADMAP.md` antok EAS Build. Claude anbefalte EAS (ingen verktøy å installere), men spørsmålet var uklart formulert, og brukeren valgte «Lokalt med Android SDK». Etter en forklaring av forskjellen bekreftet brukeren valget («fortsetter lokalt»). Brukeren er logget inn hos Expo, men EAS brukes ikke.
- **Beslutning:**
  - **Verktøy** (installert 2026-10-23 med brukerens samtykke, også til Googles SDK-lisenser): Microsoft OpenJDK 17 (Expos dokumentasjon krever 17), Android command-line tools, plattform 36 med kilder og build-tools 36.0.0. `JAVA_HOME`, `ANDROID_HOME` og `platform-tools` i `Path` er satt for brukeren.
  - **Kommandoer** (fra rotmappen): `npx expo prebuild --platform android --no-install` lager `android/` (ligger i `.gitignore`, så repoet får ingen native filer), og i `android/`: `.\gradlew.bat assembleRelease -PreactNativeArchitectures=arm64-v8a`. APK-en havner i `android/app/build/outputs/apk/release/app-release.apk` (29,1 MB). `npx expo run:android` brukes ikke uten koblet telefon, siden den da kan starte en emulator.
  - **Bare `arm64-v8a`:** bygget er raskere og filen mindre. Telefoner med en annen arkitektur (eldre 32-bit eller x86) kan ikke bruke APK-en.
  - **Signering:** Release-bygget fra Expo-malen signeres med malens debug-nøkkel (`android/app/debug.keystore`), godkjent som APK Signature Scheme v2. Det er greit for en privat APK, men ikke for butikk.
  - **`ninja.exe` i SDK-ens cmake 3.22.1 er byttet** fra 1.10.2 til 1.13.2 (via `winget install Ninja-build.Ninja`; originalen ligger som `ninja.exe.bak`). Uten dette feilet bygget med «Filename longer than 260 characters» i `react-native-gesture-handler`-koden (stien var 335 tegn), selv om Windows har `LongPathsEnabled = 1`: ninja 1.10.2 støtter ikke lange stier. Å flytte prosjektet til en kortere mappe sparte bare ca. 26 av de ca. 76 tegnene som manglet.
- **Begrunnelse:** Brukerens valg. Ingen kø og ingen byggekvote, og bygget kan gjentas uten konto. `EXPO_PUBLIC_*` leses fra `.env` ved bygging (`prebuild` skrev ut navnene, ikke verdiene), så det trengs ingen EAS-variabler.
- **Konsekvenser:**
  - Bygget avhenger av oppsettet på denne maskinen: JDK 17, SDK 36 og den utskiftede `ninja.exe`. Oppdateres eller installeres SDK-ens cmake på nytt, kan feilen med lange stier komme tilbake.
  - Terminaler som var åpne før installasjonen, har ikke de nye miljøvariablene før brukeren logger ut og inn av Windows. Claude setter dem eksplisitt i hver byggekommando.
  - Debug-nøkkelen i malen er trolig den samme hver gang `android/` genereres på nytt, slik at en ny APK kan installeres over den gamle, men det er **ikke verifisert**. Hvis Android nekter, må appen avinstalleres først; dataene ligger i Supabase.
  - Hvert bygg er manuelt og tar noen minutter (første gang ca. 7 min før feilen, andre gang 2,5 min). `android/` kan slettes og lages på nytt med `prebuild`.
  - Hermes-bundelen og `.env`-verdiene (publishable key) ligger i APK-en, som er meningen (se «Sikkerhet» i `CLAUDE.md`). APK-en skal ikke deles uten at det er avgjort.
- **Alternativer vurdert:** EAS Build i skyen (anbefalt av Claude; enklere oppsett og bygg fra hvilken som helst maskin, men kø og en månedlig kvote på gratisnivået), og en egen keystore (ikke nødvendig for en privat APK; vurderes før deling eller butikk).

## D-029: Strømmeserier der TVmaze har lagt `airstamp` et døgn for sent, rettes tilbake

- **Status:** Besluttet 2026-10-26 (brukeren svarte «ja viktigste er at datoen er riktig. Gjør det slik» på forslaget under). Bygget og testet; håndtestet av brukeren i Expo Go 2026-10-26: første versjon «ser bra ut» (uten detaljer), og etter japansk-unntaket «de tre seriene hadde riktig dato» (Magical Explorer, Eigyou Desukara og Spillet); ikke i en APK. Snevrer inn regelen i D-021 om at `airstamp` brukes når `airtime` finnes; D-021 står ellers. **Revidert samme dag, to ganger:** (1) japanske serier er unntatt, siden en av dem (Magical Explorer) viste seg å bli feil rettet; (2) etter en code review (8 funn, se Konsekvenser) er rettelsen flyttet inn i TVmaze-modulen og gjøres én gang når episodene hentes, den fanger nå også UTC+12 og østover, og unntaket gjelder plattformens land i stedet for seriens språk. Brukerens håndtest («de tre seriene hadde riktig dato») gjelder versjonen før (2); den er ikke prøvd av brukeren på nytt.
- **Kontekst:** Brukeren meldte at «Spillet» (TV 2 Play) sto som lørdag i appen, og at episoden ikke lot seg markere fredag, selv om den kom fredag kl. 03:00. Brukeren sa også at «Norges dummeste» kommer onsdag kl. 03:00 og har samme feil. TVmaze har for «Spillet» (id 74139, sesong 2–5) `airdate` 2026-10-23 (fredag), `airtime` 03:00 og `airstamp` 2026-10-24T01:00:00+00:00, altså lørdag 03:00 i Oslo. TVmaze bruker `airdate` som dagen i sendeskjemaet og legger et klokkeslett etter midnatt på neste kalenderdag i `airstamp` (i utvalget under: 00:00 til 03:00). For en amerikansk tv-kanal er det riktig: «Late Night with Seth Meyers» har `airdate` mandag, `airtime` 00:35 og `airstamp` tirsdag 04:35 UTC, og det er da den går. For «Spillet» er den faktiske datoen lagt inn som `airdate`, så `airstamp` ble et døgn for sent. D-021 stoler på `airstamp`, så appen regnet episoden som lørdag 03:00: «Neste sending» sa lørdag, og sirkelen kom ikke før da (D-023). Episodelista viser `airdate` og sa fredag, så appen var uenig med seg selv. I et utvalg fra TVmazes timeplaner for 19.–24. oktober 2026 (web, US, NO, GB og SE, 2026-10-26) hadde 26 av 1300 episoder med klokkeslett `airstamp` flyttet et døgn: 14 fra tv-kanaler (CNN, ABC, NBC) og 12 fra strømmetjenester (TV 2 Play 9, alle 03:00, og én hver fra C More Finland, SVT Play og AbemaTV). **Første versjon av rettelsen (alle strømmetjenester) var for bred:** brukeren så at «Magical Explorer» (japansk, TVmaze har den på AbemaTV) fikk «Fredag 30.10.2026 kl. 16:00». TOKYO MX og BS11 har serien «2026年10月3日(土)24時00分» fra premieren ([Dengeki Online](https://dengekionline.com/article/202608/85921)), altså lørdag 24:00, som er natt til søndag 00:00 i Japan. TVmazes `airstamp` (31.10 kl. 15:00 UTC, lørdag 16:00 norsk tid) var riktig, og rettelsen flyttet den en dag for tidlig. Japansk tv skriver timene etter midnatt som en del av dagen før, slik amerikanske tv-kanaler gjør i TVmaze, og da er `airdate` sendeskjema-dagen. Brukeren ba så om at appen «skal være for alle», og avviste dermed å begrense rettelsen til Norden eller TV 2 Play.
- **Beslutning:**
  - For en serie som først ble publisert på en strømmetjeneste (`originalPlatform.kind === 'webChannel'`) flyttes `airstamp` ett døgn tilbake på en episode med klokkeslett når den ikke passer i en sone en strømmetjeneste bruker (vest for UTC−9 passer ikke), men passer i en ekte sone (UTC−12 til UTC+14) når den flyttes. «Passer» betyr at `airdate` og `airtime` (seriens veggklokke) og `airstamp` (samme øyeblikk i UTC) skiller seg med den tidssoneforskyvningen. Grensen UTC−9 gjør at en flyttet `airstamp` fra New Zealand (UTC+12 og +13) og Kiribati (UTC+14), som landet mellom UTC−12 og UTC−10, også oppdages. Klokkeslettet beholdes («Spillet» blir fredag kl. 03:00 norsk tid), og `airdate` og de andre feltene er uendret. Tv-kanaler og serier uten kjent plattform er uendret.
  - **Unntak: plattformer i Japan** (`OriginalPlatform.countryCode === 'JP'`, `SCHEDULE_DAY_COUNTRIES` i `webAirstamps.ts`) er uendret, også når de er strømmetjenester. Skrivemåten «lørdag 24:00» hører til det japanske sendemarkedet, så plattformens land avgjør, ikke seriens språk. Den første versjonen brukte språket; code review pekte på at en koreansk eller engelsk serie på en japansk tjeneste da ble flyttet feil, mens en japansk serie på en global tjeneste (uten land i TVmaze, som Netflix) ikke ble rettet. `countryCode` er et nytt felt på `OriginalPlatform` (ISO 3166-1 alpha-2, fra TVmaze-modulen); `null` for en plattform uten land. Er et annet land funnet å bli feil rettet, legges det til i lista, på ett sted.
  - Den rene funksjonen `correctWebAirstamps(show, episodes)` ligger i `src/tvmaze/webAirstamps.ts` og eksporteres fra `@/tvmaze`: kunnskapen om hvordan TVmaze regner `airstamp` hører til TVmaze-modulen (`CLAUDE.md`, D-004), ikke til `src/domain/`. Den kalles **én gang**, i `queryFn` til `showEpisodesOptions` (`src/query/useShowEpisodes.ts`), med serien fra serieens egen spørring (`client.ensureQueryData(showOptions(id))`, parallelt med hentingen av episodene). Cachen har dermed de rettede episodene, og alle som leser den (seriedetaljer, Oversikt og skjermer som kommer senere) får riktige datoer uten å måtte huske noe. `airingOf`, `isPublished`, oversikten og markeringen er uendret.
- **Begrunnelse:** Brukerens prioritet er at datoen er riktig. Dataene alene kan ikke skille «Spillet» fra en amerikansk kveldsserie (begge har `airdate` dagen før `airstamp`), og TVmaze sier ikke selv hvilken skrivemåte en serie bruker, så ingen regel kan være riktig for alle serier i verden. Plattformen skiller de fleste tilfellene: for en tv-kanal er `airstamp` sendetidspunktet, for en strømmetjeneste er `airdate` vanligvis dagen den kommer ut. Japansk tv er et kjent unntak. Regelen gjelder alle strømmetjenester i alle land (brukerens krav), med unntak bare der vi har bevis for at TVmaze har rett. Å flytte tidspunktet, i stedet for å bare bruke `airdate` som dag, beholder klokkeslettet brukeren kjenner (03:00) og gir riktig dag i alle tidssoner. Rettelsen ligger i én ren funksjon i stedet for i `airingOf`, så ingenting i datologikken må vite om plattformen, og den gjøres én gang når episodene hentes, ikke ved hver rendering eller hos hver leser.
- **Konsekvenser:**
  - Bare TV 2 Play er bekreftet av brukeren («Spillet» og «Norges dummeste»). At strømmetjenester i andre land har samme feil, er en antakelse (C More Finland, SVT Play og TV4 Play fra utvalget; ARD Mediathek, Hongguo, Laftel og Hulu fra en lengre skanning, uten kommende episoder å sammenligne). Slipper en strømmetjeneste faktisk etter midnatt neste døgn, eller bruker den skrivemåten med 24:00, vises episoden en dag for tidlig. Kina og Sør-Korea kan ha samme skrivemåte som Japan, men det er ikke undersøkt.
  - Japan-unntaket hviler på én serie (Magical Explorer, bekreftet mot TOKYO MX-skjemaet). En serie på en japansk strømmetjeneste som slippes på kalenderdagen, uten tv-sending, får TVmazes feil `airstamp` stående. En japansk serie på en global tjeneste (uten land) som bruker «24:00»-skrivemåten, blir flyttet en dag for tidlig.
  - **Ikke rettet etter code review: sommertid.** Ett døgn trekkes fra som 24 timer. På den ene dagen i året klokka stilles om i seriens sone, blir tidspunktet en time feil (en time for tidlig om våren, for sent om høsten), og for et klokkeslett mellom 00:00 og 00:59 den dagen kan datoen bli feil. Å regne det riktig krever plattformens tidssone (TVmaze har den, men vi bærer den ikke) og tidssoneregning med `Intl` på Hermes, som ikke er verifisert, for en time på to dager i året.
  - **Ikke rettet etter code review: serier med både tv-kanal og strømmetjeneste.** `originalPlatform` foretrekker `network`, så en slik serie regnes som tv-kanal og rettes ikke; tidspunktet i TVmaze følger da trolig kanalens sendeskjema. «Spillet» og «Norges dummeste» har ingen kanal i TVmaze (sjekket 2026-10-26) og rettes.
  - **Plattformer vest for UTC−9** (Hawaii, Samoa, Niue) er ikke støttet: en riktig `airstamp` derfra ville blitt flyttet feil. Ingen slik strømmetjeneste er kjent. En strømmeepisode der `airstamp` er mer enn ett døgn feil, blir stående som TVmaze ga den.
  - Episodene i `showEpisodesOptions` venter nå på serien: feiler serien, feiler episodene med samme feil. Skjermene gjør det allerede (en serie som ikke kan hentes, vises ikke). Serien hentes parallelt og én gang (samme spørring og cache), så det er ingen ekstra TVmaze-kall.
  - En tv-kanal der `airdate` er feil, rettes ikke.
  - Dagen i episodelista er fortsatt `airdate`, mens *Neste sending* og Oversikt viser dagen på telefonens klokke. For en amerikansk kveldsserie kan de to derfor si ulike dager om samme episode (som før). Brukeren ble spurt om radens dato skulle med og sa ikke ja, så den er ikke endret.
  - Testet: `src/tvmaze/webAirstamps.test.ts` (kjører i Oslo) med de ekte «Spillet»- og «Magical Explorer»-dataene, New Zealand i sommer- og vintertid, Kiribati og kantene av grensene, og `useFollowedEpisodes.test.ts` mot en ekte `QueryClient` og mocket TVmaze (cachen har de rettede episodene, tv-kanaler er urørt, serien hentes én gang og gjenbrukes fra cachen, og en serie som feiler tar episodene med seg uten å ta de andre). Åtte feil lagt inn midlertidig, hver for seg, ble fanget (fire i første versjon: alle plattformer, flytting fremover i stedet for tilbake, uten kravet om at den må passe etter flyttingen og uten japansk-unntaket; fire etter code review: den gamle grensen UTC−12, uten landunntaket, uten korreksjon i episode-spørringen og uten at episodene venter på serien).
  - **Code review (8 funn, 2026-10-26):** rettet er UTC+12 og østover (grensen), plasseringen i TVmaze-modulen, at cachen har de rettede episodene (og dermed at beregningen gjøres én gang, ikke i `combine` ved hver ankomst eller i `select` ved hver endring av serien), og unntaket etter land i stedet for språk. Ikke rettet er sommertid og serier med både kanal og strømmetjeneste (se over). Funnet om at `Show.language` lekker TVmazes språknavn er løst ved at feltet er fjernet.
- **Alternativer vurdert:** å rette der skjermene leser (første versjon: i `combineFollowedEpisodes` og via `select` i `useShowEpisodes(show)`; erstattet etter code review, siden cachen ellers hadde de uriktige episodene for neste leser, og arbeidet ble gjort på nytt ved hver ankomst og hver endring av serien), å la `getShowEpisodes` i TVmaze-modulen hente serien selv når den ser forskjøvede episoder (ingen endring i Query, men et ekstra kall og to hentinger av samme serie), å begrense rettelsen til Norden eller til TV 2 Play (trygt for det som er bekreftet, men avvist av brukeren: appen skal være for alle), å bruke `airdate` som slippdag for alle med et sent klokkeslett (retter «Spillet», men gir feil dag for amerikanske kveldsserier, og mister klokkeslettet), å åpne markeringen fra starten av `airdate`-dagen (sirkelen virker, men «Neste sending» sier fortsatt lørdag), og ingen endring (TVmaze-oppføringen er trolig feil og kan rettes der, men det gjentar seg for hver slik serie).

## D-030: Veien til butikk (F10): begge butikkene, innlogging med passord og kode, innstillinger bak tannhjul, og språk uten egen velger

- **Status:** Besluttet 2026-10-27 som plan; ingen kode, migrasjon eller innstilling er endret. Brukeren valgte tre ting i hvert sitt spørsmål (begge butikkene, passord pluss kode, tannhjul i headeren) og svarte «ja kjør på» på planen som helhet. Hvert steg i F10 (`ROADMAP.md`) avtales for seg, og et steg er ikke tillatelse til det neste. Bygger videre på D-019 (innlogging), presiserer D-027 (språk) og kommer ved siden av D-028, som fortsatt gjelder for brukerens egen APK. **Svar samme dag på avklaringene i steg 1:** navnet blir Nexisode (D-031), Google Play-kontoen blir personlig, kjærestens iPhone kan lånes men bare litt, Supabase Pro utsettes, og domenet blir et underdomene av `andreasulvund.no` (D-031).
- **Kontekst:** MVP-en er komplett, og brukeren har brukt en APK daglig siden 2026-10-23 (F9). Brukeren vil at appen skal bli tilgjengelig for alle, og spurte om språk, konto og innstillinger og hva man må vite før publisering. Slik er det i dag: registrering er av (`disable_signup: true`) og kontoer lages i dashboardet (D-019); appen har ingen innstillinger, ingen «slett konto» og ingen personvernerklæring; release-APK-en er signert med malens debug-nøkkel (D-028); ingenting er prøvd på iOS; `supportedLocales: ["en", "nb"]` i `app.json` er ikke prøvd i en build; begge brukertabellene har `on delete cascade` mot `auth.users`. Kravene under er hentet fra søk 2026-10-26 og 2026-10-27, ikke lest på butikkenes egne sider, og **skal sjekkes mot gjeldende offisielle sider i steget de hører til** (`CLAUDE.md`):
  - Apple (5.1.1(v)): en app som lar brukeren opprette konto, må la brukeren starte sletting i appen; bare å deaktivere er ikke nok, og brukeren skal ikke måtte ringe eller sende e-post.
  - Google Play: samme krav i appen, pluss en nettside for sletteforespørsler uten å installere appen (lenken oppgis i Play Console), og svar i Data safety.
  - Google Play: personlige utviklerkontoer opprettet etter 2023-11-13 må kjøre en lukket test med minst 12 testere som er påmeldt sammenhengende i 14 dager før produksjon låses opp (bekreftet på Googles egen hjelpeside 2026-10-27). Siden sier ikke noe om organisasjonskontoer; at de er unntatt, er bare fra tredjepartskilder. Brukeren velger en personlig konto, så kravet gjelder.
  - Google Play: nye apper og oppdateringer må sikte mot Android 16 (API 36) fra 2026-08-31 (via søk). APK-en fra F9 er bygget med `targetSdkVersion` 36 (se «Bygg av APK» i `ARCHITECTURE.md`).
  - Apple: DSA trader-status må oppgis (for EU); en hobbyapp uten kommersiell hensikt er trolig «non-trader», men en trader får adresse og telefon vist offentlig.
  - Hva som vises offentlig (sjekket 2026-10-27): Apple viser **juridisk navn** som selger for en privatperson og for et enkeltpersonforetak («you must join as an individual and your legal name will appear as the seller»). Et firmanavn som selger krever en juridisk enhet (Apple godtar ikke «DBAs, fictitious businesses, trade names»), typisk et AS, med D-U-N-S-nummer, et fungerende nettsted og en e-postadresse på organisasjonens domene. Google viser utviklernavn og e-postadresse offentlig; telefon og adresse brukes bare av Google. Hva en personlig Google-konto kan velge som utviklernavn, er ikke bekreftet (det står i Developer Profile i Play Console etter registrering). En personvernerklæring skal oppgi hvem som er behandlingsansvarlig, med kontaktinfo (GDPR art. 13); for en privatperson er det trolig personen selv (Claudes tolkning, ikke en juridisk vurdering).
  - Supabase: gratisprosjekter kan pauses etter 7 dager med lite aktivitet og har ingen nedlastbar backup; den innebygde e-posttjenesten er bare for testing (D-019).
  - TVmaze: CC BY-SA med kreditering (D-003); hva ShareAlike betyr for appen er ikke avklart.
- **Beslutning:**
  - **Begge butikkene:** F10 planlegger Google Play og App Store sammen. Claude anbefalte Android først; brukeren valgte begge. Hvilken som slippes først, avgjøres ikke her.
  - **Innlogging:** e-post og passord beholdes (D-019). Registrering og «glemt passord» legges til med en 6-sifret kode i e-posten, så det ikke trengs lenker tilbake til appen. Hvordan det settes opp i Supabase (e-postmal, verifisering av koden) sjekkes i dokumentasjonen i steg 6, ikke fra hukommelsen. Ingen sosial innlogging.
  - **Konto, ikke profil:** appen lagrer e-post, fulgte serier og sette episoder, og samler ikke inn mer (ikke navn, bilde eller fødselsdato). Søk og seriedetaljer krever fortsatt ikke innlogging.
  - **Innstillinger:** en egen skjerm bak et tannhjul i headeren, ikke en egen fane. Innhold: konto (e-post, logg ut, slett konto), om (versjon, personvern, vilkår, «Data fra TVmaze», lisenser, kontakt) og en språk-rad. Om innloggingsskjemaet flytter dit fra Mine serier, avgjøres i steget.
  - **Språk (presiserer D-027):** telefonens språk, ellers engelsk, som i dag. Ingen språkvelger i appen; telefonens egen innstilling per app (`supportedLocales`) brukes. En «Språk»-rad i innstillingene kan åpne systeminnstillingene for appen (`Linking.openSettings()`, ingen ny pakke; ikke prøvd). Butikkoppføringene skrives på engelsk og norsk.
  - **Kontosletting:** klienten kan ikke slette en bruker med publishable key, og `service_role` skal aldri i appen (`CLAUDE.md`). Det trengs derfor noe på serversiden, i en migrasjon: en databasefunksjon som sletter innlogget bruker, eller en Edge Function. Valget tas i steg 5. En funksjon som sletter i `auth.users` er sensitiv: rådgiveren har allerede advart om en annen `SECURITY DEFINER`-funksjon som kan nås via API-et, så tilgangen må låses.
  - **Dokumenter:** personvernerklæring (påkrevd), korte vilkår (anbefalt) og databehandleravtale med Supabase. Ingen analyse og ingen sporing, så ingen samtykkebanner.
  - Stegene står i «Steg i F10» i `ROADMAP.md`.
- **Begrunnelse:** Begge butikkene er brukerens valg. Passord pluss kode bygger på det som er testet, gjør det enkelt å gi Apple og Google en demokonto, og unngår deep links. Et tannhjul lar fanene beholde innholdet sitt, siden innstillinger brukes sjelden. Systemets språkvalg per app gir språkvalg uten egen kode (Expos guide skriver at man da «usually don't need to build a custom UI»). Ingen profil følger prinsippet om å ikke lagre mer enn nødvendig.
- **Konsekvenser:**
  - iOS kan ikke bygges på Windows, så butikkbygg for iOS krever EAS Build (eller en Mac). Det er en ny beslutning i steg 8 ved siden av D-028, som gjelder for Android-APK-en på brukerens telefon. Inntil da gjelder D-007; steg 2 prøver appen i Expo Go på en iPhone. **Brukeren kan låne kjærestens iPhone, men ikke mye (2026-10-27).** iOS-testing må derfor samles i korte, avtalte økter, og kan bli en flaskehals; iOS-stegene (2, og iOS-delene av 8–10) kan vente til tilgangen er avklart, uten at det Android-arbeidet som deles med iOS går til spille.
  - Det koster penger: Google Play (engangsavgift), Apple Developer Program (årlig), et domene og, før andre får appen, Supabase Pro (fra 25 USD i måneden ifølge Supabases prisside 2026-10-27). **Brukeren utsetter Pro (2026-10-27).** Anbefalingen er å oppgradere senest før den lukkede testen og butikkgjennomgangen: gratisprosjekter pauses etter en uke uten aktivitet, og da feiler innlogging, og de har ingen automatisk backup. Tas opp igjen i steg 7. Pro faktureres per organisasjon, og kontoen har to andre prosjekter. Beløpene for de andre sjekkes i steg 1.
  - Pakkenavnet er `no.andreasulvund.nexisode` (D-031) og kan ikke endres etter første opplasting. Navnet Nexisode er ikke sjekket mot varemerker eller butikkene (D-031).
  - Registrering krever egen SMTP, og dermed et domene (D-019). Fremmede kan da opprette kontoer selv; rate limits og eventuelt CAPTCHA vurderes i steg 6.
  - De engelske tekstene i appen er mine forslag og ikke lest av noen med godt engelsk (D-027). E-postmalene i Supabase er én mal per type og må skrives to-språklig.
  - **Åpent, ikke avgjort:** iOS bundle-ID, om navnet tåler søk etter lignende navn og i butikkene (TMview ga ingen treff på selve navnet, D-031), hvor 12 testere med Android-telefon skal komme fra, når Supabase Pro skal tas, EAS eller Mac for iOS, funksjon eller Edge Function for sletting (avgjort i D-033: databasefunksjon), og om `getLocales()` fanger opp språk valgt per app (Expos dokumentasjon sier det ikke).
  - Etter søk krever Google verifiserte utviklere også for APK-er som installeres utenfor Play: fra 2026-09-30 i Brasil, Indonesia, Singapore og Thailand, og i resten av verden i 2027 (uten fast dato). Det kan berøre F9-metoden senere, ikke Play.
  - Feilovervåking gjøres med det butikkene gir gratis (Android vitals, App Store Connect). En egen tjeneste (f.eks. Sentry) krever en pakke og en post i personvernerklæringen, og er en egen beslutning.
- **Alternativer vurdert:** Android først (anbefalt av Claude: Android-bygg og testing finnes, mens iOS krever Apple-konto, EAS og enhet; valgt bort av brukeren), bare engangskode uten passord (enklere for brukeren, men vanskeligere å gi en demokonto), en fjerde fane «Profil» (tar plass i fanelinja for noe som sjelden brukes), en egen språkvelger i appen (mer kode og vedlikehold for noe systemet allerede gjør), og sosial innlogging (krever native kode, D-007, og Apple krever et personvernvennlig alternativ hvis tredjeparts innlogging tilbys).

## D-031: Appnavnet blir Nexisode

- **Status:** Besluttet 2026-10-27 av brukeren («Navnet jeg går for blir Nexisode»). Erstatter D-025 på visningsnavn, `slug`, `scheme` og pakkenavn (brukeren, samme dag: «endre navn på de andre stedene også, og pakkenavnet er greit»). **Byttet i koden 2026-10-27, ikke i en APK ennå:** `name`, `slug` og `scheme` i `app.json`, `android.package` til `no.andreasulvund.nexisode`, `name` i `package.json` og `package-lock.json`, `project_id` i `supabase/config.toml`, og overskriften i `README.md` og `CLAUDE.md`.
- **Kontekst:** F10 (D-030) trenger et endelig navn før domene, butikkoppføring og personvernerklæring. D-025 beholdt «EpisodeHub» midlertidig fordi det er generisk. Navnet kom fra brukeren; Claude foreslo det ikke.
- **Sjekk gjort av Claude 2026-10-27, ikke en varemerkesjekk:** to nettsøk ga ingen app, tjeneste eller bedrift som heter Nexisode, og `nexisode.com` svarte ikke (DNS-oppslaget feilet). Det betyr ikke at domenet er ledig, og søkene dekker ikke varemerkeregistre eller butikkene. Navnet minner om **«Next Episode»** (nextepisode.tv, en lenge etablert episodesporer) og **«Nexie»** (en episodesporer i App Store fra Bracket Ltd.). Begge er samme type app, så forvekslingsrisiko ved varemerke og i butikksøk er et åpent spørsmål; Claude har ikke vurdert det juridisk. **Brukeren søkte i TMview (Contains «Nexisode») 2026-10-27 og fikk «No rows found»** (Claude har sett skjermbildet), og sa at «navnesjekken gikk bra». Søket finner bare navn som inneholder «Nexisode», så lignende navn som «Nexie» og «Next Episode» er ikke dekket, og skjermbildet viser ikke hvilke registre som var valgt. Søk i App Store og Google Play og i Patentstyret, WIPO og USPTO er ikke bekreftet.
- **Beslutning:**
  - **Visningsnavnet er Nexisode.** Etter D-025 er det bare `name` i `app.json` som må endres for å se det i appen (ikonet og splash er symboler uten tekst, og ingen kode i `src/` bruker navnet). Brukeren ba 2026-10-27 om at også `slug`, `scheme`, pakkenavn, `package.json`, `README.md` og `CLAUDE.md` byttes; det er gjort. Repomappen (`d:\dev\EpisodeHub`) og det hostede Supabase-prosjektet (`episodehub`) er ikke endret.
  - **Domene: brukeren går for å bruke `andreasulvund.no` i stedet for å kjøpe et nytt (2026-10-27, «gå for A»).** Adressene blir underdomener, f.eks. `nexisode.andreasulvund.no`, til personvernsiden og e-postavsenderen (F10 steg 3 og 6). Brukerens navn står da i adressene; i butikkene står det uansett (D-030). Kjøper brukeren et eget domene senere, byttes adressene og SMTP-oppsettet, men ikke pakkenavnet. **Brukeren bekreftet 2026-10-27 at de har tilgang til DNS-innstillingene for `andreasulvund.no`** (hvor domenet er registrert, er ikke oppgitt). Underdomenet og SMTP avhenger av den.
  - **Android-pakkenavnet er `no.andreasulvund.nexisode`** (Claudes forslag, godkjent av brukeren 2026-10-27: «pakkenavnet er greit»). Det følger D-025 (reversert eget domene) og det nye navnet, og kan endres fritt til første opplasting i Google Play, ikke etterpå. Siden pakkenavnet er byttet fra `…episodehub`, blir neste APK en annen app ved siden av den gamle «EpisodeHub»-appen: brukeren må logge inn på nytt (SecureStore er per app; dataene ligger i Supabase) og kan avinstallere den gamle. **iOS bundle-ID er ikke avgjort** (forslag: samme streng).
- **Begrunnelse:** Brukerens valg. Et oppdiktet ord er lettere å skille ut og registrere enn «EpisodeHub», som D-025 pekte på som generisk. Svakheten er at det ligner på «Next Episode» (se over).
- **Konsekvenser:**
  - **Resten av navnesjekken gjenstår før butikkoppføringen skrives, og før et eget domene eventuelt kjøpes:** søk etter lignende navn («Nexie», «Next Episode») i TMview, de andre registrene (Patentstyret, WIPO, USPTO, som i D-025) og i App Store og Google Play. Med underdomenet er det ikke noe domene å kjøpe nå.
  - Navnet må inn i personvernerklæringen, vilkårene og butikkoppføringene (F10 steg 3 og 9), så det bør være avgjort før de skrives.
  - Navn, `slug`, `scheme` og pakkenavn er byttet i `app.json`, og navnet i `package.json`, `package-lock.json`, `supabase/config.toml`, `README.md` og `CLAUDE.md` (2026-10-27; ingen kode i `src/` leser navnet eller schemet, og ingenting i `config.toml` peker på det gamle schemet). Historikken i `docs/` (D-025 og eldre poster) er ikke skrevet om. Repomappen og det hostede Supabase-prosjektet heter fortsatt EpisodeHub og `episodehub`. En ny APK (D-028) trengs for å se navnet på telefonen, og siden pakkenavnet er endret, bør `android/` lages på nytt (`prebuild --clean`); det er ikke verifisert mot Expos dokumentasjon her, og sjekkes ved bygging.
- **Alternativer vurdert:** å beholde EpisodeHub (D-025) og kandidatene Cue, Pilot, Slate, Seen, Tuned og Airtime fra D-025. Brukeren valgte et nytt navn selv.

## D-032: Innstillinger (F10 steg 4): utlogging flyttet dit, plassholderrader og språkraden

- **Status:** Besluttet 2026-10-27; bygget samme dag og håndtestet av brukeren i Expo Go («testen gikk bra», uten detaljer). Brukeren valgte i to spørsmål: kontolinja flyttes til innstillingene, og alle radene fra planen skal finnes, med plassholdere (Claude anbefalte å bygge bare de ekte radene; brukeren valgte annerledes). Bygger på D-030, som lot begge spørsmålene stå åpne for steget.
- **Kontekst:** D-030 ga innstillingene konto (e-post, logg ut, slett konto), om (versjon, personvern, vilkår, «Data fra TVmaze», lisenser, kontakt) og en språk-rad, og overlot det til steget å avgjøre om innloggingen flyttes fra Mine serier. Personvernsidene (steg 3) og kontosletting (steg 5) finnes ikke ennå.
- **Beslutning:**
  - **Tannhjul og skjerm.** Et tannhjul som `headerRight` i `Tabs`, så det står på de tre fanene, ikke i seriedetaljer. Det åpner `settings`, en skjerm i rot-Stack oppå fanelinja med tilbakeknapp (som seriedetaljer). Ikonet er `SymbolView` fra `expo-symbols`. Ingen ny pakke: `expo-constants` lå allerede i `dependencies`.
  - **Konto.** «Logget inn som … / Logg ut» (`AccountBar`) er flyttet fra Mine serier til konto-seksjonen. Innloggingsskjemaet blir i Mine serier, der brukeren trenger det; utlogget viser innstillingene en tekst og en knapp til Mine serier.
  - **Plassholdere.** «Slett konto» (bare innlogget), «Personvernerklæring», «Vilkår», «Lisenser» og «Kontakt» finnes som rader med teksten «Kommer snart» og uten trykk (ikke en knapp som ikke gjør noe). De erstattes av ekte rader i steg 3 (personvern, vilkår, kontakt) og steg 5 (slett konto). «Lisenser» er ikke planlagt i noe steg.
  - **Språk.** En rad som åpner appens side i telefonens innstillinger med `Linking.openSettings()`. Den vises bare der telefonen har et språkvalg per app: iOS, og Android 13 (API 33) og nyere. På Android 12 og eldre (`minSdk` er 24) ville raden åpne en side uten språkvalg, så den er skjult.
  - **«Data fra TVmaze»** er en rad som åpner `TVMAZE_SITE_URL` (eksportert fra TVmaze-modulen, så adressen ikke ligger i UI-koden). `TvmazeCredit` og raden deler `openUrl`; teksten ved feil er `common.link-failed` (var `show.credit-failed`).
- **Begrunnelse:** Å flytte utloggingen holder kontoen på ett sted og gir lista i Mine serier mer plass; innlogging hører til der man trenger den. Plassholderne er brukerens valg: skjermen får sin endelige form nå, og stegene som kommer, fyller radene. Prisen er at appen en periode viser rader som ikke virker; «Kommer snart» og at de ikke kan trykkes gjør at de ikke ser ut som feil. Å skjule språkraden på gamle Android-versjoner unngår en rad som fører et sted uten svar.
- **Konsekvenser:**
  - **Ingen plassholder skal ligge igjen i en butikkversjon** (Apple og Google vil vurdere appen slik den er). Sjekklista for steg 3 og 5 er å bytte radene i `AboutSettings` og `AccountSettings`.
  - Språkraden kan ikke prøves i Expo Go (den åpner Expo Gos side), bare i en APK; det er heller ikke prøvd om Android viser «Språk» der, eller om `getLocales()` følger språk valgt per app (åpent fra D-030).
  - `key={locale}` på rot-`Stack` (D-027) nullstiller navigasjonen når språket skifter, så en bruker som bytter språk fra innstillingene, lander på første fane ved retur.
  - Skjermen, radene og tannhjulet har ingen automatiske tester (ingen renderer). Bare `canOpenLanguageSettings` har en test.
  - Hvem som kan logge ut, er uendret (D-019): `signOut` gjelder bare denne enheten.
- **Alternativer vurdert:** å beholde kontolinja i Mine serier og kopiere den til innstillingene (to steder for samme handling), å flytte både innlogging og utlogging til innstillingene (den største endringen, og et skjema som må flyttes), å bygge bare de ekte radene (anbefalt av Claude, valgt bort), og å ta steg 3 først så alle lenker finnes (utsetter steg 4).

## D-033: Kontosletting (F10 steg 5a): en databasefunksjon som sletter innlogget bruker

- **Status:** Besluttet 2026-10-27 av brukeren, som valgte databasefunksjonen (Claude anbefalte den) fremfor en Edge Function. Bygget samme dag: migrasjonen er anvendt på det hostede prosjektet, typene er generert, og datalaget og raden i innstillingene finnes. **Verifisert i det hostede prosjektet** (SQL-skriptet kjørt av brukeren 2026-10-27: 15 av 15 kontroller bestått) og kodegjennomgått (10 funn, tre rettet), og **håndtestet av brukeren i Expo Go 2026-10-27** («punkt 1–6 OK», uten detaljer). Bygger på D-030, som overlot valget til steget, og D-032, hvis plassholder «Slett konto» er erstattet.
- **Kontekst:** Apple og Google krever at en app som lar brukeren opprette konto, lar brukeren starte slettingen i appen (D-030, kravene er ikke lest på butikkenes sider; sjekkes i steg 9). Klienten kan ikke slette en bruker med publishable key, og `service_role` skal aldri i appen (`CLAUDE.md`). Begge brukertabellene har `on delete cascade` mot `auth.users`. Supabases dokumentasjon (lest 2026-10-27): `auth.admin.deleteUser()` krever en secret key og skal bare kalles på en server; den anbefalte måten å fjerne en konto på, og med standardvalget fjerner den raden i `auth.users`, som sletter øktene (`auth.sessions`) og dermed refresh-tokenene. Et allerede utstedt tilgangstoken er gyldig til det utløper, uansett metode (opptil en time her, `jwt_expiry` 3600). En bruker som eier objekter i Storage kan ikke slettes; appen bruker ikke Storage.
- **Beslutning:**
  - **Migrasjon** `20261027123134_delete_own_account.sql`: `public.delete_own_account()`, `security definer` med `set search_path = ''`. Den tar **ingen argument** og sletter raden i `auth.users` for `auth.uid()`, så ingen kan navngi en annen bruker. Mangler token en bruker, avvises kallet med 42501 (som klienten allerede leser som «ikke innlogget»). Å slette en konto som allerede er borte, lykkes uten å gjøre noe. `execute` er trukket fra `public`, `anon` og `authenticated` og gitt tilbake til `authenticated` alene.
  - **Datalag:** `deleteAccount()` i `src/supabase/account.ts` kaller funksjonen med `supabase.rpc` og avviser med `SupabaseDataError` (samme feiloversetting som tabellene). Går det bra, logges enheten ut lokalt med den vanlige `signOut()`, så `onUserChange` melder «utlogget». En feil i den utloggingen vises ikke: kontoen er borte, og en melding om at slettingen feilet ville være feil.
  - **UI:** `DeleteAccountRow` i konto-seksjonen. Et trykk viser en `Alert` med tittelen «Slette kontoen?», en tekst om at kontoen, fulgte serier og sette episoder slettes for godt, og knappene «Avbryt» og «Slett konto». Mens slettingen pågår står raden som «Sletter …» uten trykk. Feil vises i en `Alert` med teksten fra `errorMessage`.
  - **Bekreftelse:** bare dialogen, ikke passord på nytt. Det er mine valg (ikke spurt om): ordlyden og de engelske tekstene.
  - **Nettsiden for sletteforespørsler uten appen (Google) er ikke med.** Den trenger hosting på underdomenet og hører til steg 3 (juridisk grunnlag).
- **Begrunnelse:** Funksjonen er ca. 10 linjer SQL i en migrasjon, i repoet, slik `CLAUDE.md` krever for skjema, og uten ny runtime, nytt deploy-steg eller secret key å håndtere. Edge Function-alternativet ville gitt samme angrepsflate (begge kan bare kalles av en innlogget bruker for seg selv), siden sletting av raden i `auth.users` er det Admin API-et gjør (vår lesning av dokumentasjonen, ikke bekreftet i GoTrue-koden). Et passord på nytt ville gitt en bruker med opplåst telefon og åpen app litt mer motstand, men kontoen inneholder bare en liste over serier, og skjemaet ville vært en ny skjerm.
- **Konsekvenser:**
  - **Funksjonen skriver direkte i Supabases eget `auth`-skjema,** som dokumentasjonen ikke anbefaler. Endrer Supabase skjemaet, kan funksjonen feile uten at noe i repoet har endret seg. Edge Function med `auth.admin.deleteUser()` er reserveløsningen, og kan bygges uten å endre appen utenom `account.ts`.
  - **Rådgiveren (`db advisors --linked`, 2026-10-27) melder en ny advarsel:** «Signed-In Users Can Execute SECURITY DEFINER Function» for `public.delete_own_account()`. Den er tilsiktet. Det er ingen advarsel om at `anon` kan kjøre den (`rls_auto_enable` har begge), så `revoke` virket. De tre eldre advarslene står (se «Kjente bugs og blockers» i `PROJECT_STATE.md`).
  - **Verifisert i det hostede prosjektet (2026-10-27):** at funksjonens eier (`postgres`) får slette i `auth.users`, at sesjonene og radene følger med, og at tilgangene er som over. Et skript (ligger utenfor repoet, som RLS-sjekkene) lager to midlertidige brukere, kaller funksjonen som `anon` og som `authenticated` med og uten bruker i tokenet, og ruller alt tilbake med en tilsiktet feil. Brukeren kjørte det i dashboardets SQL-editor og fikk 15 `PASS` og ingen `FAIL`. Kallet gjennom API-et med en ekte JWT og hele flyten i appen er rapportert OK i håndtesten (2026-10-27, uten detaljer; Claude har ikke sett dashboardet).
  - **Test med en testkonto, ikke den egne.** Registrering er av (`disable_signup`), så testbrukeren lages i dashboardet (Authentication, Add user). Slettingen kan ikke angres.
  - Etter sletting er det gamle tilgangstokenet gyldig i opptil en time, men brukeren finnes ikke, så det gir ingen data, og innsetting i tabellene feiler på fremmednøkkelen. Refresh-tokenet er borte, så økten kan ikke fornyes.
  - Tekst til personvernerklæringen (steg 3): hva som slettes (e-post, fulgte serier, sette episoder), og at gratisprosjektet ikke har backup som kan inneholde dem (må sjekkes mot planen som brukes når appen lanseres, D-030).
  - Funksjonen, `deleteAccount` og raden har tester bare for datalaget (`account.test.ts`, 7 tester; fire feil lagt inn midlertidig, hver for seg, ble fanget). Komponenten og funksjonen i databasen har ingen automatiske tester.
- **Alternativer vurdert:** en Edge Function (Supabases anbefalte metode; ny Deno-runtime utenfor appens typecheck, lint og tester, et deploy-steg utenfor migrasjonene, og en ny SDK-form, `withSupabase`, som måtte læres; valgt bort for enkelhetens skyld, ikke fordi den er dårligere), å bare deaktivere eller utestenge brukeren (Apple krever sletting, og en utestenging fjerner ikke dataene), og passord på nytt som bekreftelse (se over).
