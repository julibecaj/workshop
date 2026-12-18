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
npx playwright install chromium firefox webkit
npm test -- --browser=all
npm audit
```

`verify` runs ESLint, Next.js route type generation, TypeScript checking, and a
production build. The Playwright suite compiles an isolated component fixture and
starts that build on loopback port 3100.
Leave the port free and run the suite after `npm run verify`. For a single
engine run `npm test -- --browser=firefox` or substitute `webkit` or `chromium`.
`npm test` defaults to Chromium. Leave `WORKSHOP_BROWSER_CHANNEL` unset for
the multi-browser suite. The tests use the checked-in Playwright config.
No local review scripts, test credentials or running dev server are needed.
The separate dependency audit queries the npm registry.
To use an installed Chrome or Edge, set `WORKSHOP_BROWSER_CHANNEL` to `chrome`
or `msedge` instead of installing Playwright Chromium. Use `npm start` to run
the production build manually.

ESLint remains pinned to 9.39.5 because the existing Next.js lint plugin stack
does not support ESLint 10 throughout. ESLint 9 is deprecated; revisit the
compatibility pin after upstream support is available.

## Project status

All 22 primary interfaces and the supporting MFA walkthrough are implemented
as a frontend preview. Listings are fictional. Apply uses example URLs,
and contact and report forms send no data. Legal copy is draft.
Authentication, account and administration routes have no access controls.
Use sample data only. A full reload resets in-memory previews. The theme
preference persists separately.

The [milestone reports](docs/reports/) record implementation and verification.
Screenshot archives and visual comparisons referenced there stay local.

- [Application sitemap](docs/SITEMAP.md)
- [Application architecture and design system](docs/ARCHITECTURE.md)
- [Phase 01 implementation report](docs/reports/PHASE-01-IMPLEMENTATION-REPORT.md)
- [Phase 03 public interfaces](docs/reports/PHASE-03-PUBLIC-INTERFACES-REPORT.md)
