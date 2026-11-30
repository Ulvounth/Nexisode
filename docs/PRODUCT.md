# Produkt

Source of truth for hva appen er og skal være. Navnet er Nexisode (D-031, 2026-10-27); repomappen heter fortsatt EpisodeHub. Hvordan det bygges: `ARCHITECTURE.md`. Når: `ROADMAP.md`. Hvorfor: `DECISIONS.md`.

Sist oppdatert: 2026-11-30 (konto, innstillinger og språk for offentlig lansering, F10: «glemt passord» er bygget og håndtestet)

## Problem

Serier ligger spredt på mange tjenester (Netflix, TV 2 Play, NRK, Viaplay m.fl.). For å vite om det har kommet nye episoder må man åpne flere apper hver for seg og lete.

## Mål

Ett mobiltilpasset sted som viser hva som er nytt og hva som kommer for serier man følger, uten å åpne flere strømmeapper.

Kjerneløkken: **finn serie → følg → se hva som er nytt eller kommer → marker som sett.**

## Målgruppe

- **Nå:** utvikleren selv (personlig bruk).
- **På sikt:** offentlig app i App Store og Google Play for alle som ser serier på flere tjenester (brukeren, 2026-10-27: appen skal være tilgjengelig for alle). Appen er internasjonal (2026-10-22): engelsk er grunnspråk og norsk oversettelse (F8). Veien til butikkene er planlagt som F10 (D-030, `ROADMAP.md`).
- MVP-en bygges som personlig app. Valg som ville blokkert en offentlig lansering unngås, og lanseringskravene er samlet i F10 (`ROADMAP.md`).
- Plattformer: Android og iOS. Daglig testing skjer mest på Android. Windows har ingen iOS-simulator, så iOS testes på fysisk enhet hvis tilgjengelig.

## Begreper

| Begrep | Betydning |
|---|---|
| **Ny episode** | Episode som er publisert ifølge TVmaze: `airstamp` har passert, eller, for en episode uten klokkeslett, `airdate` er i dag eller tidligere (se «Episodeoversikten»). Dette er originalpublisering, ikke nødvendigvis når episoden dukker opp hos en norsk tjeneste. |
| **Neste å se** | Første publiserte episode i en serie som brukeren ikke har markert som sett (se «Sette episoder»). |
| **Neste sending** | Neste episode som skal publiseres. Finnes ikke alltid (serien er avsluttet, eller TVmaze har ingen dato). |
| **Originalt på** | Nettverket eller strømmetjenesten TVmaze oppgir for serien (`network` / `webChannel`). Dette er originalplattformen, ikke nødvendigvis hvor serien ligger i Norge. |

## MVP

Målet er den kompakte kjerneløkken over, for én innlogget bruker:

- Søk etter serier.
- Seriedetaljer: info, status, sesonger og episoder, *Neste sending*, og «Originalt på» når informasjonen finnes.
- Innlogging og utlogging.
- Følge og slutte å følge serier, og en liste «Mine serier».
- Episodeoversikt for fulgte serier: *I dag*, *Neste 7 dager* og *Nylig publisert* (se «Episodeoversikten»).
- Markere en episode som sett eller usett, og «marker alt til og med denne som sett» (uten den blir *Neste å se* alltid første episode når man begynner å følge midt i en serie).
- *Neste å se* per fulgt serie.
- Loading-, empty- og error-tilstander på alle skjermer som henter data.
- «Data fra TVmaze» med lenke (krav i TVmazes lisens, se D-003).

## Ikke i MVP

- Varsler og «Nytt siden sist»-dashboard.
- Norsk strømmetilgjengelighet (hvilken tjeneste serien ligger på i Norge).
- Cache eller synk av TVmaze-data i Supabase.
- Sosial eller anonym innlogging.
- Registrering i appen. Innlogging bruker e-post og passord, og kontoen opprettes i Supabase-dashboardet (D-019). Registrering, e-postbekreftelse og passordreset kommer før offentlig publisering (F10 steg 6, med en 6-sifret kode i e-posten, D-030).
- Kontosletting og personvernerklæring. Dette er krav *før offentlig publisering* (F10 steg 3 og 5), men tabellene lages slik at sletting blir enkel (f.eks. `on delete cascade`).
- Offline-modus og manuelt temavalg. Mørk modus som følger telefonen (D-026) og flere språk er planlagt i F8, etter MVP-en.
- Statistikk, anbefalinger, sosiale funksjoner, import fra Trakt eller TV Time.
- Webversjon.

## Brukerflyter (MVP)

1. **Finne og følge en serie:** søk → resultatliste → seriedetaljer → «Følg».
2. **Se hva som er nytt og kommer:** oversikten viser episoder for fulgte serier gruppert i *I dag*, *Neste 7 dager* og *Nylig publisert*.
3. **Markere som sett:** fra episodelisten (eller oversikten) markeres en episode som sett eller usett. «Marker alt til og med denne» brukes for å hoppe inn midt i en serie.
4. **Se neste å se:** per fulgt serie vises *Neste å se* og, når den finnes, *Neste sending*.
5. **Slutte å følge** en serie.
6. **Logge inn og ut.**

## Episodeoversikten

Avgjort med brukeren 2026-10-19. Hvordan det hentes og regnes ut: D-021 i `DECISIONS.md`.

- ***I dag***: episoder som publiseres eller er publisert i dag (enhetens lokale dag).
- ***Neste 7 dager***: i morgen og seks dager frem, uansett ukedag. Ikke kalenderuken, så delen ikke blir tom på søndager. Erstatter arbeidsnavnet «Denne uken».
- ***Nylig publisert***: de 7 dagene før i dag.
- **Hvilken dag en episode hører til:** har den klokkeslett, er det enhetens lokale dag for publiseringstidspunktet, så en amerikansk kveldssending kan havne på neste dag i Norge. Uten klokkeslett (typisk strømmeslipp) hører den til datoen TVmaze oppgir, og den regnes som publisert fra starten av den dagen. Uten dato vises den ikke i oversikten og er aldri *Neste sending*. For serier fra en strømmetjeneste (f.eks. TV 2 Play) retter appen tidspunktet når TVmaze har lagt det et døgn for sent: en serie som kommer fredag kl. 03:00 er fredag, ikke lørdag. Det gjelder strømmetjenester i alle land, bortsett fra plattformer i Japan, der TVmaze har rett (japansk tv skriver «lørdag 24:00» for natt til søndag). Se D-029; avgjort med brukeren 2026-10-26, som vil at appen skal være for alle.
- **Flere episoder av samme serie samme dag** (f.eks. en hel sesong) vises som én rad.
- **Publisert eller ikke i *I dag*:** en rad der episodene allerede er ute, får « · publisert» etter dag og klokkeslett. Står det flere episoder i raden, må alle være ute; en dobbeltepisode der bare den første er ute, har ingen markering. En episode uten klokkeslett regnes som ute fra starten av dagen. De to andre seksjonene har ingen markering, siden alt før i dag er publisert og alt etter ikke er det. Avgjort med brukeren 2026-10-20 (D-022); ordlyden er et forslag som kan endres.
- **Oppdatering:** å dra ned i oversikten henter på nytt det som har feilet eller er over en time gammelt. Det som er ferskt, hentes ikke (TVmaze gir samme svar innenfor timen). «Prøv igjen» henter bare det som har feilet. Feiler en oppdatering på serier oversikten allerede viser, står det «Kunne ikke oppdatere» og oversikten viser det som ble hentet sist. Dag og klokkeslett regnes på nytt når fanen får fokus og når appen kommer tilbake i forgrunnen (hvis det er over et minutt siden sist); dataene hentes ikke på nytt av det (D-024).
- ***Neste sending*** i seriedetaljer er den første episoden som ikke er publisert ennå, med dag og eventuelt klokkeslett på brukerens egen klokke («I dag kl. 20:00», «I morgen», «Fredag 23.10.2026»). Finnes ingen, vises ingenting.
- **Spesialepisoder** er ikke med (D-015). Kan vurderes senere.

## Sette episoder

Avgjort med brukeren 2026-10-21. Hvordan det lagres: D-023 i `DECISIONS.md`. Bygget i F6 (ferdig 2026-10-22).

- **Markering** skjer i episodelisten i seriedetaljer: en sirkel på hver publiserte episode markerer den som sett eller usett. «Marker alt til og med denne som sett» gjøres ved å holde inne på en episode; appen spør først, og markerer så alle publiserte episoder fra starten av serien og til og med den valgte, så man kan hoppe inn midt i en serie. Bevegelsene og teksten er et forslag (2026-10-22), ikke avklart på forhånd. Brukeren prøvde dem i Expo Go samme dag og sa at sirkelen er bra; «hold inne», bekreftelsen og ordlyden ble ikke kommentert.
- **Bare publiserte episoder** kan markeres (samme regel for «publisert» som i oversikten). Episoder som ikke er ute, eller som mangler dato, kan ikke markeres.
- ***Neste å se*** er første publiserte episode i TVmazes rekkefølge som ikke er markert som sett. Finnes ingen (man er à jour), har serien ingen *Neste å se*, og *Neste sending* sier hva som kommer.
- ***Neste å se*** vises i seriedetaljer, ved siden av *Neste sending*. Den vises ikke i Oversikt eller Mine serier, og det er ikke mulig å markere fra oversikten (utenfor F6; kan vurderes senere).
- **Historikken beholdes** når man slutter å følge en serie. Følger man serien igjen, er fremdriften der.
- **Krever innlogging, ikke at man følger serien** (avgjort 2026-10-22, D-023). En innlogget bruker kan markere episoder i alle serier, og *Neste å se* vises for alle. Utlogget vises ingen markering, bare «Logg inn for å markere episoder som sett.».

## Konto, innstillinger og språk (F10)

Avgjort med brukeren 2026-10-27 (D-030). Alt her er bygget; hvert steg avtales for seg (`ROADMAP.md`, «Steg i F10»).

- **Konto, ikke profil.** Appen lagrer e-post, fulgte serier og sette episoder, og samler ikke inn mer (ikke navn, bilde eller fødselsdato). Søk og seriedetaljer krever fortsatt ikke innlogging.
- **Innlogging:** e-post og passord. Nye brukere registrerer seg i appen og bekrefter e-posten med en 6-sifret kode (bygget 2026-10-29, D-035). Appen sier ikke om en adresse allerede har konto. «Glemt passord» bruker samme type kode (bygget 2026-11-30, D-036): e-post, kode og nytt passord, og så er man innlogget. Passordbyttet logger ut andre enheter. Ingen lenker tilbake til appen.
- **Innstillinger** er en egen skjerm bak et tannhjul i headeren, ikke en fane. Den har *konto* (e-post, logg ut, slett konto), *om* (versjon, personvernerklæring, vilkår, «Data fra TVmaze», lisenser, kontakt) og en *språk*-rad. **Bygget 2026-10-27 (D-032):** e-post og «Logg ut» ligger i innstillingene (flyttet fra Mine serier), mens innloggingsskjemaet blir i Mine serier; er man utlogget, viser innstillingene en knapp dit. Versjon, «Data fra TVmaze» og «Slett konto» (D-033) virker, og personvernerklæring, vilkår, lisenser og kontakt åpner de offentlige sidene (D-034, 2026-10-28). Språk-raden vises bare der telefonen har språkvalg per app (iOS, og Android 13 og nyere).
- **Slett konto** fjerner kontoen og alle radene i appen (fulgte serier og sette episoder), med en bekreftelsesdialog (ikke passord på nytt), og logger ut. **Bygget 2026-10-27 (D-033) og håndtestet i Expo Go samme dag.** Sletting kan ikke angres. En offentlig nettside forklarer hvordan man ber om sletting på e-post uten appen (krav fra Google; D-034, publisert 2026-10-28).
- **Språk:** appens egne tekster følger telefonens språk (engelsk eller norsk, engelsk når ingen av dem passer; D-027). Appen har ingen språkvelger; språk per app velges i telefonens innstillinger, og språk-raden kan åpne dem. Innhold fra TVmaze står på originalspråket.
- **Dokumenter:** personvernerklæring og korte vilkår, tilgjengelig i appen og som offentlige nettsider. Ingen analyse og ingen sporing.

## Kjente begrensninger i dataene

- TVmaze oppgir originalplattformen. En lisensiert serie (f.eks. en ABC-serie som ligger på Disney+ i Norge) vises med originalplattformen, ikke den norske. Norsk tilgjengelighet krever en annen datakilde (se «Senere ideer»).
- Hele sesonger kan slippes samme dag (strømmeslipp), og klokkeslett (`airtime`) kan mangle. Datologikk og UI må tåle begge deler.
- TVmaze cacher svar i opptil 60 minutter, så nye data kan komme en time etter at de er registrert.

## Åpne produktspørsmål og antakelser

Ikke avgjort. Avgjøres før fasen som trenger svaret, og flyttes da til denne filen som fast beslutning eller til `DECISIONS.md`.

- Appens egne tekster følger telefonens språk: engelsk og norsk, og engelsk når ingen av dem passer (D-027, bygget i F8 steg 4). De engelske tekstene er Claudes forslag og er ikke lest av brukeren. Innholdet fra TVmaze (beskrivelser, episodenavn) står på originalspråket.
- Antakelse: søk og seriedetaljer krever ikke innlogging; «Følg» og alt som lagres gjør det.

## Senere ideer (ikke MVP-krav)

Hvert punkt krever en eksplisitt beslutning før det planlegges i detalj.

- Varsler når nye episoder publiseres.
- «Nytt siden sist»-dashboard.
- Norsk strømmetilgjengelighet via en ekstra datakilde (f.eks. TMDB watch providers).
- Synk av TVmaze-data til Supabase (for varsler og raskere spørringer).
- Manuelt temavalg (lys eller mørk uavhengig av telefonen). Mørk modus som følger telefonen er planlagt i F8 (D-026).
