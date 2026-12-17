# Phase 06 · Administration interfaces

17 December 2026 · **GO for local frontend review.** All nine routes are public development previews. There is no authorization boundary.

## Delivery

- `/admin` derives publication, draft, member, organizer and support counts from sample records. Recent edits, upcoming listings, deadlines and shortcuts reflect the same state as the tables.
- `/admin/workshops`, `/admin/workshops/new` and `/admin/workshops/[id]/edit` share typed listings. Search, filters, sorting, load more, validation, draft saves, unsaved preview, publication, withdrawal, archiving and restoration run locally. A published slug stays fixed. Restoring an archive leaves it unpublished. Try `creative-coding-lab` as an ID. Unknown IDs offer a safe return.
- `/admin/organizers` separates public details from internal sample contacts and notes. The editor checks duplicates and shows linked listings. `/admin/users` simulates confirmed suspension and reactivation for sample members. Roles and administrator accounts remain read-only.
- `/admin/messages` supports unread, read and resolved messages. `/admin/reports` supports review, resolution and dismissal without changing publication. `/admin/mfa` demonstrates setup, challenge, verification and recovery with the literal sample input `000000`. It issues no credentials or permissions.

The admin layout owns React state. Reloading or leaving the layout resets the preview. The existing theme preference persists separately. The workshop editor warns on navigation, keeps its latest unsaved draft for in-area history navigation and handles `?preview=error` on first save. Use that query on a list to test load failure and retry. Images use revocable local URLs, signature and dimension checks, cover and logo limits and up to five ordered gallery images. No uploads, external registration, live inbox, account changes, storage integration or production actions.

## Design evidence

The [master specification](https://docs.google.com/document/d/1fW8pEOw3TqnadLW5vROv21ig5_9ZPane/edit) governed fields and behavior. Live Figma access was quota-limited. The [recovered Figma file](../FIGMA-HANDOFF.md) supplied six refined desktop frames. The comparisons place the recovered frame on the left and the production Chrome capture on the right.

[Overview 42:1870](phase-06/overview.webp) · [Workshops 42:1930](phase-06/workshops.webp) · [New 42:2049](phase-06/new.webp) · [Edit 42:2127](phase-06/edit.webp) · [Organizers 42:1995](phase-06/organizers.webp) · [Users 42:2205](phase-06/users.webp)

The 240 px desktop rail and x=288 content start follow the frames. Sample counts replace illustrative totals. Additional metadata, status actions, preview notices, theme controls, editor fields and dashboard queues extend the references. Published edits use Save changes. Messages, Reports, MFA, mobile layouts and dark mode adapt existing controls and semantic colors. Small screens use a drawer and stacked table rows.

| Light and dark captures | Desktop | Tablet | Mobile |
| --- | --- | --- | --- |
| Management | [1440](phase-06/desktop-management.webp) | [768](phase-06/tablet-management.webp) | [390](phase-06/mobile-management.webp) |
| Workshop editor | [1440](phase-06/desktop-editor.webp) | [768](phase-06/tablet-editor.webp) | [390](phase-06/mobile-editor.webp) |
| Messages, reports, MFA | [1440](phase-06/desktop-support.webp) | [768](phase-06/tablet-support.webp) | [390](phase-06/mobile-support.webp) |

[63 browser screenshots](PHASE-06-ADMIN-SCREENSHOTS.zip) include the mobile menu, dialogs and MFA states. Images and archive are Git-ignored local evidence.

## Files and verification

- `src/app/admin/` contains the layout, stylesheet and nine routes. `src/features/admin/` contains the preview provider and fixtures, navigation, shared headings, badges, dialogs, tables, image selection, editor, validation, overview and workflows. No dependencies or public/member source files changed.
- Added `tests/admin.spec.ts`, `tests/admin-editor.spec.ts` and `tests/admin-people.spec.ts`. Updated admin headings in `tests/routes-and-theme.spec.ts` and moved the generic responsive grid assertion into an isolated fixture using the compiled stylesheet.
- `npm run verify` passed lint, route generation, TypeScript and the production build. `npm test -- --config build/phase02c/managed.ts --reporter=list` passed **91/91** in 1.4 minutes on Chrome, including all 73 existing tests and 18 new admin tests. All 54 page captures matched the viewport width with no browser errors. The mobile overflow probe flagged only the visually hidden table headings.
- Independent source and security review led to history recovery, confirmation cleanup, pending-save and logo guards, and a validated hostname in the listing preview. The first full run passed 89 of 91 and found a stale error flag after retry and a test matching a hidden navigation link. The rerun uses router query state and the visible link. Visual checks corrected header alignment on Workshops and Organizers.
- Git checks passed on `feat/phase-01-foundations` at `439c020`. Work is local and unstaged.

No local review blockers. Chrome coverage includes 320–1440 px and both themes. Firefox, WebKit, assistive technologies and real security controls remain unverified. The separate browser QA reviewer hit a usage limit. The browser results above come from the primary Playwright runs. Next step is owner review of the frontend.
