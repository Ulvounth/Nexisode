# Nexisode

A mobile app for following TV series, so you can see what is new and what is coming without opening one streaming app after another.

![Three Nexisode screens: the overview, a series page and the list of followed series](docs/screenshots.png)

_The screenshots show the Norwegian interface. The app is also available in English and follows the phone's language._

**Status:** in development. The core features work, but the app is not published in the app stores yet. It has been tested on Android; iOS testing is planned.

## Features

- Search for series and see their status, seasons, episodes, original network or streaming service, and next airing
- Follow series and get an overview of episodes today, in the next 7 days and recently published
- Mark episodes as watched, mark everything up to a chosen episode, and see what to watch next
- Accounts with email and password, verification codes for sign-up and password reset, and account deletion in the app
- English and Norwegian, light and dark mode

## Built with

- React Native, Expo and Expo Router
- TypeScript in strict mode
- TanStack Query for data fetching and caching
- Supabase for authentication and Postgres with Row Level Security
- Zod to validate responses from the TVmaze API
- Jest for tests

## Design choices

- All TVmaze code lives in one module. The user interface only sees the app's own domain types.
- A rate limiter keeps the number of requests to TVmaze within its limits.
- Row Level Security restricts every user to their own rows, and the app only accepts a publishable Supabase key.
- The login session is kept in the device's secure storage.
- The date logic is tested in several time zones (Oslo, Los Angeles and Auckland).
- Screens that fetch data have loading, empty and error states.

## Getting started

You need Node.js, npm and the Expo Go app on your phone, in a version that supports Expo SDK 58.

```sh
npm install
npm start
```

Scan the QR code in the terminal with Expo Go. The phone and the computer must be on the same network.

Searching and reading about series only needs TVmaze. Accounts, following and watched episodes need your own Supabase project:

1. Copy `.env.example` to `.env` and fill in the project URL and the publishable key.
2. Link the project and apply the database migrations:

   ```sh
   npx supabase login
   npx supabase link
   npx supabase db push
   ```

3. For sign-up and password reset, add `{{ .Token }}` to the "Confirm sign up" and "Reset password" email templates, and set the email code length to 6. Editing the templates requires custom SMTP in Supabase.

## Scripts

| Command             | What it does                    |
| ------------------- | ------------------------------- |
| `npm start`         | Starts the Expo dev server      |
| `npm run typecheck` | Type checks with TypeScript     |
| `npm run lint`      | Runs ESLint and Prettier checks |
| `npm test`          | Runs the Jest tests             |

## Documentation

The project documentation is written in Norwegian.

| File                                           | Contents                           |
| ---------------------------------------------- | ---------------------------------- |
| [docs/PRODUCT.md](docs/PRODUCT.md)             | What the app does, terms and scope |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)   | How the code is built              |
| [docs/DECISIONS.md](docs/DECISIONS.md)         | Why things were chosen             |
| [docs/ROADMAP.md](docs/ROADMAP.md)             | Planned work and order             |
| [docs/PROJECT_STATE.md](docs/PROJECT_STATE.md) | Current status and next task       |

Working rules for development, including for Claude Code, are in [CLAUDE.md](CLAUDE.md).

## Data and legal

Series and episode data comes from [TVmaze](https://www.tvmaze.com) and is licensed under CC BY-SA. Images are loaded from TVmaze's servers. Names, images and titles belong to their owners.

[Privacy policy, terms and support](https://nexisode.andreasulvund.no)
