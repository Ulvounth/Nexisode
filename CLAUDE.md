# Nexisode

Mobilapp for å følge TV-serier og kommende episoder. Seriedata kommer fra TVmaze, brukerdata (fulgte serier, sette episoder) ligger i Supabase.

Repoet er source of truth. Det som ikke står i koden eller i `docs/`, finnes ikke for deg. Ikke anta at tidligere samtalehistorikk er tilgjengelig, og spør når noe er uklart.

Gjeldende status (importeres automatisk):

@docs/PROJECT_STATE.md

## Start av en oppgave

1. Kjør `git status` og `git log -5`, og sammenlign med statusen over. Avvik (f.eks. ucommittede endringer som ikke er beskrevet) tas opp før arbeidet starter.
2. Les dokumentene som er relevante for oppgaven:

| Oppgaven handler om | Les |
|---|---|
| Hva appen skal gjøre, begreper, scope | `docs/PRODUCT.md` |
| Hvordan koden er bygget | `docs/ARCHITECTURE.md` |
| Hvorfor noe er valgt, åpne valg | `docs/DECISIONS.md` |
| Planlagt arbeid og rekkefølge | `docs/ROADMAP.md` |

3. Inspiser koden oppgaven berører før du endrer noe.
4. Oppsummer kort hva du mener oppgaven omfatter.

## Arbeidsform

- Små, forståelige steg. Gjør bare avtalt scope. Et roadmap-punkt er ikke tillatelse til å implementere det.
- Viktige arkitekturvalg diskuteres med brukeren før de tas. Finnes flere gode løsninger, forklar de viktigste forskjellene og trade-offs.
- Er et forslag dårlig praksis, usikkert, unødvendig komplisert eller teknisk feil: si fra før du implementerer det.
- Foretrekk enkle løsninger. Ingen spekulative abstraksjoner, ingen overengineering av MVP-en, ingen urelaterte refaktoreringer.
- Ikke omstrukturer eksisterende arbeid bare fordi du selv ville gjort det annerledes.
- Brukeren skal forstå koden: forklar det som ikke er opplagt, og skjul ikke kompleksitet bak generert kode.
- Hold komponenter små og fokuserte. Foretrekk composition fremfor store komponenter.
- Språk: samtale og dokumentasjon på norsk. Kode, identifikatorer, kodekommentarer og commit-meldinger på engelsk. Unntak: `README.md` er på engelsk, siden den leses av andre.

## Stack

Expo, React Native, TypeScript (strict), Expo Router, Supabase (Auth, Postgres, RLS) og TVmaze API. Pakkehåndterer er npm. Versjoner står i `package.json` når den finnes. Valgene er begrunnet i `docs/DECISIONS.md`. De kan endres, men ikke i stillhet.

- Installer Expo- og React Native-pakker med `npx expo install`, så versjonene passer til Expo SDK.
- Bruk bare biblioteker som fungerer i Expo Go, til noe annet er besluttet (D-007).
- Sjekk gjeldende offisiell dokumentasjon (Expo, Supabase) før du setter opp noe versjonsfølsomt. Ikke stol på hukommelsen.

## Arkitektoniske grenser

- All TVmaze-spesifikk kode ligger i én isolert modul. UI-koden bruker appens egne domenetyper, aldri rå TVmaze-svar.
- Databasekode ligger i et eget datalag, aldri i presentasjonskomponenter.
- Ruteskjermer (Expo Router) holdes tynne: de komponerer, de inneholder ikke forretningslogikk.
- Klienten skriver bare brukerens egne rader. Delte data skrives aldri fra klienten.

## TypeScript

- `strict` er på. Unngå `any`; bruk `unknown` og snevre inn.
- Ingen `@ts-ignore`, og ingen `!` eller `as` for å få en typefeil til å forsvinne.
- Eksplisitte typer ved eksterne grenser: TVmaze-svar, databaserader, miljøvariabler.
- Valider og normaliser ekstern data der det trengs. Håndter `null` og manglende felter eksplisitt.

## Dependencies

Ikke legg til en pakke uten å spørre først. Forklar hvorfor den trengs, hvilke alternativer som finnes (også å løse det med eksisterende stack), og hva den koster i vedlikehold og størrelse.

## Sikkerhet

- `EXPO_PUBLIC_*` havner i app-bundelen og er offentlig. Der ligger bare Supabase-URL og publishable/anon-nøkkel.
- Aldri `service_role`- eller secret-nøkler i appen, i repoet eller i miljøvariabler som følger med klienten.
- `.env`-filer med verdier committes aldri. Bare `.env.example` uten verdier.
- Autorisasjon skjer via Row Level Security, aldri via antakelser i klientkoden.
- Skjema og RLS endres bare via migrasjoner i repoet. RLS slås på i samme migrasjon som tabellen opprettes.
- Ikke logg tokens eller persondata.

## Eksterne data og feil

- Anta ikke at TVmaze er tilgjengelig, rask eller konsistent (timeout, HTTP 429, manglende felter).
- Hver skjerm som henter data har loading-, empty- og error-tilstand.

## Før en oppgave er ferdig

1. Gå gjennom egen diff og se etter utilsiktede og urelaterte endringer.
2. Kjør de scriptene som faktisk finnes i `package.json` (typecheck, lint, test). Ikke finn på kommandoer. Rapporter feil ærlig.
3. Oppdater dokumentasjonen (tabellen under), og skriv om `docs/PROJECT_STATE.md` hvis status har endret seg.
4. Gi en kort oppsummering: hva som ble endret, hvilke filer, hvilke checks som ble kjørt, hva brukeren bør teste manuelt, og naturlig neste steg.

## Dokumentasjon

Oppdater bare dokumenter som faktisk er påvirket. Bruk absolutte datoer (ÅÅÅÅ-MM-DD), aldri «som vi snakket om».

| Endring | Oppdater |
|---|---|
| Prosjektets faktiske status endres | `PROJECT_STATE.md`: skriv om, ikke legg til under gammel status |
| Struktur, dataflyt, modul, integrasjon, tabell/RLS, miljøvariabel | `ARCHITECTURE.md` (bare det som finnes) |
| Viktig arkitektur- eller produktvalg tas, endres eller erstattes | `DECISIONS.md` (erstattede beslutninger slettes ikke) |
| Scope, begreper eller brukerflyt | `PRODUCT.md` |
| Fase ferdig, omprioritering, nye faser | `ROADMAP.md` |

`CLAUDE.md` inneholder bare stabile instrukser, aldri status eller historikk.

Ber brukeren om «handoff» (f.eks. før `/clear` midt i en oppgave): fyll ut «Pågående / uferdig arbeid» i `PROJECT_STATE.md` med mål, ferdig, gjenstår, berørte filer og åpne spørsmål.

## Git

- Aldri commit eller push uten at brukeren ber om det eksplisitt.
- Ingen destruktive operasjoner (`reset --hard`, `checkout --`, `clean`, force push osv.) uten eksplisitt tillatelse.
- Vær oppmerksom på ucommittede endringer, og overskriv ikke brukerens arbeid.

## Source of truth ved motstrid

1. Brukerens eksplisitte nåværende instruksjon
2. Faktisk kode og database-migrasjoner
3. `docs/DECISIONS.md`
4. `docs/ARCHITECTURE.md`
5. `docs/PRODUCT.md`
6. `docs/ROADMAP.md`
7. `docs/PROJECT_STATE.md` (nåværende status)

Motsier dokumentasjon og kode hverandre: ikke velg én side i stillhet. Påpek konflikten og avklar den før du fortsetter.
