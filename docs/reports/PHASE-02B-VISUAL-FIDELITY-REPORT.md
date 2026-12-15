# WORKSHOP — Phase 02B visual fidelity corrections

> Screenshot archives and comparison images referenced below are local review files excluded from Git.

**Review verdict: CONDITIONAL GO.** Home, Explore and their shared public navigation, cards and overlays are ready for visual review. Exact display-font and live Figma sign-off remain open. This milestone does not authorize implementation of the remaining screens.

## Corrections

- Mobile menu: fixed white-on-white theme text and indicator; kept Light, Dark and System. Moved Saved workshops into the primary visual hierarchy after Explore, and aligned the navigation rows, account actions and legal links with the reference. Theme remains an explicit accessible control.
- Display and poster typography: fitted the existing licensed/system stacks to the available column width, keeping intended words and poster lines intact at narrow mobile and compact desktop widths. No font, brand palette or design-system token was replaced.
- Home: restored the desktop hero split, art height, editorial line rhythm and the mobile placement of the original pixel mark. Adjusted public gutters, desktop hierarchy and mobile flow.
- Explore: aligned the hero and search grid, reduced desktop facet clutter, restored the mobile control rhythm and first-card placement, and gave narrow viewports enough room for all sort labels. Posters now match the reference proportions more closely. Card details, bookmarks and real fixture state remain available.
- Filters and footer: mobile filters occupy the viewport with full-width labeled facets and separate Close, Apply and Reset controls; tablets retain the side panel. Footer insets and grouping match the mobile flow and the desktop Explore footer uses the compact reference layout.

## Visual evidence

Before/after visual evidence (`PHASE-02B-VISUAL-EVIDENCE.zip`) includes full-page local Chromium captures in light and dark at 320, 390, 768, 1024 and 1440 CSS pixels, menu/filter captures and six side-by-side comparisons. The original Figma renders in the bundle are from the existing backup, not newly downloaded live renders.

| Design frame | Comparison |
| --- | --- |
| [36:688 Desktop Home](https://www.figma.com/design/fXKxDrLExVRZ3LZcbGTfVq/Workshop-Platform?node-id=36-688) | Header, split hero, 640 px artwork region, search and featured-card rhythm |
| [36:848 Desktop Explore](https://www.figma.com/design/fXKxDrLExVRZ3LZcbGTfVq/Workshop-Platform?node-id=36-848) | 300 px hero, search/facet grid, card proportions and compact footer |
| [45:2261 Mobile Home](https://www.figma.com/design/fXKxDrLExVRZ3LZcbGTfVq/Workshop-Platform?node-id=45-2261) | Three headline rows, hero mark, search and stacked footer |
| [45:2330 Mobile Explore](https://www.figma.com/design/fXKxDrLExVRZ3LZcbGTfVq/Workshop-Platform?node-id=45-2330) | Hero, search, filter/sort row, result count and single-column cards |
| [45:2448 Mobile filters](https://www.figma.com/design/fXKxDrLExVRZ3LZcbGTfVq/Workshop-Platform?node-id=45-2448) | Full-screen layout, header position, full-width rows and actions |
| [45:2658 Mobile navigation](https://www.figma.com/design/fXKxDrLExVRZ3LZcbGTfVq/Workshop-Platform?node-id=45-2658) | Primary link order, row rhythm, account and legal actions |
| [51:2818 Refined mobile Explore](https://www.figma.com/design/fXKxDrLExVRZ3LZcbGTfVq/Workshop-Platform?node-id=51-2818) | Compared the hierarchy against the [prior live-capture notes](../FIGMA-HANDOFF.md); no new direct screenshot comparison was possible. |

The [master specification](https://docs.google.com/document/d/1fW8pEOw3TqnadLW5vROv21ig5_9ZPane/edit) and D-018 were rechecked. The audit issues supplied in the request were treated as the checklist; no separately named audit file was available in the recovered materials. Current Figma context and screenshot calls returned the Starter-plan quota limit.

Selected light-mode measurements in CSS pixels:

| Check | Before | After | Backup target |
| --- | ---: | ---: | ---: |
| Desktop Home art panel: starting x / height | 720 / 576 | 704 / 640 | 704 / 640 |
| Mobile Home art panel: starting y | 503 | 558 | 558 |
| Mobile Explore first card: starting y / poster height | 599 / 237 | 624 / 217 | 624 / 218 |
| Mobile footer: height | 193 | 169 | 168 |
| Desktop Explore footer: height | 152 | 90 | 90 |
| Mobile filters: width of all five fields / Apply position at 390 × 1000 | Not full-screen | 358 / 800 | 358 / 800 |
| Mobile menu: create-account action y | — | 679 | 680 |

Independent Chromium measurements put the mobile Theme text and indicator at **19.41:1** in light/System (previously **1.00:1**) and **17.23:1** in dark. Final production probes confirmed every sort label fits at 320, 352, 367, 368 and 390 px, and the Explore title fits on one line at 1024 and 1280 px. Menu, filters, fallback fonts, focus restoration and layout were also independently exercised.

## Verification

| Command or check | Result |
| --- | --- |
| `npm.cmd run verify` | Unscoped lint stopped on two pre-existing CommonJS `require()` diagnostics in the approved [Codex hook](../../.codex/hooks/review-gate.cjs). Customization was left untouched. |
| `npm.cmd run lint -- --ignore-pattern '.codex/hooks/review-gate.cjs'` | Passed; only the out-of-scope hook script was excluded. |
| `npm.cmd run typecheck` | Passed route type generation and TypeScript. |
| `npm.cmd run build` | Passed optimized production build and 20/20 static page generation. |
| `npm.cmd test -- --config <temporary-managed-server-config> --workers=1`, with `WORKSHOP_BROWSER_CHANNEL=chrome` | **34 passed in 2.3 minutes**, exit 0. Earlier runners left the default port occupied or stalled after printing test outcomes. The final run inherited the repository suite and pointed to the already-running final production build on port 3106; no runner settings or assertions were changed in the repository for that recovery. |
| Production Chromium captures and geometry checks | Passed for both themes; 32 before and 38 after screenshots, six backup frames and six comparisons. |
| `git diff --check`, `git diff --cached --check`, working-tree snapshot and ZIP integrity | Passed. The existing README line-ending notice remains. The archive contains 86 verified entries. |

## Files changed

- [public.css](../../src/app/(public)/public.css) — public layout, responsive typography, card and control styling.
- [public-header.tsx](../../src/components/layout/public-header.tsx), [public-footer.tsx](../../src/components/layout/public-footer.tsx) — navigation and footer grouping.
- [theme-switcher.tsx](../../src/components/ui/theme-switcher.tsx) — explicit semantic foregrounds for select text and chevron.
- [discovery-controls.tsx](../../src/features/discovery/discovery-controls.tsx) — facet labels and accessible control/overlay structure.
- [public-discovery.spec.ts](../../tests/public-discovery.spec.ts) — viewport, whole-word, modal draft, contrast and persistence regressions.
- This report and the local visual evidence archive. No dependency, font binary, token definition, application route or data-model change.

**Git state:** branch `feat/phase-01-foundations`, HEAD `313ffb1`, unchanged. The checkout went from 28 tracked modifications and 51 untracked files to 28 and 53; the two new files are the review deliverables. Outside the six scoped edits, all 77 snapshotted files were byte-identical. Nothing was staged or deleted.

## Remaining differences and follow-up

- Thunder and OffBit are still blocked under the existing [font permissions](../FONT-ASSETS.md). System display/accent metrics differ visibly from Figma; Cabinet Grotesk remains optional under the existing licensed workflow.
- The theme selector, touch and focus affordances, preview bookmark, status and real fixture count/pagination are intentional adaptations, not attempts to reproduce illustrative mock content. No approved dark or tablet screen was available for direct comparison; these are semantic-token/responsive checks. Firefox, WebKit and assistive technology were not tested.
- No backend, remaining pages, customizations, commit, push, merge or deployment. Review the visual evidence and remaining differences before authorizing any next milestone.
