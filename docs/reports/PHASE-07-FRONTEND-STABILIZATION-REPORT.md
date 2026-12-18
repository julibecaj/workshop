# Phase 07 · Frontend integration and stabilization

18 December 2026 · Local frontend only · `feat/phase-01-foundations` from `850de95`

## Corrections

- Home’s native form reloaded the document and reset the profile and shortlist. Next Form now preserves both through Explore. Desktop facets support Escape, chip removal keeps focus and mobile drawers close on a desktop resize.
- WebKit skipped the first link and restored focus to the wrong element after a pointer opened a dialog. Explicit skip-link tab stops and focused triggers fix those paths. Improved bookmark focus contrast, contact error announcements and small breadcrumb, consent and privacy targets.
- Saved removal targets the next or previous action in the sorted list, then the empty-state link. Settings updates errors functionally and ignores obsolete avatar checks. Shared validation enforces 2 MB and 256 × 256 px for avatars. Each preview revokes its own object URL. Save feedback restores focus after controls are enabled unless the user moved away.
- Concurrent admin image checks merge with the latest edits. Invalid images require replacement or discard. The editor waits for hydration. In-app links confirm discard, Back/Forward restores separate drafts and related fictional records, and pending content respects later publication and slug locks.
- Shared email, password, hydration and dialog code replaces duplicate logic. The root holds document-lifetime previews, with draft consumers separate from committed sample records. Fixtures stay in the admin module graph. No backend, identity, upload, delivery or dependency changes.

## Visual and accessibility evidence

Live Figma context and screenshot requests hit the Starter quota. Used the [recovered designs](../FIGMA-HANDOFF.md) and MASTER MASTER. Compared 20 desktop and 10 mobile page references, the empty collection, mobile menu and filters. Adjusted mobile Home spacing, Saved card arrows and empty-state alignment. Recovered renders show thinner display strokes in places. Approved Thunder LC weights remain in use. Preserved the approved fonts, Blueprint colors, illustrative artwork and functional preview disclosures. Tablet, dark and support screens are adaptations where no frame exists.

Local WebP comparisons show the recovered frame first where available, then the browser in light and dark. Evidence stays Git-ignored.

| Area | Desktop | Tablet | Mobile |
| --- | --- | --- | --- |
| Home | [36:688](phase-07/home1440.webp) | [768](phase-07/home768.webp) | [45:2261](phase-07/home390.webp) |
| Explore | [36:848](phase-07/explore1440.webp) | [768](phase-07/explore768.webp) | [45:2330](phase-07/explore390.webp) |
| Login | [41:1226](phase-07/login1440.webp) | [768](phase-07/login768.webp) | [45:2384](phase-07/login390.webp) |
| Saved | [41:1629](phase-07/saved1440.webp) | [768](phase-07/saved768.webp) | [45:2414](phase-07/saved390.webp) |
| Editor | [42:2049](phase-07/new1440.webp) | [768](phase-07/new768.webp) | [390](phase-07/new390.webp) |

[Before Home](phase-07/before-home390.webp) · [Before Saved](phase-07/before-saved1440.webp) · [Removal focus](phase-07/focus.webp) · [Empty 41:1759](phase-07/empty.webp) · [Avatar error](phase-07/avatar.webp) · [Recovered draft](phase-07/recovery.webp) · [Rejected poster](phase-07/reject.webp) · [Menu 45:2658](phase-07/menu.webp) · [Filters 45:2448](phase-07/filters.webp)

Independent Chromium QA checked nine screens at 320, 768, 1024 and 1440 px in both themes. All 72 views fit, all nine skip links worked and 3,516 opaque-background text samples passed contrast thresholds. Sampling excludes images, gradients, transparency and placeholders. Keyboard and accessible name, description, role and focus assertions supplement visual checks. Chromium accessibility snapshots confirmed Contact and Register errors, Settings, filter and admin dialog names, and the MFA textbox. No active screen reader was available for speech testing. WCAG conformance remains unverified.

## Verification and handoff

- Changes span root and area layouts, Home, Contact, public and admin styles, public header, shared UI, admin, auth, discovery and member features. Updated Playwright config and font, member and discovery tests. Added `tests/{admin,frontend,member}-stability.spec.ts`. Updated README, architecture, sitemap and this report.
- [Architecture and integration boundaries](../ARCHITECTURE.md#frontend-integration-boundaries) cover discovery, sessions, profiles, bookmarks, admin, media, contact and reports. Future login is shared. Server authorization, mandatory administrator MFA, private storage, bounded media decoding, real delivery and data policies remain deferred. Preview data, including selected files, survives same-document navigation only. Reload clears it.

- `npm run verify` passed lint, route generation, TypeScript and production build. `npm test -- --browser=all --reporter=list` passed **312/312** in 6.7 minutes with the checked-in two-worker configuration. Chromium 153, Firefox 155 and WebKit 26.6 each passed all 91 original and 13 new cases. Widths span 320–1440 px in both themes. Only Chromium exposes the CDP glyph check. All engines verify font responses, loading and computed roles.
- Earlier runs exposed Windows sandbox Firefox page creation failures, timeouts under concurrent capture, WebKit focus loss and two test races. The final run used local browsers outside the sandbox. Tests now wait for the active form and destination route. The clean-checkout commands in README need no ignored config. A separate fresh checkout was not exercised.
- Independent source review led to retaining related records and handling rejected files before save. Security review found no blocker for fictional previews. Git diff checks passed. Changes are local and unstaged.

**GO for external frontend review.** No remaining local blockers. Verify screen-reader behavior, fresh-checkout provisioning and live visual references before release. The frontend has no real access controls. Stop here for owner review.
