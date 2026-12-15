# WORKSHOP — Phase 01 implementation report

> **Phase 01B addendum:** All three original archives were located and audited.
> Licensed, unmodified Cabinet Grotesk is now supported through an ignored local
> asset and `next/font/local` at weights 400/500/600/700. Thunder and OffBit
> remain on system fallbacks pending verified web permissions. The original
> Phase 01 evidence below is historical; see the
> [Phase 01B finalization report](PHASE-01B-FINALIZATION-REPORT.md)
> for current verification, Git status, and the review verdict.

## A. Executive summary

**Verdict: CONDITIONAL GO.** Phase 01 implements and verifies the foundations of a feature-oriented Next.js modular monolith. The public, auth, account and admin areas share a server-rendered application shell. All 20 placeholder URLs remain intact. The design system, persistent theme preference, UI primitives, repository hygiene and browser test suite are in place. Only the approved font integration remains incomplete: the files and licensing information were not supplied. Supplemental semantic colors and the inferred typography breakpoints are documented for design review.

## B. Repository state

- Repository: `julibecaj/workshop`. Branch: `feat/phase-01-foundations`.
- Starting commit: `52e8855`. Starting tree: three unstaged tooling changes and no staged files.
- HEAD: `313ffb1483d3b1b32804155e8d2815e4739468de` — `chore: resolve ESLint compatibility and refine lint scope`. This is the only new commit. It contains exactly `eslint.config.mjs`, `package.json` and `package-lock.json`.
- Final status: 26 unstaged tracked modifications and 21 untracked additions, inventoried below; no staged changes or file deletions. No push, merge, deployment or Phase 02 work.

## C. Changes

**Modified in the ESLint checkpoint:** `eslint.config.mjs` adds the agent-runtime ignore without changing lint rules; `package.json` pins ESLint; `package-lock.json` resolves the ESLint 9 toolchain.

**Modified and uncommitted:** `.gitignore` adds root-only environment-example tracking and excludes agent and browser test output; `README.md` describes npm setup, checks and phase status; `package.json` adds pinned dependencies and `typecheck`, `verify` and `test` scripts; `package-lock.json` records the new dependencies. `src/app/layout.tsx` mounts the theme provider without making the root a Client Component; `src/app/globals.css` imports the design system into the existing Tailwind entry.

The 20 marked `page.tsx` route modules retain their original headings and delegate the main landmark to the shared layout. All `+` entries are new; the diagram lists every added or route-modified file. No files were deleted.

```text
.
├── + .env.example                 # safe placeholder; no variables needed
├── + .gitattributes               # LF by default, CRLF for .bat/.cmd
├── + playwright.config.ts         # Chromium against a local production build
├── docs/
│   ├── SITEMAP.md                 # unchanged
│   ├── + ARCHITECTURE.md           # boundaries and design decisions
│   └── reports/
│       └── + PHASE-01-IMPLEMENTATION-REPORT.md
├── public/                        # unchanged; no asset supplied
├── src/
│   ├── app/
│   │   ├── M globals.css
│   │   ├── M layout.tsx
│   │   ├── (public)/
│   │   │   ├── + layout.tsx
│   │   │   ├── M page.tsx
│   │   │   ├── M about/page.tsx
│   │   │   ├── M contact/page.tsx
│   │   │   ├── M privacy/page.tsx
│   │   │   ├── M terms/page.tsx
│   │   │   ├── M workshops/page.tsx
│   │   │   └── M workshops/[slug]/page.tsx
│   │   ├── (auth)/
│   │   │   ├── + layout.tsx
│   │   │   ├── M forgot-password/page.tsx
│   │   │   ├── M login/page.tsx
│   │   │   ├── M register/page.tsx
│   │   │   └── M reset-password/page.tsx
│   │   ├── (account)/
│   │   │   ├── + layout.tsx
│   │   │   ├── M profile/page.tsx
│   │   │   ├── M saved/page.tsx
│   │   │   └── M settings/page.tsx
│   │   └── admin/
│   │       ├── + layout.tsx
│   │       ├── M page.tsx
│   │       ├── M organizers/page.tsx
│   │       ├── M users/page.tsx
│   │       ├── M workshops/page.tsx
│   │       ├── M workshops/new/page.tsx
│   │       └── M workshops/[id]/edit/page.tsx
│   ├── components/
│   │   ├── layout/
│   │   │   ├── + area-shell.tsx     # skip link, shell, main and preview notices
│   │   │   └── + container.tsx      # reusable responsive wrapper
│   │   ├── providers/
│   │   │   └── + theme-provider.tsx # next-themes configuration
│   │   └── ui/
│   │       ├── + button.tsx         # button and accessible icon button
│   │       ├── + field.tsx          # input, textarea and label
│   │       ├── + surfaces.tsx       # card, badge, separator and skeleton
│   │       └── + theme-switcher.tsx # labeled native theme control
│   └── styles/
│       └── + design-system.css     # semantic tokens and responsive utilities
└── tests/
    ├── + routes-and-theme.spec.ts  # routes, layout, keyboard and theme
    ├── + ui.spec.ts                # primitives and contrast
    └── fixtures/
        ├── + tsconfig.json         # compiles the fixture with React JSX
        └── + ui.tsx                # isolated fixture; no new application route
```

**Dependencies:** ESLint changed from `^10` (resolved `10.16.0`) to `9.39.5` in the checkpoint. Phase 01 adds `next-themes@0.4.6`, `lucide-react@0.525.0`, and dev dependency `@playwright/test@1.63.0` (transitives `playwright@1.63.0` and `playwright-core@1.63.0`). No direct dependency was removed. The Phase 01 lockfile adds only these five package entries; existing package versions are unchanged after the checkpoint. The checkpoint lockfile contains the exact versions for the ESLint transitive graph.

**Installed baseline retained:** Node 22.18.0, npm 10.9.3, Next.js and `eslint-config-next` 16.5.1, React and React DOM 19.3.1, TypeScript 5.9.3, Tailwind CSS and `@tailwindcss/turbopack` 4.3.3, `@types/node` 20.19.43, `@types/react` 19.3.3 and `@types/react-dom` 19.3.0.

## D. Architecture and design decisions

- Followed the installed Next.js guides on layouts, route groups, Server/Client Components, CSS/Turbopack, local fonts, pre-hydration styling, type generation and Playwright. Route groups and the existing admin segment provide the four nested layouts without changing URLs. Only theme code needs a custom Client Component boundary.
- Native buttons, fields and a select cover this scope without shadcn, Radix or class-composition dependencies. Lucide provides only the functional glyphs used. The UI fixture renders actual primitives using production styles without introducing an application route.
- The responsive cap is 1440px for the **inner grid**, with page padding outside it. The typography scale treats 768px as tablet and 1024px as desktop, matching the approved grid stages. Both interpretations are explicit in the architecture notes.
- The approved colors are unchanged. Stronger control boundaries, a dark-theme link color and supporting interaction/feedback colors are provisional semantic choices. Approved fonts are not bundled; a documented system fallback is the only typography deviation.
- No placeholder directories were created. Feature modules, business logic and additional shared directories can be added as concrete requirements emerge.

## E. Testing evidence

| Verification command | Result |
| --- | --- |
| `node --version`; `npm.cmd --version` | **Pass** — v22.18.0 and 10.9.3. Plain `npm --version` was blocked by PowerShell's script policy; the CMD shim worked without changing it. |
| `npm.cmd ci --no-audit` | **Pass**, twice — 372 baseline packages, 377 final packages. Both emitted the ESLint 9.39.5 support warning. Audits ran separately. |
| `npm.cmd run lint`; `npm.cmd exec -- tsc --noEmit`; `npm.cmd run build` | **Pass** before the checkpoint — lint and TypeScript exited 0; Turbopack compiled in 1.133s and generated static pages (20/20). |
| `npm.cmd ls --all --depth=0`; `npm.cmd ls react react-dom eslint --all` | **Pass** — zero exit status, expected versions, no invalid peers. npm labels three baseline optional packages extraneous: `@emnapi/runtime@1.11.3`, `@img/sharp-wasm32@0.35.6`, `tslib@2.9.1`; all three are in the lockfile. |
| `npm.cmd view next-themes@0.4.6 version peerDependencies --fetch-retries=0 --fetch-timeout=12000` | **Pass after registry access was approved** — React/React DOM 19 supported. The initial sandboxed attempt hit `EACCES`. |
| `npm.cmd audit --json --fetch-retries=0 --fetch-timeout=15000` | **Pass** at baseline and after final install — 0 reported vulnerabilities across all severities. |
| `npm.cmd run verify` | **Pass** — ESLint, `next typegen && tsc --noEmit`, and the optimized production build. No upgrade reminder emitted. |
| `$env:WORKSHOP_BROWSER_CHANNEL = 'chrome'; npm.cmd test` | **Initial fail:** 24 passed, 3 harness failures (Playwright's JSX transform and shorthand production hex values). Test server cleanup also stalled in the sandbox; the owned server was stopped. |
| `$env:WORKSHOP_BROWSER_CHANNEL = 'chrome'; Remove-Item Env:NO_COLOR -ErrorAction SilentlyContinue; npm.cmd test` | **Final pass:** 27 passed (1.0m) on Chrome 159.0.8154.58, exit 0; the server stopped. Ran outside the sandbox for normal Windows Playwright cleanup. |
| `git -c safe.directory=<workspace> diff --check 52e8855`; `git -c safe.directory=<workspace> diff --cached --check`; `git -c safe.directory=<workspace> status --short --branch --untracked-files=all` | **Pass** — no whitespace errors or staged Phase 01 changes; exactly the inventory above. CRLF-to-LF notice on README was expected under the new attributes. |
| `git -c safe.directory=<workspace> check-ignore -v --no-index .env .env.local src/.env.example .github/modernize/.runtime/state node_modules/example .next/example test-results/example` | **Pass** — all listed inputs ignored. The matching `check-ignore -q --no-index .env.example` returned 1, confirming the root example is trackable. |

Production build excerpt:

```text
▲ Next.js 16.5.1 (Turbopack)
✓ Compiled successfully in 2.1s
  Finished TypeScript in 4.0s
✓ Generating static pages using 15 workers (20/20) in 1336ms
Route (app)
○ /, /_not-found, /about, /admin, /admin/organizers, /admin/users,
  /admin/workshops, /admin/workshops/new, /contact, /forgot-password,
  /login, /privacy, /profile, /register, /reset-password, /saved,
  /settings, /terms, /workshops
ƒ /admin/workshops/[id]/edit, /workshops/[slug]
```

All 20 application pages returned HTTP 200 with their original headings, including concrete samples for both dynamic routes. Chromium screenshots were captured from the production server (`next start --hostname 127.0.0.1 --port 3101`) using Playwright and visually inspected: desktop light home at 1280×600 and mobile dark admin at 360×600. Both showed expected spacing, theme, focus and legible content; captures were temporary review evidence, not repository assets.

**Not executed:** approved font loading, license/weight/format checks and Albanian glyph coverage (no supplied files); Firefox, WebKit and assistive-technology testing. The browser evidence is not a full accessibility audit.

## F. Design system verification

- **Tokens:** Core Blueprint and the five Dynamic Blueprint accents map to Tailwind. Light/dark surface, background, foreground, muted foreground, structural/control borders, action, action text, hover, active, focus, link, badge, invalid and skeleton tokens are available. Spacing uses the existing Tailwind scale. Radii: 6px controls, 8px panels, 12px dialog token, 4px badges; square promotional edges and fully rounded circles/pills are documented, not new UI.
- **Contrast:** 42 computed token-pair checks passed across light and dark: 13 text pairs/theme at ≥4.5:1, 8 UI/focus pairs/theme at ≥3:1. White on primary blue is 6.72:1. Raw primary blue against the dark surface is only 2.56:1, so the dark action boundary and focus ring use mid blue at 5.15:1; dark links use light blue at 9.15:1 on surface. Structural borders are not used as standalone control boundaries.
- **Theme and layout:** Theme storage persisted across reloads and navigation; System followed OS changes; explicit preferences overrode them. The saved dark theme applied even with app JS bundles blocked; the normal hydration run captured no browser errors. Ten tested widths from 320–1800px verified padding, 4/8/12-column grids, 16/24px gutters, no horizontal overflow and the 1440px inner cap. Rem typography follows the approved scale, with heading sizing tested at breakpoint edges.
- **Components:** Button, icon button, input, textarea, label, card, badge, separator, skeleton, theme selector, container and focus indicators. Tests covered skip-link focus/activation, native keyboard theme selection, accessible names and error descriptions, enabled hover/active behavior, invalid/disabled/loading behavior and reduced-motion skeleton behavior.
- **Fonts:** No Cabinet Grotesk, Thunder or OffBit files or matching license records were found in the workspace or supplied attachment. The specified weights (400/500/600/700, 700/800 and 400 respectively), format and glyphs `ë Ë ç Ç` could not be verified. Web font loading was intentionally not attempted. Uses system sans for UI/display and system monospace for decorative text until approved assets are available.

## G. Security and technical debt

Registry audits found no known vulnerabilities at verification time. ESLint 9.39.5 is the known unsupported dependency; the temporary pin preserves compatibility with the existing plugin stack. Reassess once that stack supports a maintained ESLint release; do not force an upgrade. No secrets, private data, production services or credentials were introduced. Account and admin URLs are publicly accessible previews and are not a security boundary. Keep production data out until real access control is implemented. If a strict CSP is added later, account for the next-themes bootstrap with a nonce or hash.

## H. Scope compliance

Implemented the four layout foundations, responsive and theme tokens, reusable primitives, environment and line-ending hygiene, repository scripts, documentation and verification without changing URLs. Intentionally excluded Supabase, database and migrations, authentication/authorization/MFA, admin publishing, workshop CRUD, search and filtering logic, bookmarks, contact/reporting workflows, full production design, new product features, registration/payment/ticketing/attendance processing and production infrastructure/deployment.

## I. Review verdict

**CONDITIONAL GO.** The code and route foundations are ready for external review: clean reproduction, lint/type/build success, zero reported audit findings and 27 passing Chromium checks. Before approving Phase 02, supply redistributable approved font assets and confirm their weights, formats and Albanian glyphs (or formally approve the documented fallback). Review the provisional semantic colors and breakpoint interpretation against the design specification.

## J. Recommended next phase

After review, close the typography asset gate first. Then define server-side identity and access boundaries and the supporting data model before connecting any private data to account or admin routes. No Phase 02 work was started.
