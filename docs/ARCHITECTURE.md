# Arkitektur

Beskriver arkitekturen som faktisk eksisterer. Spekulativ arkitektur hører ikke hjemme her; besluttet retning står i `DECISIONS.md`, planlagt arbeid i `ROADMAP.md`.

Sist oppdatert: 2026-10-16

## Status

Appen er et Expo-prosjekt (SDK 58, Expo Router) med én plassholder-skjerm. Det finnes ingen TVmaze-, Supabase- eller datalagskode ennå.

Besluttet retning, ikke bygget: en Expo-klient (React Native, TypeScript) som snakker direkte med TVmaze (seriedata) og Supabase (innlogging og brukerdata). Ingen egen server i MVP-en. Se D-001 til D-008 i `DECISIONS.md`.

## Prosjektoppsett (F0b)

Innhold og begrunnelse for valgene står i D-008.

```text
src/app/_layout.tsx   Rotlayout: Stack-navigator og statuslinje
src/app/index.tsx     Plassholder-skjerm (rute "/")
assets/               Appikoner, referert fra app.json
app.json              Expo-konfigurasjon (scheme, plugins, typedRoutes)
tsconfig.json         strict og noUncheckedIndexedAccess
eslint.config.js      Flat config: eslint-config-expo og Prettier
.prettierrc           Prettier-valg
```

- **Inngangspunkt:** `"main": "expo-router/entry"` i `package.json`. Expo Router leser rutene fra `src/app/`, og hver fil der er en rute.
- **Kode som ikke er ruter** (komponenter, hooks, datalag) skal ligge utenfor `src/app/`. Mappene opprettes først når det finnes kode å legge i dem.
- **Kodekontroller:** `npm run typecheck` (`tsc --noEmit`) og `npm run lint` (ESLint med Prettier).

## Hva som skal beskrives her

Hver rad fylles ut når tilsvarende kode faktisk finnes, i fasen som er oppgitt.

| Område | Status | Fylles ut i |
|---|---|---|
| Apparkitektur, mappestruktur og moduler | Grunnoppsett etablert (se over) | Utvides i F1 og F2 |
| Navigasjon (Expo Router) | Rotlayout med Stack og én rute. Faner og seriedetaljer mangler | F1 |
| Eksterne integrasjoner: TVmaze (modul, feilhåndtering, normalisering) | Ikke etablert | F2 |
| Dataflyt (TVmaze og Supabase til skjerm) | Ikke etablert | F2 |
| Miljøvariabler og konfigurasjon | Ingen miljøvariabler ennå | F3 |
| Autentisering | Ikke etablert | F3 |
| Database: tabeller, RLS-policyer, migrasjoner | Ikke etablert | F4 |
| API-grenser (hva klienten kan og ikke kan skrive) | Ikke etablert | F4 |
