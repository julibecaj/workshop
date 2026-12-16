# Phase 05 · Member interfaces

16 December 2026 · **GO for local frontend review.** The member area is a public development preview. Use sample details only.

## Delivered

- `/profile` shows Jamie Doe, an avatar or initials, location, interest and bookmark counts, selected categories and recent saves. Edit profile opens the shared editor on `/settings`, as shown in the original frames.
- `/saved` shares bookmarks with Home, Explore, workshop details and Profile. The three initial workshops match the desktop reference. Cards use fixture dates, prices, locations and availability, including full and closed listings. Sort by saved order or upcoming date. Removing the last item reveals the illustrated empty state.
- `/settings` covers profile and email edits, avatar selection and removal, interests, immediate theme switching, password validation, data requests, logout and deletion confirmation. Use `/settings?preview=error` to simulate a failed first save and retry. The menu and mobile shortcuts return to public discovery.

Two root React contexts keep a typed fictional profile and an ordered list of workshop slugs in memory across client navigation. Reload resets both. The existing theme preference persists independently. JPEG, PNG and WebP avatars up to 2 MB are checked locally for type, signature and decoding. Preview URLs are revoked. Passwords stay in the form and clear on dismissal. No identity checks, sessions, credentials in storage, uploads, mail, account mutations or backend calls.

## Visual comparison

The [master specification](https://docs.google.com/document/d/1fW8pEOw3TqnadLW5vROv21ig5_9ZPane/edit) governs behavior. Live Figma context and screenshot calls hit the Starter quota. The [recovered mobile-account Figma file](../FIGMA-HANDOFF.md) supplied original geometry, vectors and text. Each comparison pairs the recovered render on the left with the production Chrome capture on the right.

| Interface | Desktop · 1440 px | Mobile · 390 px |
| --- | --- | --- |
| Profile | [41:1568](phase-05/profile.webp) | [45:2563](phase-05/profile-mobile.webp) |
| Saved | [41:1629](phase-05/saved.webp) | [45:2414](phase-05/saved-mobile.webp) |
| Settings | [41:1684](phase-05/settings.webp) | [45:2600](phase-05/settings-mobile.webp) |
| Empty collection | [41:1759](phase-05/empty.webp) | Responsive adaptation |

[Desktop](phase-05/desktop-themes.webp) · [Tablet](phase-05/tablet-themes.webp) · [Mobile](phase-05/mobile-themes.webp) · [37 browser screenshots](PHASE-05-MEMBER-SCREENSHOTS.zip). Images and archive stay local and Git-ignored.

Desktop page headings start at x=48, y=210. The Settings editor starts at x=392, y=422. Added the preview disclosure, avatar controls, status, sort and mobile shortcuts. Mobile shows the entire collection instead of the two illustrative cards. Tablet and dark views adapt the existing semantic tokens. The original font families and Blueprint treatments remain in place.

## Files and verification

- `src/app/(account)/` contains the layout, three pages and `member.css`. `src/features/member/` contains the header, heading, avatar, profile provider, profile, saved cards, settings, dialogs and settings styles.
- Connected `src/app/layout.tsx`, `src/app/(public)/workshops/[slug]/page.tsx`, shared public header/footer and discovery’s `saved-preview.tsx`, `preview-save.tsx` and `workshop-card.tsx`. No new dependencies.
- Added `tests/member.spec.ts`. Updated member headings and moved the generic grid check to the unchanged admin shell in `tests/routes-and-theme.spec.ts`. The save/report regression in `tests/public-interfaces.spec.ts` now uses an initially unsaved fixture. All original assertions for saving, reporting and reload remain.
- `npm run verify` passed ESLint, route generation, TypeScript and the Next.js production build. `npm test -- --config build/phase02c/managed.ts --reporter=list` passed **73/73** in 1.9 minutes using the existing Windows Chrome runner, including 10 new member tests.
- Independent Chrome QA sampled 128 layouts at 16 widths from 320 to 1440 px in both themes and checked 586 text contrast samples. No overflow or split words found. Review caught retained password visibility after dialog dismissal, focus loss after save, a label mismatch and uneven profile card heights. Fixed these and added regression coverage for reopening and retry focus.
- Git checks passed on `feat/phase-01-foundations` at `1ea71ed`. Changes remain local and unstaged.

No local review blockers. Firefox, WebKit and assistive technology testing remain outstanding. Real account security, verification, media storage and persistence require separate implementation and approval. Next step is owner review.
