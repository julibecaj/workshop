# WORKSHOP application architecture

## Boundaries

WORKSHOP is one Next.js App Router application, organized as a feature-oriented
modular monolith. The public, authentication, account and administration
layouts share one server-rendered root. Public pages use the public header
and footer. Authentication, member and admin layouts own their area navigation.
Route groups keep the same URLs.
Layouts own the skip link and main landmark. Each route owns its heading
and page content. Account and administration previews
explicitly indicate that access controls and private data are not connected.

- `src/app`: routing, metadata and the layout composition. Keep route modules
  thin and put feature-specific components and business logic in `src/features`.
- `src/features/discovery` contains typed fixtures, search and detail interactions.
  `src/features/legal` provides the shared policy and terms layout.
- `src/components/layout`: shared shell and responsive container.
- `src/components/ui`: reusable, domain-independent primitives. Buttons and
  fields are native elements; use explicit input labels and connect error text
  with `aria-describedby` and `aria-invalid` in forms.
- `src/components/providers` holds the theme provider. Interactive controls
  such as search filters and preview forms use local client components.
- `src/styles`: design tokens, Tailwind mappings and the layout grid.
- `public`: reserved for public assets; `docs` and `tests` contain project
  documentation and verification.

Add `brand`, `shared`, `lib`, `hooks`, `types`, `config` or `assets` only
when real shared code, configuration or approved assets need those directories.
## Frontend integration boundaries

The root keeps theme, bookmarks, fictional profile and admin preview memory
alive across client navigation. Only the theme uses durable storage. Admin
fixtures load inside the admin area. The root holds edited records and pending
listings separately so typing does not invalidate list consumers. File objects
stay in memory, while each mounted image owns and revokes its own object URL.
Admin prompts and feedback stay scoped to that layout. Reload resets all
preview records. Clear user-specific state on any future session transition.

| Area | Current boundary and future handoff |
| --- | --- |
| Discovery | Public server pages use `discovery-search.ts`, `workshops.ts` and `workshop-details.ts`. Replace fixture reads with published listings while preserving URL filters, slugs and external Apply. |
| Identity | `auth-form.tsx` and feedback own the simulated states. Keep one login. A server session must establish identity, check roles and enforce admin MFA for every protected operation. |
| Profiles and interests | `member-preview.tsx` and Settings own the sample profile. Scope future reads and updates to the verified owner. Verify email changes separately. |
| Bookmarks | `saved-preview.tsx` maintains an ordered shortlist. Reconcile with owner-scoped saved workshop IDs and handle failed writes. |
| Administration | `admin/preview.tsx` coordinates simulated operations. Enforce permissions, publication rules and concurrent-edit checks on the server before changing real records. |
| Media | `local-image.tsx` checks bytes, format and decoded dimensions for UX. Authenticate uploads, bound decoding and validate again on the server before storage. |
| Contact | The public contact form and admin message queue are independent previews. Validate and rate-limit submissions and restrict access to sender details. |
| Reports | `detail-actions.tsx` captures a reason and optional text. Future review must link to a real workshop and stay separate from publication decisions. |

No backend connections are active. Future data access needs server authorization
and row-level policies. Never ship private records through these preview contexts.

## Design system

**Color.** Blueprint brand colors and Dynamic Blueprint accents are invariant.
Accents are available to promotional or category designs, not as a new theme
or as implied status colors. UI consumes semantic Tailwind utilities such as
`bg-background`, `bg-surface`, `text-muted-foreground` and `border-control-border`.
Cool-gray and dark border values are structural lines, not the only visual
boundary of interactive controls. Use the higher-contrast control border, a
mid-blue outline on dark primary actions, and a light-blue link color in dark
mode. White stays the primary action label on the approved blue. Additional
semantic values for focus, links, muted surfaces, interaction, invalid fields,
badges and skeletons are provisional, not changes to the approved palette.

**Theme.** `next-themes` stores the preference under `workshop-theme` in
localStorage, resolves System against the OS, and sets `data-theme` and native
`color-scheme` before React hydrates. Only the root element suppresses expected
hydration differences. The labeled native select is disabled until hydration.
Without JavaScript the page uses the CSS light foundation. A future strict
Content Security Policy must allow the theme bootstrap using an appropriate
nonce or hash; no CSP is introduced in this phase.

**Layout.** The `Container` component wraps the `page-container` utility.
`page-grid` supplies the responsive columns and gutters: 4/16px/16px below
640px, 4/16px/24px from 640px, 8/24px/32px from 768px, 12/24px/48px from
1024px and 12/24px/64px from 1280px (columns/gutter/padding). The 1440px cap
applies to the inner grid; page padding sits outside it. Reuse the standard
Tailwind spacing utilities for the approved 4, 8, 12, 16, 24, 32, 40, 48, 64,
80, 96 and 128px values.

**Typography.** Rem-based `text-display-*`, `text-heading-*`, `text-body-*`
and `text-caption` utilities follow the approved sizes and line heights.
Typography changes at 768px (tablet) and 1024px (desktop); these boundaries
were inferred from the approved grid. A provisioned build uses Cabinet Grotesk
400/500/600/700 for UI. Thunder Bold LC 700 and ExtraBold LC 800 are configured
as a pair. OffBit Regular 400 is used for pixel accents. All three families
are active in the provisioned local build. Each family falls back independently
to system sans for UI and display or system monospace for decorative text. The
existing `--font-cabinet-grotesk`, `--font-thunder` and `--font-offbit` hooks
remain in place. See [Local fonts](FONT-ASSETS.md) for provisioning and review.

**Shape and interaction.** Controls use 6px corners, panels 8px, dialogs 12px
and badges 4px. Use square corners for promotional graphics and Tailwind's
`rounded-full` for circular avatars and filter pills; none of those interfaces
is implemented here. Cards are flat. Focus outlines are visible, native
disabled states block interaction, and motion respects reduced-motion settings.
