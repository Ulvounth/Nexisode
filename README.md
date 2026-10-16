# EpisodeHub

Mobilapp for å følge TV-serier og kommende episoder. Seriedata kommer fra TVmaze, brukerdata (fulgte serier, sette episoder) skal ligge i Supabase. Appen er bygget med Expo, React Native og TypeScript.

Prosjektet er under oppbygging. Gjeldende status står i [docs/PROJECT_STATE.md](docs/PROJECT_STATE.md).

## Kom i gang

Du trenger Node.js, npm og appen Expo Go på mobilen (versjonen må støtte Expo SDK 58).

```sh
npm install
npm start
```

Skann QR-koden som vises i terminalen med Expo Go. Mobilen og PC-en må være på samme nettverk.

## Scripts

| Kommando | Hva den gjør |
|---|---|
| `npm start` | Starter Expo-utviklingsserveren |
| `npm run typecheck` | Typesjekker med TypeScript (`tsc --noEmit`) |
| `npm run lint` | Kjører ESLint og Prettier. Legg til `-- --fix` for å rette formatering |

## Dokumentasjon

| Fil | Innhold |
|---|---|
| [docs/PROJECT_STATE.md](docs/PROJECT_STATE.md) | Gjeldende status og neste oppgave |
| [docs/PRODUCT.md](docs/PRODUCT.md) | Hva appen skal gjøre, begreper og scope |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Hvordan koden er bygget |
| [docs/DECISIONS.md](docs/DECISIONS.md) | Hvorfor noe er valgt, og åpne valg |
| [docs/ROADMAP.md](docs/ROADMAP.md) | Planlagt arbeid og rekkefølge |

Arbeidsregler for utvikling (også for Claude Code) står i [CLAUDE.md](CLAUDE.md).
