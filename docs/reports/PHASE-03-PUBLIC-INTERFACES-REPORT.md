# Phase 03 · Remaining public interfaces

> Screenshot archives and comparison images referenced below are local review files excluded from Git.

15 December 2026 · **GO for local frontend review**. Public release still requires approved legal wording and real organizer data.

## Delivered

- `/workshops/[slug]` resolves all 14 fictional listings from Home and Explore. Each has a category poster, organizer, local time, date, location, price, registration state, description, outcomes, requirements and related listings. Unknown slugs return HTTP 404 with a link to Explore.
- Open listings use clearly marked, reserved HTTPS `.example` links in a new tab. These destinations do not accept registrations. Other listings disable Apply. Save is temporary, Share copies the link, and Report validates in a keyboard-accessible dialog without transmitting data.
- `/about` explains WORKSHOP and organizer responsibilities. `/contact` validates all fields, focuses errors and simulates submission locally. `/privacy` and `/terms` have linked sections and visible temporary draft notices.
- Kept the shared shell, Blueprint themes and Phase 02C fonts. Server pages use local typed fixtures. No new dependencies, authentication, backend, email or environment changes.

## Visual evidence

Live Figma reached its quota. Comparisons show the [recovered Figma design](../FIGMA-HANDOFF.md) on the left and Chrome on the right. References were rendered from saved paths and glyphs in `WORKSHOP-V1-mobile-account-2026-12-10.fig`.

| Page and frame | Comparison |
| --- | --- |
| Details 37:971 (`phase-03/details.webp`) · 37:1067 mobile (`phase-03/mobile.webp`) | Desktop poster 848 × 500 at (48, 440) and mobile poster 358 × 300 at (16, 430) match. Retained fixture organizer, price and deadline. Used three ranked results per [MASTER MASTER](https://docs.google.com/document/d/1fW8pEOw3TqnadLW5vROv21ig5_9ZPane/edit), including on mobile. No unverified organizer site links. |
| About 37:1122 (`phase-03/about.webp`) | Hero artwork and line breaks match. Shared navigation includes the theme control. |
| Contact 37:1172 (`phase-03/contact.webp`) | Form starts at (712, 454). The required subject field and preview notice shift the lower controls. |
| Privacy 31:568 (`phase-03/privacy.webp`) · Terms 31:610 (`phase-03/terms.webp`) | Preserved the contents rail and reading column. Used Cabinet Grotesk for the older Inter layouts and added the sections missing from the draft body. |

Mobile (`phase-03/mobile-themes.webp`) · Tablet (`phase-03/tablet-themes.webp`) · Desktop (`phase-03/desktop-themes.webp`) show light and dark browser views. 34 original PNGs (`PHASE-03-PUBLIC-SCREENSHOTS.zip`) include 30 full-page captures at 390, 768 and 1440 px plus validation, report, sticky Apply and 404 states. Other breakpoints and dark mode adapt the available frames. No exact-match claim for views without a corresponding reference.

## Verification

- `npm run verify` passed ESLint, Next route types, TypeScript and the production build.
- `npm test -- --config build/phase02c/managed.ts` passed **47/47** in 44.7 s. The existing local runner uses the complete suite with Chrome and a separately managed production server on port 3131.
- Independent Playwright QA found no horizontal page overflow across 200 checks from 320–1440 px. Review caught a split poster word, a skipped sticky action after anchor jumps and inconsistent Save labelling. Fixed all three and added regression tests for wrapping and jumps. Verified keyboard focus, Escape, preview validation, copy and theme controls. Screen readers and additional browser engines remain untested.
- `git diff --check` and `git diff --cached --check` passed. Git warned about existing README line endings. Branch `feat/phase-01-foundations` retains earlier unstaged and untracked work. Nothing staged, committed, pushed, merged or deployed.

## Changed files

- `src/app/(public)/` — five route pages, `public.css`, `about/about.css`, `contact/{contact.css,contact-form.tsx}` and `workshops/[slug]/{details.css,not-found.tsx}`.
- `src/features/discovery/` — `workshops.ts`, `workshop-details.ts`, `workshop-card.tsx`, `preview-save.tsx`, `apply-link.tsx`, `detail-actions.tsx`. Shared legal layout in `src/features/legal/{legal-page.tsx,legal.css}`.
- `tests/{routes-and-theme,public-interfaces}.spec.ts`, this report, `phase-03/` comparisons and the screenshot ZIP.

Next step is owner review of the five interfaces. Keep the contact and reporting previews local. Approved public contact channels, legal copy, organizer destinations and the existing [font release considerations](../FONT-ASSETS.md) remain production work.
