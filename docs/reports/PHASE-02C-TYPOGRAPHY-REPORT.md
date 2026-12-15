# WORKSHOP · Phase 02C typography

> Screenshot archives and comparison images referenced below are local review files excluded from Git.

> **Superseded for local development.** See the [local activation report and current screenshots](PHASE-02C-LOCAL-TYPOGRAPHY.md). The results below describe the earlier Cabinet-only build.

**NO-GO for final typography approval.** Cabinet is live in the local build.
Thunder and OffBit are configured but unprovisioned. Neither was served.
Obtain the two web permissions below, then [provision and retest](../FONT-ASSETS.md)
before further page development.

## Fonts and rights

| Original archive | Face and weight | Decision |
| --- | --- | --- |
| `CabinetGrotesk_Complete.zip` | Cabinet Grotesk Variable, upright 400/500/600/700 | Unchanged WOFF2. Bundled ITF FFL v2.0 §§1–2 permits commercial self-hosting on the licensee's site. Keep private. |
| `THUNDER.zip` | Thunder Bold LC 700 and ExtraBold LC 800, upright Web-TT | The PDF permits commercial projects and includes no explicit public hosting grant. Web specimens are present. Obtain [Rajesh Rajput’s](https://rajputrajesh-448.gumroad.com/l/thundertypeface9) confirmation for delivering both WOFF2 files to site visitors. |
| `offbit.zip` | OffBit Regular 400 | Six TTFs, no commercial grant. Obtain [OffBit Regular](https://checkout.power-type.com/products/offbit) and the foundry webfont. [Standard §3.3](https://power-type.com/font-license) covers one domain and 25,000 pageviews if seat and usage limits fit. Confirm the applicable tier against the [EULA](https://power-type.com/eula). |

FontTools verified **ë Ë ç Ç** in the original Cabinet WOFF2, both Thunder LC
weights and OffBit Regular TTF. Recheck the purchased OffBit webfont. No font
was modified, converted, committed or included in the evidence.

## Visual comparison

Figma's live context and screenshot calls hit the Starter quota. OpenFig read
the styles and text layers in `WORKSHOP-V1-mobile-account-2026-12-10.fig`.
Across the four [public frames](../FIGMA-HANDOFF.md), menu and filters, all
50 Thunder layers specify **Bold LC**. XL/LG style descriptions specify
ExtraBold, so 800 remains available in the scale. Of 37 OffBit layers, 36
use Regular. The owner's 400-only instruction supersedes Bold on `36:735`.
Functional dates and result counts retain Cabinet for legibility.

| Backup / before / after | Findings at 390 and 1440 CSS px |
| --- | --- |
| Home 45:2261 mobile (`phase-02c/home-mobile.webp`) · 36:688 desktop (`phase-02c/home-desktop.webp`) | Header wordmark now 24/30 px, previously 22/24. Mobile introduction matches the two reference lines. Hero retains three rows. Fallback display is wider and the mobile curiosity headline takes two lines. |
| Explore 45:2330 mobile (`phase-02c/explore-mobile.webp`) · 36:848 desktop (`phase-02c/explore-desktop.webp`) | Hero stays two lines on mobile and one on desktop. Card titles now 24/26 px. Posters remain visibly shorter than the reference. Twelve fixture results remain visible initially. |

Evidence ZIP (`PHASE-02C-TYPOGRAPHY-EVIDENCE.zip`) contains 40 full-page PNGs
before and after, both themes at 320, 390, 768, 1024 and 1440 px, backup
renders, comparisons and measurements. Tablet and dark are adaptations.
No current live or licensed three-family comparison was possible.

## Verification

- `npm.cmd run verify` passed with Cabinet and in a font-free build. ESLint,
  route types, TypeScript and production generation passed, 20/20 static pages.
  Only the CommonJS hook's `no-require-imports` rule is exempt. The hook is unchanged.
- Chrome 159 with `WORKSHOP_BROWSER_CHANNEL=chrome` passed **35/35** via
  `npm.cmd test -- --config build/phase02c/managed.ts`. The font-free run
  appended `tests/fonts.spec.ts tests/public-discovery.spec.ts` and passed
  **8/8**. The temporary config inherited the suite and used a separately
  managed production server on 3131 after default server teardown stalled.
- Playwright and Chrome DevTools confirmed one successful local WOFF2,
  41,860 bytes, SHA-256 `f71103771c9e32406026b6ea46c7e57cb977d5884e70d0f1beeab91ab2c7abb6`.
  It matched the archive and rendered all four glyphs at every UI weight.
  Computed Cabinet weights were 400 for links, 500 active Explore, 600 Theme,
  700 wordmarks and card titles. Display computed to system-ui 700, accents
  to ui-monospace 400. The font-free test observed zero font responses.
- Independent QA and review identified tablet button, filter, card alignment
  and failed-load wrapping issues. Final Playwright probes passed all five
  widths, including blocked WOFF2 with simulated Thunder sizing. No document
  overflow or broken hero/poster words. Keyboard focus, Escape return, theme
  contrast and reduced-motion checks passed. Firefox, WebKit and assistive
  technology remain untested.
- `git diff --check`, `git diff --cached --check`, `git check-ignore -v` and
  ZIP integrity passed. Existing README line-ending warning only.

**Files** · `eslint.config.mjs`, `next.config.ts`, `src/app/layout.tsx`,
`src/app/(public)/public.css`, `src/styles/design-system.css`,
`src/assets/fonts/{brand-fonts,thunder,offbit}.local.ts`, `tests/fonts.spec.ts`,
`docs/ARCHITECTURE.md`, `docs/FONT-ASSETS.md`, this report and linked evidence.
Turbopack selects each complete family independently. Missing files retain
functional fallbacks.

**Git** · `feat/phase-01-foundations` at `313ffb1`, 29 tracked modifications,
61 untracked files including prior work, nothing staged. No new pages,
dependencies, backend, environment customization, commit, push, merge or deployment.
