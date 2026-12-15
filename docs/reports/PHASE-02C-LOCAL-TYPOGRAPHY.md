# WORKSHOP typography · Local activation

> Screenshot archives and comparison images referenced below are local review files excluded from Git.

**GO for local design review.** Home and Explore now render the original
families through `next/font/local`. The four unchanged files are in Git-ignored
`src/assets/fonts/local/`. Their SHA-256 hashes match the archives, build output
and browser responses. [Provisioning and release notes](../FONT-ASSETS.md)
cover the outstanding Thunder and OffBit distribution permissions.

| Face | Chrome 159 rendering evidence |
| --- | --- |
| Cabinet Grotesk Variable WOFF2 | UI 400/500/600/700. Verified on wordmarks, navigation, workshop titles and footer. |
| Thunder Bold LC WOFF2 | 700 on headlines, posters and menu links. Chrome reported `Thunder-BoldLC`. |
| Thunder ExtraBold LC WOFF2 | 800 available for XL/LG styles. Verified `Thunder-ExtraBoldLC` in a browser probe. The refined screens specify 700. |
| OffBit Regular TTF | 400 on accents, desktop dates and mobile result count. Chrome reported `OffBit-Regular`. |

## Figma comparisons

| Screen | Mobile 390 px | Desktop 1440 px |
| --- | --- | --- |
| Home | 45:2261 · 100 px hero (`phase-02c-local/home-mobile.webp`) | 36:688 · 154 px hero (`phase-02c-local/home-desktop.webp`) |
| Explore | 45:2330 · 72 px hero (`phase-02c-local/explore-mobile.webp`) | 36:848 · 132 px hero (`phase-02c-local/explore-desktop.webp`) |

The [recovered Figma file](../FIGMA-HANDOFF.md) supplies zero tracking and
natural line heights of 0.92 for Thunder, 1.24 for Cabinet and 1.10 for OffBit.
Poster titles measure 64/72 px. The backup renders show thinner hairlines
than the actual Bold LC layers. The layer metadata and owner-approved LC cut
govern. OffBit 400 overrides the single Bold eyebrow at `36:735`. Live Figma
was quota-limited. Tablet and dark layouts are responsive adaptations.

## Checks

- `npm.cmd run verify` passed lint, route generation, TypeScript and the
  production build with 20/20 static pages.
- `WORKSHOP_BROWSER_CHANNEL=chrome` with `npm.cmd test -- --config build/phase02c/managed.ts`
  passed **36/36**. The temporary config used the existing suite with a
  separately managed local server. DevTools verified the rendered faces
  and all four Albanian glyphs **ë Ë ç Ç** at every requested weight.
- 24 screenshots, comparisons and measurements (`PHASE-02C-LOCAL-SCREENSHOTS.zip`)
  cover 320, 390, 768, 1024 and 1440 px in both themes, plus menu and filters.
  Independent QA covered 15 widths, keyboard focus and Escape. Fixed the
  368 px sort label and narrow poster wrapping. Playwright line checks passed
  with fonts loaded and requests blocked. Firefox, WebKit and assistive
  technology were not tested.
- Git diff, staged diff, font ignore rules and ZIP integrity passed. Branch
  `feat/phase-01-foundations`, HEAD `313ffb1`, prior changes preserved, nothing staged.

**Scope** · `next.config.ts`, Thunder and OffBit font modules, `public.css`,
`tests/fonts.spec.ts`, architecture, handoff, provisioning and Phase 02C
reports and evidence. No new pages, dependencies, commit, push or deployment.
Review these captures before authorizing further page work.
