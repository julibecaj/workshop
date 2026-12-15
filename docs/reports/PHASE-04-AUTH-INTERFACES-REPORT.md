# Phase 04 · Authentication interfaces

15 December 2026 · **GO for local frontend review.** All four routes are interactive previews. They grant no access and create no session.

## Delivered

- `/login` and `/register` support email, password visibility, validation, loading, error, retry and confirmation. Registration collects a full name, matching passwords and acknowledgment of linked Terms and Privacy Policy.
- `/forgot-password` shows the same confirmation for any valid address. `/reset-password` includes matching new passwords, success and invalid or expired link recovery. New passwords accept passphrases with at least 12 characters per [MASTER MASTER](https://docs.google.com/document/d/1fW8pEOw3TqnadLW5vROv21ig5_9ZPane/edit).
- Use sample data. Add `?preview=error` to any route to simulate a failed first valid submission. Retry previews success. Open `/reset-password?preview=expired` or `?preview=invalid` to see the recovery link without a password form.
- Fields are disabled before hydration. Successful validation clears inputs before the simulated response. No credentials enter application storage, URLs or network requests. Google shows an availability notice. No Supabase, OAuth, emails, authentication cookies, token handling or protected navigation.

## Design and browser evidence

Figma’s live Starter quota was exhausted. The [recovered design](../FIGMA-HANDOFF.md) supplied the refined desktop, mobile and feedback frames. Local comparisons below place the recovered render on the left and Chrome on the right.

| Screen | Desktop · 1440 px | Mobile · 390 px |
| --- | --- | --- |
| Login | [41:1226](phase-04/login.webp) | [45:2384](phase-04/login-mobile.webp) |
| Registration | [41:1312](phase-04/register.webp) | [45:2477](phase-04/register-mobile.webp) |
| Forgot password | [41:1403](phase-04/forgot.webp) | [45:2513](phase-04/forgot-mobile.webp) |
| Reset password | [41:1482](phase-04/reset.webp) | [45:2536](phase-04/reset-mobile.webp) |

[Login error 41:1832](phase-04/error.webp) · [Reset requested 41:1844](phase-04/sent.webp) · [Password updated 41:1856](phase-04/updated.webp)

The desktop brand panel measures 640 px and the form starts at x=760 with a 560 px width. The mobile header and banner end at y=234. Added the theme control, preview disclosure and requested password guidance and confirmation. Registration consequently extends below the original frame. Feedback copy clarifies what the preview does. Tablet and dark views adapt the available frames using the existing Blueprint tokens and approved fonts.

[Mobile](phase-04/mobile-themes.webp) · [Tablet](phase-04/tablet-themes.webp) · [Desktop](phase-04/desktop-themes.webp) · [32 browser screenshots](PHASE-04-AUTH-SCREENSHOTS.zip). Images and ZIP are Git-ignored local evidence.

## Files and verification

- `src/app/(auth)/` contains the four route pages, shared `layout.tsx` and `auth-layout.css`. `src/features/auth/` adds `auth-screen.tsx`, `auth-form.tsx`, `auth-fields.tsx`, `feedback.tsx` and `auth.css`. Reused PublicHeader, ThemeSwitcher, Input, Label and Button.
- Added `tests/auth.spec.ts`. Updated headings in `tests/routes-and-theme.spec.ts` and moved the generic grid check to the unchanged profile shell. No public, member or admin source changes.
- `npm run verify` passed ESLint, route generation, TypeScript and production build. `npm test -- --config build/phase02c/managed.ts` passed **63/63** in 46.8 s using the existing local Chrome runner, including 16 auth tests. Four initial network assertions misclassified Next.js route prefetches. The revised checks distinguish same-origin prefetches and reject submitted values or unexpected requests.
- Independent Chrome QA checked 132 layouts from 320–1440 px in both themes, keyboard navigation, focus, retries, theme persistence and storage. No horizontal overflow or split words. Source and security review found no blocking issues. Added live validation feedback and disabled spellcheck and automatic capitalization for revealed passwords. Firefox, WebKit and screen readers remain untested.
- Both Git diff checks passed on `feat/phase-01-foundations` at `450ce35`. Changes remain local and unstaged. No commit, push, merge or deployment.

No local review blockers. Next step is owner review of the previews. Real authentication and recovery require separate approval.
