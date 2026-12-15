# WORKSHOP — Phase 02 Figma and frontend implementation report

## A. Executive summary

Implemented the D-018 public frontend milestone: shared guest navigation and footer, Home, Explore, workshop cards, and fictional discovery interactions. The original 20 routes remain; detail, other public content, authentication, member, and admin content remain placeholders. The review gate is **CONDITIONAL GO**: the archive-backed public implementation is reviewable, but live desktop and Home/mobile renders, dedicated dark/tablet references, and the intended display/decorative fonts could not be authenticated or provisioned for this review.

## B. Figma access and design evidence

- [Workshop Platform](https://www.figma.com/design/fXKxDrLExVRZ3LZcbGTfVq/Workshop-Platform?node-id=15-2), Figma key `fXKxDrLExVRZ3LZcbGTfVq`. Opened a read-only MCP session and verified live mobile Explore [51:2818](https://www.figma.com/design/fXKxDrLExVRZ3LZcbGTfVq/Workshop-Platform?node-id=51-2818) with both context and an actual rendered viewport.
- The Starter-plan call limit blocked live Home/Explore desktop, mobile Home, the filter/menu screenshots, metadata, and the requested prototype inspection. The browser fallback reached the file sign-in screen. No request for public sharing or Figma edit was made.
- Rendered the original public frames offline from `WORKSHOP-V1-mobile-account-2026-12-10.fig` after locating the recovered frame inventory: [36:688](https://www.figma.com/design/fXKxDrLExVRZ3LZcbGTfVq/Workshop-Platform?node-id=36-688) Home desktop, [36:848](https://www.figma.com/design/fXKxDrLExVRZ3LZcbGTfVq/Workshop-Platform?node-id=36-848) Explore desktop, [45:2261](https://www.figma.com/design/fXKxDrLExVRZ3LZcbGTfVq/Workshop-Platform?node-id=45-2261) Home mobile, [45:2330](https://www.figma.com/design/fXKxDrLExVRZ3LZcbGTfVq/Workshop-Platform?node-id=45-2330) Explore mobile, [45:2448](https://www.figma.com/design/fXKxDrLExVRZ3LZcbGTfVq/Workshop-Platform?node-id=45-2448) mobile filters, and [45:2658](https://www.figma.com/design/fXKxDrLExVRZ3LZcbGTfVq/Workshop-Platform?node-id=45-2658) mobile menu. These are not labeled as current live Figma captures. See the [handoff inventory](../FIGMA-HANDOFF.md).
- Google Drive successfully yielded Word text for [MASTER MASTER](https://docs.google.com/document/d/1fW8pEOw3TqnadLW5vROv21ig5_9ZPane/edit) and [Specification v2.1](https://docs.google.com/document/d/1JxBUDEHqxR6cZ1OJHTwAfYi0RCY_HXiw/edit). The master takes precedence over older recovery gaps. The functional discovery rules take precedence over illustrative Figma values.

## C. Repository status

Branch `feat/phase-01-foundations`. Starting/current HEAD `313ffb1483d3b1b32804155e8d2815e4739468de`; original comparison base `52e8855`. Start: 27 unstaged tracked and 26 untracked files. End: 27 unstaged tracked and 40 untracked files, no staged changes or deletions. Phase 01/01B work remains uncommitted. No commit, push, merge or deployment.

## D. Implementation inventory

| Change | Files |
| --- | --- |
| Modified tracked files | `.gitignore`; `src/app/(public)/page.tsx`; `src/app/(public)/workshops/page.tsx`; `src/app/layout.tsx` (point the browser icon to the recovered Pixel W asset rather than request a missing favicon) |
| Modified prior untracked files | `src/app/(public)/layout.tsx`; `tests/routes-and-theme.spec.ts` (only the two intentionally changed public heading expectations and test label; original route/landmark assertions retained) |
| Added visual assets | `public/brand/home-mark.svg`, `home-mark-mobile.svg`, `explore-mark.svg`, based on the original square vector positions |
| Added shell and style | `src/components/layout/public-header.tsx`, `public-footer.tsx`; `src/app/(public)/public.css` |
| Added discovery module | `src/features/discovery/workshops.ts`, `discovery-search.ts`, `discovery-controls.tsx`, `workshop-card.tsx`, `preview-save.tsx` |
| Added testing and docs | `tests/public-discovery.spec.ts`; `docs/FIGMA-HANDOFF.md`; this report |
| Deleted files / dependencies | None. No application dependency or lockfile changes. OpenFig CLI 0.6.0 was installed outside the repository solely for local reference rendering. |

The public route group owns the shell, with navigation under `src/components/layout` and discovery logic, fixtures, and card presentation under `src/features/discovery`. Home, Explore results and cards are server-rendered. Client boundaries handle active navigation/menu, search/filter controls, and preview saves. The same theme provider and token definitions are reused.

## E. Visual implementation and comparison

- **Home:** Desktop split editorial hero and original lime artwork over the Blueprint grid; stacked mobile hero with the separate mobile mark. Includes search, featured cards, curiosity CTA, three steps, account CTA and footer from the inspected frames. No unsupported sections were added.
- **Explore:** Full-width blue hero, actual result count, desktop facets, mobile/tablet filter dialog, sorting, card grid, empty and load-more states. Grid adapts to 1/2/3 columns without horizontally scrolling at the tested sizes.
- **Shared components:** Guest wordmark, Explore/About/Contact, auth entry points, active link indication, theme selector, native keyboard-accessible mobile menu, and sitemap-linked footer. The legal links route to placeholders; no legal claims or contact details were invented. The redesigned catalog cards preserve motif and proportions while exposing functional title, organizer, date, location, price/status, preview save, and detail link.
- **Compared:** Full-scroll implementation captures were made for Home and Explore, both themes, at 390 × 844, 768 × 1024, and 1440 × 900. The light desktop and mobile captures were checked against the offline reference frames; mobile Explore was also checked against the live viewport capture. Adjustments made after comparison: desktop hero artwork reaches the canvas edge; mobile Home headline rhythm, Explore hero height and poster text placement follow the recovered structure more closely. Dark and tablet are validated adaptations, not matches to unavailable frames.
- **Differences:** Existing approved typography tokens and fonts take priority over the oversized Thunder and OffBit artwork in the mockups. The system fallbacks change glyph width, line breaks and density. Actual fixture count and 12-card initial pagination override illustrative count/selections. The visible bookmark replaces the duplicate artwork arrow while the actual detail link remains in the card. Accessible control borders, touch targets and theme placement differ where the design did not specify them. No pixel-perfect claim.

## F. Mock data and interactions

Fourteen deterministic fictional workshops, five fictional organizers, five categories, four location labels and three delivery formats, with free and paid fixtures, multiple registration states, and a fixed 13 Dec 2026 snapshot. No real listing, pricing, organizer endorsement or registration availability is implied. Graphic fallback posters use the recovered editorial visual language; there are no random external image URLs.

Search matches title, organizer, topic, category and location with diacritic folding, trims to 100 characters and debounces edits by 300ms. Filters use AND between dimensions and OR within each dimension; sort supports upcoming, recent, open deadlines and query relevance. URLs carry search/filter/sort state; malformed choices are ignored. Clear/reset, no results, load more, category selections, keyboard dismissal/focus restoration and preview saves are operational. Saves are ephemeral on each rendered card and reset on reload. Detail links reach existing placeholders. The pure fixture query and typed records can later be replaced by a server data source without changing the view contract. No database, auth, registration endpoint or other production service exists in this flow.

## G. Verification evidence

| Command / evidence | Result |
| --- | --- |
| `npm.cmd ci --fetch-retries=0 --fetch-timeout=15000` | **Pass.** 377 packages installed. Existing ESLint 9.39.5 unsupported-version warning. |
| `npm.cmd audit --fetch-retries=0 --fetch-timeout=15000` | **Pass.** 0 vulnerabilities reported. |
| `npm.cmd run verify` before changes | **Pass.** Lint, type generation, TypeScript, build and static generation 20/20. |
| `$env:WORKSHOP_BROWSER_CHANNEL = 'chrome'; Remove-Item Env:NO_COLOR -ErrorAction SilentlyContinue; npm.cmd test` before changes | **Pass.** All 28 foundation tests (41.9s). |
| `npm.cmd run verify` after changes | **Pass.** After moving the dialog ref callback out of render evaluation, lint/type/build succeeded. Final build compiled in 1162ms, generated 20/20 static pages and lists `/workshops` as request-rendered for shareable query results. |
| `$env:WORKSHOP_BROWSER_CHANNEL = 'chrome'; Remove-Item Env:NO_COLOR -ErrorAction SilentlyContinue; npm.cmd test` after changes | **Final pass: 33/33 in 35.5s**, including all five new tests. The first two runs each passed 32/33: first the new URL assertion did not allow the native GET form’s empty location parameter, then the console check identified a real `/favicon.ico` 404. The URL assertion now checks the actual query/filter contract and the root points to the existing recovered Pixel W SVG, not a new logo. The no-console-error assertion was retained. |
| `node node_modules/next/dist/bin/next start --hostname 127.0.0.1 --port 3101` with Playwright Chrome channel and full-page capture | **Pass.** 12 implementation PNGs; each route returned 200, images loaded, viewport had no horizontal overflow, both modes applied. Screenshot/baseline comparison was manual. |
| `git diff --check 52e8855`; `git diff --cached --check`; `git status --short --branch --untracked-files=all`; `git apply --numstat -z -` on bundle patch | **Pass.** No whitespace errors or staged changes; existing README CRLF conversion notice only. ZIP verification covered 71 source snapshots, including all 40 untracked files and unchanged dependency manifests. The 12 implementation PNGs and six offline Figma reference PNGs are in separate verified ZIPs. |
| Firefox, WebKit, screen-reader tooling, live dark and tablet comparison | **Not executed.** No cross-browser/AT sign-off or approved dark/tablet reference asserted. |

## H. Technical debt

Thunder/OffBit remain blocked on the documented font permissions. Reconfirm production brand assets and source-of-truth dark/tablet live frames; local Figma exports are dated and the live tool quota prevented complete source reconciliation. Prototype animation/transition details remain unverified. Follow up on assistive-technology behavior and cross-browser dialog/focus parity. ESLint 9.39.5 remains the existing compatibility pin. Details, auth, account, and admin preview routes are deliberately not product-complete.

## I. Scope compliance

No Supabase, migrations, RLS, real authentication, authorization, MFA, persistence, organizer/publishing workflows, payment, registration, email, or deployment. No changes to the approved Figma file and no redesign exploration. Test and screenshots are local. The source bundle excludes credentials, private machine paths, licensed font binaries, dependencies, and build output.

## J. Final verdict

**CONDITIONAL GO** for external review of this frontend milestone. The functionality and preserved foundation are verified in Chromium. Final visual approval still needs the identified live-reference gaps, licensed typography or approved fallbacks, and sign-off on the documented adaptations. Do not treat preview saves or placeholder detail routes as production features.

## K. Recommended next milestone

Review this handoff and the side-by-side reference captures. After approval, complete the shared frontend components and remaining public interfaces (workshop detail first, then About, Contact and legal views) against approved visual references; keep backend integration and real authentication outside that milestone.
