# WORKSHOP

WORKSHOP is a workshop discovery platform. Visitors will be able to find learning
opportunities and apply on the organizer's external platform. WORKSHOP does not
process registrations, tickets, payments or attendance.

## Develop locally

Use Node.js 22 and npm 10. No application environment variables are required.
Follow [local font provisioning](docs/FONT-ASSETS.md) before starting Next.js
to render the approved typefaces. The app uses fallbacks without those files.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. On Windows, use `npm.cmd` instead of `npm` if
PowerShell blocks the npm script shim.

## Verify

```sh
npm run verify
npx playwright install chromium
npm test
npm audit
```

`verify` runs ESLint, Next.js route type generation, TypeScript checking, and a
production build. The Playwright suite compiles an isolated component fixture and
starts that build on loopback port 3100.
To use an installed Chrome or Edge, set `WORKSHOP_BROWSER_CHANNEL` to `chrome`
or `msedge` instead of installing Playwright Chromium. Use `npm start` to run
the production build manually.

ESLint remains pinned to 9.39.5 because the existing Next.js lint plugin stack
does not support ESLint 10 throughout. ESLint 9 is deprecated; revisit the
compatibility pin after upstream support is available.

## Project status

Through Phase 03, Home, Explore, workshop details, About, Contact, Privacy
and Terms are implemented. Listings are fictional. Apply uses example URLs,
bookmarks are temporary, and contact and report forms send no data. Legal
copy is draft. Authentication, account and administration routes are previews
without access controls. Keep private and production data out of them.

The [milestone reports](docs/reports/) record implementation and verification.
Screenshot archives and visual comparisons referenced there stay local.

- [Application sitemap](docs/SITEMAP.md)
- [Application architecture and design system](docs/ARCHITECTURE.md)
- [Phase 01 implementation report](docs/reports/PHASE-01-IMPLEMENTATION-REPORT.md)
- [Phase 03 public interfaces](docs/reports/PHASE-03-PUBLIC-INTERFACES-REPORT.md)
