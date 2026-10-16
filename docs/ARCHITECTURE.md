# Arkitektur

Beskriver arkitekturen som faktisk eksisterer. Spekulativ arkitektur hører ikke hjemme her; besluttet retning står i `DECISIONS.md`, planlagt arbeid i `ROADMAP.md`.

Sist oppdatert: 2026-10-16

## Status

Appen er et Expo-prosjekt (SDK 58, Expo Router) med fanenavigasjon og tomme plassholder-skjermer. Det finnes ingen TVmaze-, Supabase- eller datalagskode ennå.

Besluttet retning, ikke bygget: en Expo-klient (React Native, TypeScript) som snakker direkte med TVmaze (seriedata) og Supabase (innlogging og brukerdata). Ingen egen server i MVP-en. Se D-001 til D-009 i `DECISIONS.md`.

## Prosjektoppsett og struktur

Valgene er begrunnet i D-008 (oppsett), D-009 (faner), D-012 (tester) og D-013 (import-alias).

```text
src/app/_layout.tsx           Rotlayout: Stack med (tabs) og show/[id]
src/app/(tabs)/_layout.tsx    Faner: Oversikt, Søk, Mine serier
src/app/(tabs)/index.tsx      Oversikt (plassholder)
src/app/(tabs)/search.tsx     Søk (plassholder, med midlertidig lenke til en eksempelserie)
src/app/(tabs)/my-shows.tsx   Mine serier (plassholder)
src/app/show/[id].tsx         Seriedetaljer (plassholder, leser id fra URL-en)
src/components/               Delte komponenter (foreløpig PlaceholderScreen)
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
- Lenken fra Søk til `/show/1` er midlertidig og fjernes i F2.

## Tema

`src/theme.ts` eksporterer `colors` og `spacing` som konstanter. Det finnes ingen provider eller kontekst, og bare light-tema (mørk modus er utenfor MVP).

## Hva som skal beskrives her

Hver rad fylles ut når tilsvarende kode faktisk finnes, i fasen som er oppgitt.

| Område | Status | Fylles ut i |
|---|---|---|
| Apparkitektur, mappestruktur og moduler | Grunnoppsett, delte komponenter og tema finnes (se over) | Utvides i F2 |
| Navigasjon (Expo Router) | Faner og rute til seriedetaljer finnes som plassholdere | F2 fyller dem med innhold |
| Eksterne integrasjoner: TVmaze (modul, feilhåndtering, normalisering) | Ikke etablert | F2 |
| Dataflyt (TVmaze og Supabase til skjerm) | Ikke etablert | F2 |
| Miljøvariabler og konfigurasjon | Ingen miljøvariabler ennå | F3 |
| Autentisering | Ikke etablert | F3 |
| Database: tabeller, RLS-policyer, migrasjoner | Ikke etablert | F4 |
| API-grenser (hva klienten kan og ikke kan skrive) | Ikke etablert | F4 |
