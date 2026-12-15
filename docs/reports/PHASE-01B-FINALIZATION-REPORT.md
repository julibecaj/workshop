# WORKSHOP — Phase 01B finalization report

## Verdict: CONDITIONAL GO

The accepted Phase 01 foundation was reviewed, not rebuilt. Cabinet Grotesk is
integrated for local licensed builds. Thunder and OffBit retain the existing
system fallbacks. Close the remaining web-font permissions or explicitly approve
the fallbacks before treating the typography specification as complete. No
Phase 02 work was started.

## Corrections and font inventory

All three supplied archives were located and inspected directly. Commercial and
web rights were assessed separately from file format, weight metadata, and
Unicode coverage. Neither a filename nor an OpenType embedding flag was treated
as a license.

| Archive | Evidence and rights | Verified formats, weights and glyphs | Integration |
| --- | --- | --- | --- |
| CabinetGrotesk_Complete.zip | Bundled `License/FFL.txt`, Indian Type Foundry Free Font License v2.0 (17 Aug 2026), §§1–2: permits commercial use and self-hosted web use on the licensee's own website. Repository distribution outside permitted internal use and modification are restricted. [Official source](https://www.fontshare.com/fonts/cabinet-grotesk). | 9 WOFF2, including an upright variable face with `wght` 100–900. Static 400/500/700 exist; the variable axis also supplies genuine 600. The selected WOFF2 maps all four characters: ë Ë ç Ç. | Original `CabinetGrotesk-Variable.woff2`, 41,860 bytes, declared at **400–700** with `next/font/local`, `font-display: swap` and `--font-cabinet-grotesk`. One unchanged asset; ignored by Git. |
| THUNDER.zip | Bundled `THUNDER/License/License.pdf` grants personal/commercial project use, prohibits modification without permission, and reserves other rights. The archive includes WOFF2 and working CSS/HTML web specimens; the agreement and [author's product listing](https://rajputrajesh-448.gumroad.com/l/thundertypeface9) do not expressly confirm public self-hosting or redistribution. | 72 WOFF2 across Web-TT and Web-PS. Upright Bold **700** and ExtraBold **800**, both LC/HC cuts, each cover ë Ë ç Ç in both formats. | **None.** Retained display system sans. Confirm public self-hosting with the author and select the approved optical cut. |
| offbit.zip | No bundled license document granting commercial use or embedding; metadata points to the foundry. [Power Type's site](https://power-type.com/) distinguishes trial use from a license, and [its OffBit listing](https://checkout.power-type.com/products/offbit) offers commercial license tiers. No applicable project entitlement was supplied; redistribution was not verified. | Six TTF files; **no WOFF2**. `OffBit-Regular.ttf` is **400** and maps ë Ë ç Ç. | **None.** Retained decorative system monospace; obtain licensed Regular webfont and confirm distribution terms. |

The provisioned Cabinet original and the browser-served build asset share SHA-256
`f71103771c9e32406026b6ea46c7e57cb977d5884e70d0f1beeab91ab2c7abb6`.
The [local font workflow](../FONT-ASSETS.md) uses a single ignored asset and keeps
a clean checkout buildable. No files were subset, converted or redistributed.
The CSS font hooks, layout, theme and typography scale remain unchanged.

## Design system review

### Semantic colors

The source token and its Tailwind `--color-<name>` alias resolve to the same values.
A dagger (†) identifies a provisional semantic role or treatment, not a change
to a brand swatch.

| Source token | Light | Dark | Purpose |
| --- | --- | --- | --- |
| `--background` | #F3F6FC | #0B0D14 | Page canvas |
| `--surface` | #FFFFFF | #161B26 | Header, card and control surfaces |
| `--foreground` | #0B0D14 | #FFFFFF | Primary text and neutral content |
| `--muted-foreground` | #586274 | #C7CCD6 | Secondary text, placeholders, disabled labels |
| `--border` | #C7CCD6 | #343D50 | Structural outlines and separators; not sole control boundaries |
| `--control-border` † | #707B8E | #77839A | Neutral field and button boundaries with contrast on canvas and surface |
| `--action` | #0A3DFF | #0A3DFF | Approved primary fill |
| `--action-foreground` | #FFFFFF | #FFFFFF | On-action text; 6.72:1 on primary blue |
| `--action-border` † | #0A3DFF | #4D88FF | Keeps primary button boundaries visible on dark surfaces |
| `--action-hover` † | #0831CC | #0831CC | Darker blue feedback with white labels |
| `--action-active` † | #0729AC | #0729AC | Deeper blue for pressed feedback with white labels |
| `--focus` † | #0A3DFF | #4D88FF | Visible ring against adjacent neutral backgrounds |
| `--link` † | #0A3DFF | #A1BCFF | Dark-theme tint improves text contrast without changing the primary fill |
| `--muted` † | #E8EDF7 | #252E40 | Quiet disabled and badge fills with readable labels |
| `--surface-hover` † | #E8EDF7 | #252E40 | Subtle neutral hover feedback |
| `--surface-active` † | #DDE5F4 | #303B50 | More distinct neutral pressed feedback |
| `--skeleton` † | #E0E7F2 | #303B50 | Non-semantic loading placeholder distinct from its surface |
| `--danger` † | #AD2335 | #FF9BA5 | Invalid field boundary and error text; not the decorative coral |
| `--badge-accent` † | #DDE9FF | #263C6B | Soft Blueprint badge fill without implying status |
| `--badge-accent-foreground` † | #0B0D14 | #DDE9FF | Legible badge text paired with its fill |

Core swatches are theme-invariant: `--blueprint-primary` #0A3DFF,
`--blueprint-mid` #4D88FF, `--blueprint-pale` #DDE9FF,
`--blueprint-white` #FFFFFF, `--blueprint-cool-gray` #C7CCD6 and
`--blueprint-ink` #0B0D14. Dynamic accents are also invariant:
`--blueprint-lime` #B6FF00, `--blueprint-cyan` #00E5FF,
`--blueprint-violet` #B388FF, `--blueprint-yellow` #FFD600 and
`--blueprint-coral` #FF6868. Both sets retain their `--color-blueprint-*`
Tailwind aliases. No semantic alternative mutates these swatches.

### Geometry, fonts and text tokens

Values below are identical in light and dark. Responsive measures are shown
in pixels at a 16px root; the implementation uses rem.

| Token / utility | Light and dark value | Purpose |
| --- | --- | --- |
| `--page-max` | 90rem (1440px) | Maximum inner content width |
| `--page-padding` | 16 / 24 / 32 / 48 / 64px | Inline padding below 640, then at 640 / 768 / 1024 / 1280px |
| `--grid-gutter` | 16px below 768; 24px from 768 | Grid gap |
| `--grid-columns` | 4 below 768; 8 from 768; 12 from 1024 | Responsive columns |
| `--font-sans`; `--font-cabinet-grotesk` | Licensed Cabinet if provisioned; otherwise system-ui, sans-serif | UI |
| `--font-display`; `--font-thunder` | System-ui, sans-serif; Thunder hook unset | Display |
| `--font-decorative`; `--font-offbit` | UI monospace, monospace; OffBit hook unset | Decorative only |
| `--radius-control` | 0.375rem (6px) | Buttons and fields |
| `--radius-panel` | 0.5rem (8px) | Cards and dropdowns |
| `--radius-dialog` | 0.75rem (12px) | Dialog token; no dialog added |
| `--radius-label` | 0.25rem (4px) | Decorative labels |
| Tailwind `rounded-none` / `rounded-full` | 0 / fully rounded | Promotional edges / circular avatars and filter pills |

| CSS size source and Tailwind token | Mobile / tablet / desktop (both themes) | `--line-height` companion | Purpose |
| --- | --- | --- | --- |
| `--size-display-xl` → `--text-display-xl` | 64 / 88 / 112px | 1 | Extra-large display |
| `--size-display-lg` → `--text-display-lg` | 52 / 72 / 88px | 1 | Large display |
| `--size-display-md` → `--text-display-md` | 40 / 52 / 64px | 1.05 | Medium display |
| `--size-display-sm` → `--text-display-sm` | 32 / 40 / 48px | 1.1 | Small display |
| `--size-heading-1` → `--text-heading-1` | 32 / 36 / 40px | 1.2 | Main heading |
| `--size-heading-2` → `--text-heading-2` | 26 / 28 / 32px | 1.25 | Section heading |
| `--size-heading-3` → `--text-heading-3` | 22 / 24 / 24px | 1.3 | Subsection heading |
| `--size-heading-4` → `--text-heading-4` | 18 / 20 / 20px | 1.35 | Minor heading |
| `--text-body-lg` | 18px | 1.5 | Large body |
| `--text-body-md` | 16px | 1.5 | Standard body and fields |
| `--text-body-sm` | 14px | 1.5 | Small body and controls |
| `--text-caption` | 12px | 1.4 | Captions and compact labels |

The typography breakpoints remain 768px and 1024px. Spacing uses Tailwind's
existing 4px scale for approved steps 4/8/12/16/24/32/40/48/64/80/96/128px.
The 2px focus ring and offset are preserved, with a system highlight in
forced colors. No additional arbitrary colors, radii or layout changes were made.

## Source quality and scope

- Reviewed the full Phase 01 source, routes, config and tests against the base
  changes. The theme provider and selector are the only application-declared
  client boundaries. Server layouts and primitives remain server-compatible.
- Expected theme attributes are handled on the root; the select is stable
  during hydration. Keyboard focus and skip navigation use native controls and
  a single main landmark. Tested markup contains no nested interactive controls.
- No unnecessary dependency, hardcoded component color, new abstraction layer,
  or regression requiring an unrelated refactor was found. Native component
  props still require call sites to supply appropriate labels and valid children.
- Account/admin are explicit previews with no private data, session checks,
  authorization, credentials, or database integrations. Existing placeholders
  are not described or treated as secure routes.
- Reviewed the allowlisted source and diff for credentials, environment secrets,
  generated files and prohibited binary assets. Licensed Cabinet, screenshots
  and the bundle are ignored. No production workflow or Phase 02 feature added.

## Files, dependencies and Git status

| Phase 01B change | Files |
| --- | --- |
| Modified tracked files | `.gitignore` (ignore private font and review output), `next.config.ts` (select local font module only if present), `src/app/layout.tsx` (apply font variable class) |
| Updated prior untracked documentation | `docs/ARCHITECTURE.md`, `docs/reports/PHASE-01-IMPLEMENTATION-REPORT.md` |
| New repository text files | `docs/FONT-ASSETS.md`, this report, `src/assets/fonts/brand-fonts.ts`, `src/assets/fonts/brand-fonts.local.ts`, `tests/fonts.spec.ts` |
| New ignored local outputs | `src/assets/fonts/local/CabinetGrotesk-Variable.woff2`; `.phase-01b-review/` containing four PNGs and the source review ZIP |

**Dependency changes: none.** No package or npm lockfile changes in Phase 01B.
For inspection only, Python FontTools 4.69.1, Brotli 1.2.1 and pypdf 7.3.1
were used outside the repository.

Branch `feat/phase-01-foundations`, HEAD `313ffb1`. Relative to HEAD: 27
unstaged tracked modifications and 26 untracked text additions, no staged
files or deletions. The previous uncommitted changes remain in place. Nothing
was committed, pushed, merged or deployed in Phase 01B.

## Verification

| Command / check | Result |
| --- | --- |
| `npm.cmd ci --fetch-retries=0 --fetch-timeout=15000` | **Pass.** 377 packages installed; known ESLint 9.39.5 deprecation warning. |
| `npm.cmd audit --fetch-retries=0 --fetch-timeout=15000` | **Pass.** 0 known vulnerabilities reported by npm. |
| `npm.cmd run verify` | **Pass** in both fallback-only and licensed Cabinet modes. ESLint, Next type generation and TypeScript succeeded. The licensed build compiled in 3.2s and finished static generation at 20/20; both dynamic route patterns remained present. |
| `$env:WORKSHOP_BROWSER_CHANNEL = 'chrome'; Remove-Item Env:NO_COLOR -ErrorAction SilentlyContinue; npm.cmd test -- tests/fonts.spec.ts` | **Pass** without Cabinet: 1 test, no font HTTP request, system fallback. |
| `$env:WORKSHOP_BROWSER_CHANNEL = 'chrome'; Remove-Item Env:NO_COLOR -ErrorAction SilentlyContinue; npm.cmd test` | **Pass: 28 tests in 40.1s** on Chrome 159.0.8154.58. All 20 routes, 42 contrast pairs, 10 responsive widths, theme/keyboard/hydration regressions and licensed font loading passed. One WOFF2 loaded at 400/500/600/700. |
| `TTFont.getBestCmap()` / `fvar` / `OS/2` over original archive entries | **Pass.** U+00EB, U+00CB, U+00E7, U+00C7 all present in Cabinet Variable, both Thunder candidate weights and OffBit Regular. Only Cabinet was loaded in the browser. |
| `git diff --check 52e8855`; `git diff --cached --check`; `git status --short --branch --untracked-files=all`; `git check-ignore -v --no-index src/assets/fonts/local/CabinetGrotesk-Variable.woff2 .phase-01b-review/` | **Pass.** Clean diff, no staged content, expected inventory and ignore rules. Windows used a command-scoped `safe.directory` setting. |
| Playwright captures via `node node_modules/next/dist/bin/next start --hostname 127.0.0.1 --port 3101` | **Pass.** Four home-page PNGs captured and visually checked: desktop light/dark (1440×900) and mobile light/dark (390×844). Cabinet was active; theme, layout and wrapping matched expectations. |

**Review bundle:** The ZIP contains 57 repo-relative text snapshots from the app,
config, tests and documentation, a Git status snapshot, a patch from `52e8855`
including all 26 new text files, and a checksum manifest. ZIP integrity and
`git apply --numstat -z -` passed. Local machine paths are removed from historical
verification commands in the bundled report copy. The source ZIP contains
no binaries, secrets, system metadata, dependencies or build output.
Screenshots are separate artifacts.

**Open items:** Thunder's express self-hosting permission and optical cut,
OffBit's commercial web entitlement and WOFF2, and the known ESLint 9
support debt. Firefox, WebKit and assistive-technology testing were not run.
No browser loading was attempted for unapproved faces. Preview routes still
must not receive private data until a later authorized phase implements
access controls.
