# Rewind: full-site audit

Tested on 14 December 2026 against a production build (`next build` + `next start`), at commit `8d5fe96` plus the fixes below.

## How it was tested

| Area | What was done |
|---|---|
| Build health | lint, typecheck, case validation, 63 unit tests, production build, `npm audit` |
| Abnormal URLs | unknown, upper-case, path-traversal, null-byte, 5,000- and 20,000-character case ids; out-of-range, negative, padded, newline and HTML-injection share codes; bad OG image params |
| Server load | 2,000 requests at 100 concurrent on `/`, a case page, a share page and the share image; 900 more on random share images |
| Saved data | 9 kinds of corrupted or hand-edited `localStorage` saves, including an XSS payload and a 20,000-character answer |
| Browser | headless Chrome at 375px (phone, touch) and 1440px: overflow, tap targets, phone menu, keyboard tab order and focus rings, accessibility tree names, reduced motion, scroll frame rate, heap |
| Code | storage, share-code decoding, player state, glass wrappers, headers, SEO files |

## Logins and passwords

Rewind has no accounts, logins, passwords, API routes, database or server-side user data. Progress lives only in the visitor's browser. So there is no password, session or SQL attack surface to test. The only user input that reaches the server is the URL, and that was fuzzed above.

## Fixed in this pass

| # | Severity | Problem | Fix |
|---|---|---|---|
| 1 | **High** | A damaged or hand-edited save crashed the case page or My Record to the "tape jammed" error screen, and "Try again" could not recover because the bad save was still there. 8 of 18 test runs crashed (null entries, checkpoint index out of range, unknown decision ids, junk results). | `lib/storage/store.ts` now checks every saved entry and drops broken ones. `CasePlayer` trims saved progress to fit the case (index in range, answers that name real decisions and options). New regression test. Re-run: 0 errors in all 18 runs. |
| 2 | Medium | Share images were served with `max-age=0`. Under load they ran at ~150 req/s with a p99 of 8 seconds, and each link unfurl regenerates the PNG. On a free Vercel plan this uses up function time. | Share images are now cached for a year at the CDN (`immutable`); the image only depends on its URL. |
| 3 | Medium | No security headers. The site could be framed by any other site (clickjacking), and MIME sniffing was allowed. | Added `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy` and `Permissions-Policy` to every response. |
| 4 | Low | An em dash was shown as the "no answer" placeholder in the rewind table, which breaks the site's own style rule. | It now says "No answer". |

## Still wrong (not fixed: they need a decision from you)

1. **The live site URL is dead.** The default `SITE.url` is `https://rewind-cases.vercel.app`, which returns 404. The sitemap, robots file, canonical links and every OG image URL point there, so link previews and search indexing are broken. Fix: set `NEXT_PUBLIC_SITE_URL` in Vercel to the real domain.
2. **Bad share links return HTTP 200.** `/share/fujifilm/garbage` and `/share/nope/q1-o1-b1` show the not-found page but send status 200 (a "soft 404"), because the check runs inside a streamed Suspense boundary. The pages are `noindex`, so the harm is small. A clean fix means restructuring the route for Cache Components.
3. **Glass "links" are buttons.** "Start a case", "Browse the library" and every `GlassLink` are `<button>`s that call `router.push` after a 320 ms delay. You can't middle-click or open them in a new tab, they don't prefetch, and screen readers announce them as buttons. Fix: render a real `<a>` inside the glass shell.
4. **Every press waits 320 ms on purpose** so the melt animation shows. Lock decision, Next and Back all feel slower than they need to.
5. **Filter dropdowns did not open with Enter** in the keyboard test (Industry and Difficulty on /cases). The mouse works. Keyboard and screen-reader users may not be able to filter. This is inside the vendored liquid-glass kit.
6. **A forced 45-second video before every case.** On a first visit the case won't start until 45 s after pressing play, and there is no skip. If YouTube is blocked (school or office networks) the timer still runs but the video is blank. That is a big drop-off risk for a recruiter on a short visit.
7. **Heavy home page.** About 384 KB of gzipped JavaScript and 23 canvases on `/` (from the glass cards). Desktop holds 60 fps, but low-end phones were not tested. WebGL can also lose contexts when there are too many canvases.
8. **Two tabs can overwrite each other.** There is no `storage` event listener, so progress made in one tab is lost if an older tab saves after it.
9. **Small tap targets on phones.** Inline links on /about and /methodology are 20 px tall, under the 24 px WCAG 2.2 minimum.
10. **Case ids match regardless of case on macOS only** (`/cases/FUJIFILM` loads) because the Mac file system ignores case. Vercel's does not, so this is not a production bug.

## Checked and fine

- 0 known vulnerable packages. Lint, types, 63 tests and the build all pass.
- Very long, unicode, traversal and null-byte URLs return 404 (or 431 for 20 KB URLs). No crashes and no file leaks.
- Share codes are strictly validated (`q0–100-o0–100-b0–100`). HTML in the URL never reaches the page.
- Under load the HTML pages served 1,400 to 2,500 req/s with 0 failures (p99 under 140 ms). Server memory stayed around 360 MB.
- Script injected into saved answers is shown as text and never runs (React escapes it).
- At 375px no page scrolls sideways. The phone menu opens and lists all four pages.
- The tab order is logical, every focusable element shows a focus ring, and the skip link works.
- One `h1` per page, `lang="en"`, every image has alt text, and the moving backdrop is `aria-hidden`.
- Reduced motion: the case page loads with no errors.
- Storage blocked (private mode): the app keeps working in memory (covered by a test).

## Could be better

- Add a "Skip video" link, or count real watch time with the YouTube iframe API instead of a wall-clock timer.
- Add export and import of progress as a file, since clearing browser data erases everything with no warning.
- Add a Content-Security-Policy (needs nonces for the inline intro script and allowances for YouTube).
- Load glass cards lazily below the fold, or use a CSS fallback on low-power devices and with `prefers-reduced-transparency`.
- Add Playwright end-to-end tests that play one full case on phone and desktop in CI. The headless scripts from this audit are a starting point.

## Future ideas

- Optional accounts (free tier, for example Supabase auth) so progress syncs across devices. That would bring in real password and session security work, so keep it optional.
- More cases and a short "case of the week" so people come back.
- A comparison view: how your call stacks up against other players (anonymous, aggregate counts only).
- An instructor mode for classes: a link that collects anonymous verdicts from a group.
- Translations, starting with the case UI text.
