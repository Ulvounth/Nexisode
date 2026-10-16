# Arkitektur

Beskriver arkitekturen som faktisk eksisterer. Spekulativ arkitektur hører ikke hjemme her; besluttet retning står i `DECISIONS.md`, planlagt arbeid i `ROADMAP.md`.

Sist oppdatert: 2026-10-16

## Status

**Det finnes ingen applikasjonskode ennå.** Repoet inneholder bare dokumentasjon (fase F0a).

Besluttet retning, ikke bygget: en Expo-klient (React Native, TypeScript) som snakker direkte med TVmaze (seriedata) og Supabase (innlogging og brukerdata). Ingen egen server i MVP-en. Se D-001 til D-007 i `DECISIONS.md`.

## Hva som skal beskrives her

Hver rad fylles ut når tilsvarende kode faktisk finnes, i fasen som er oppgitt.

| Område | Status | Fylles ut i |
|---|---|---|
| Apparkitektur, mappestruktur og moduler | Ikke etablert | F0b |
| Navigasjon (Expo Router) | Ikke etablert | F0b / F1 |
| Eksterne integrasjoner: TVmaze (modul, feilhåndtering, normalisering) | Ikke etablert | F2 |
| Dataflyt (TVmaze og Supabase til skjerm) | Ikke etablert | F2 |
| Miljøvariabler og konfigurasjon | Ikke etablert | F3 |
| Autentisering | Ikke etablert | F3 |
| Database: tabeller, RLS-policyer, migrasjoner | Ikke etablert | F4 |
| API-grenser (hva klienten kan og ikke kan skrive) | Ikke etablert | F4 |
