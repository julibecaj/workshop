# WORKSHOP

WORKSHOP is a centralized workshop discovery platform. It allows users to discover
workshops, search and filter opportunities, maintain private profiles, save
workshops, and apply through external organizer registration platforms.

Workshop applications redirect users to the organizer's external registration
platform. WORKSHOP does not handle registrations, ticketing, payments, attendance
tracking, or organizer accounts.

## Current technology stack

- Next.js
- React
- TypeScript
- Tailwind CSS
- ESLint
- npm

## Planned integrations

- Supabase PostgreSQL
- Supabase Auth
- Supabase Storage
- Vercel

## Installation

```bash
npm ci
```

## Development

```bash
npm run dev
```

Open `http://localhost:3000`.

## Code quality

```bash
npm run lint
npx tsc --noEmit
npm run build
npm start
```

## Documentation

- [Application sitemap](docs/SITEMAP.md)

## Repository

- Repository: https://github.com/julibecaj/workshop
- Branch: `main`

## Project status

**Phase 0 - Project Foundation**

Production design and actual feature development have not started. The current
pages are placeholders; authentication, authorization, database integration, and
production visual design are not implemented.
