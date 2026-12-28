# Showmory

Showmory helps concert-goers keep a personal history of the live shows they have attended: artists, dates, venues, cities, countries, ticket prices and listening-history-style statistics.

This repository is a workspace monorepo. The existing Expo app remains the mobile application; the Next.js app provides a responsive web experience on top of the same Spring Boot API.

## Workspace structure

- `apps/mobile`: Expo / React Native application.
- `apps/web`: Next.js App Router application (public landing page, authentication and private dashboard).
- `packages/shared`: shared concert types, API contracts, API client factory and translations.

## Requirements and setup

- Node.js 22.13 or newer.
- npm 10 or newer.

Install workspace dependencies from the repository root:

```sh
npm install
```

Configure the web API origin in `apps/web/.env.local`:

```sh
GIGS_API_URL=https://springboot-backend-513726246973.europe-west1.run.app
NEXT_PUBLIC_SITE_URL=https://your-public-domain.example
```

Start the web application with `npm run dev:web`, which uses the API above, or with `npm run dev:web:local`, which uses a backend running on `http://localhost:8080`. Start the mobile application with `npm run dev:mobile`.

## Quality checks

```sh
npm run typecheck:web
npm run test:web
npm run typecheck:mobile
npm run build:web
```

The GitHub Actions workflow runs both TypeScript checks and the web tests, builds the production image of the website and starts it, and looks for known vulnerabilities in what the website puts online. Nothing is published. It does not bundle the mobile application. The web tests (Vitest and Testing Library) sit next to the files they check, as `*.test.ts` or `*.test.tsx`. Personal pages and authenticated API responses are not indexed or cached. The browser never receives the JWT: Next.js stores it in an HttpOnly, SameSite cookie and forwards it server-side as a Bearer token.

## Search engines

The public pages are listed in `apps/web/src/lib/public-paths.ts`, with their address in each language: French at the root, English under `/en`. The sitemap, the canonical addresses and the links between languages all come from this list. Their texts are in `public-messages.ts`. To add a page, add it to this list, then create its folder under its French address.

The addresses of `PRIVATE_PATHS` are sent with `X-Robots-Tag: noindex`. Do not block them in `robots.ts`: a search engine must be able to open a page to read that it cannot show it. The name of the site is in `site.ts`.
