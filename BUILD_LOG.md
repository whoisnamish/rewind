# Rewind Build Log

One dated entry per phase or major decision. Written as things happen, not reconstructed later.

---

## 2026-11-28 · Step 0: Installing the design skills

**What was done**
- Ran `npx skills add dickwu/apple-design-skill` and `npx skills add https://github.com/emilkowalski/skills --skill apple-design`. Both installed and both passed the installer's security scan (Gen: Safe, Socket: 0 alerts, Snyk: Low Risk).
- Read both skills in full.

**Problem hit**
- Both skills are named `apple-design`, so the second install overwrote the first in the same folder.
- Fix: restored the first one (dickwu's) under a new folder name, `.agents/skills/apple-design-hig`, so both now sit side by side:
  - `apple-design` = Emil Kowalski's skill: motion and interaction feel (springs, interruptible animation, momentum, materials, typography tracking, reduced motion, Apple's eight design principles).
  - `apple-design-hig` = dickwu's skill: a design reviewer built on 123 pages of Apple's Human Interface Guidelines, with five audit lenses (accessibility, platform conventions, visual craft, interaction, writing) and an "avoid looking like a template" craft check.

**Where the two skills conflict, and what I'll follow**
1. **Platform conventions.** The HIG skill is written for native iOS and macOS apps (tab bars for top-level navigation, menu bar commands, settings windows). Rewind is a website. The HIG skill itself says a web app gets the principles and foundations (accessibility, color, type, layout, writing) but not the native platform conventions. I follow that: no fake iOS tab bar, normal web navigation.
2. **How much motion.** Emil's skill pushes springs and fluid motion for anything touchable. The HIG skill says motion should be "brief" and "rare on frequent interactions." I follow the HIG rule for repeated actions (tagging stakeholders, ticking evidence: instant feedback, almost no animation) and Emil's spring approach for the few moments that deserve it (the timeline scrubber and the rewind reveal).
3. **Typeface.** Emil's skill says default to the system font. The HIG craft lens warns against looking templated and allows brand personality in display text. I use the system font for all UI and body text, and keep any personality in one place (the rewind moment), not in a decorative font.
4. **Translucent bars.** Emil's skill encourages blurred translucent nav bars. The HIG skill allows blur only on the floating control layer, never on content. These agree once combined: blur only on the sticky header and the player's control bar, never on cards.

**What to understand from this step (beginner notes)**
- A "skill" is a set of written instructions an AI coding assistant loads before doing a type of task. Installing two gives two sets of rules, and sometimes they disagree, so the decision on each conflict is written down here.
- Name collisions happen with packages. Always check what actually landed on disk after installing.

---

## 2026-11-28 · Phase 1: Case selection (shortlist)

**What was done**
- Built a shortlist of 10 real disruption cases and scored each against the brief's criteria. Full table and reasoning: `docs/CASE_SHORTLIST.md`.
- Ran quick fact checks on the four front-runners (Better Place timeline, Blockbuster Total Access subscriber numbers, Fujifilm restructuring dates, Britannica sales and sale price).

**Decisions and alternatives**
- Recommended: Encyclopaedia Britannica (1990 to 1995), Fujifilm (2003 to 2006), Blockbuster (2004 to 2007), Better Place (2008 to 2012).
- Main alternatives held in reserve: TomTom (2008 to 2010) and Adobe (2011 to 2013).

**Problems hit**
- Fact checks already caught two traps: (1) Fujifilm's 2004 VISION75 plan and its January 2006 restructuring are separate events and must not be merged; (2) Britannica's sale is dated December 1995 by some sources and 1996 by others, and the price is about $130 million only per one academic source. Both will be pinned down from primary sources in the research phase.
- Britannica was a private company, so there are no annual filings. Evidence will lean on contemporary news and academic case studies. Flagged as the main weakness of that case.

**What to understand from this phase**
- Picking cases is a judgment call, so the criteria are written down first and every case is scored against them. That way the choice can be defended in an interview.
- "Avoid endings everyone knows" does not mean avoid famous companies. It means choose a moment inside the story that most people never heard about.

**Status:** paused for approval of the shortlist.

---

## 2026-11-28 · Phase 1 (cont.): Case list approved, folder moved

**Decisions**
- Shortlist approved as recommended: Britannica, Fujifilm, Blockbuster, Better Place.
- Added a fifth, bonus case at the user's request: McKinsey's work for Purdue Pharma, labelled as an "Advisor's Dilemma" case so the disruption theme stays clean. Recommended Purdue over the bankruptcy-disclosure and South Africa cases because it has the most primary documentation (court filings, settlements, a Congressional report).
- Project moved from a temporary folder to `Desktop/Rewind Project`. The first attempt (`Desktop/Rewind`) could not be resolved by the app, so a fresh folder was created.

**Problem hit**
- The `.claude/skills` links did not copy across (the app never copies `.claude` folders for safety), so they were recreated.

---

## 2026-11-28 · Phase 2: First full case (Blockbuster)

**What was done**
- Researched Blockbuster 2005–2007 from primary sources: Blockbuster's 10-Ks, 10-Qs, 8-Ks and proxy statements, and Netflix's 10-Ks and 10-Qs, all from SEC EDGAR, plus a few news reports for dated events.
- Wrote the case directly in the final data format (`content/cases/blockbuster.json`): 5 checkpoints, 28 evidence cards (4 red herrings), 9 stakeholders, 3 decisions with 4 options each, incentive answer keys, coherence maps, outcome scores, model "so what" lines, and the rewind.
- Wrote `scripts/preview-case.mjs`, an early validator that also turns a case file into a readable review document (`docs/case-previews/blockbuster.md`).

**Decisions and alternatives**
- Moved the start date from December 2004 to April 2005. The December framing ("should we end late fees?") needed Q3 2004 numbers that only exist in a filing I hadn't read, and every card must cite a document that existed at that moment. Starting after the 10-K was filed meant every card could cite the real annual report.
- Every evidence card must cite a source *published* on or before its checkpoint, not just describe an event from before it. Example: Netflix's 2004 subscriber count is cited from Netflix's March 2005 10-K, not from its 2008 10-K, even though both contain the number.
- Incentive answer keys allow "also accepted" answers where reasonable people could disagree (for example, whether staying the course helps or hurts Antioco, whose bonus was paid on operating income).
- Outcome scores are the author's reading of history, and the methodology page will say so.

**Problems hit and fixes**
- **The validator caught a real leak on its first run:** the Movielink acquisition was filed on August 14, 2007, but checkpoint 5 was dated August 12. Moved the checkpoint to August 15. This is exactly why the check is automated rather than done by eye.
- Several checkpoints had 7–8 evidence cards, above the brief's 3–6. Cut the five weakest (mostly duplicates or low-value red herrings) and tightened the check.
- Removed a claim that Netflix's mid-2007 subscriber dip was its "first ever", because nothing I read verified "first".
- Different filings give different numbers for the same thing (Netflix's 2004 revenue is $506.2M in its 2004 report but $500.6M in later restated reports). Rule adopted: use the number **as reported at the time**, because that's what a decision-maker could see.
- Some figures were only seen in a summary of a long filing, not word for word. They're listed in `docs/research/blockbuster-verify.md` for a final check before launch.

**What to understand from this phase**
- "No hindsight" is harder than it sounds. A fact can be old while the document you'd cite for it is new. The rule has to check the source's publication date, not only the event date.
- The best incentive insight came from a boring document: the proxy statement showed the CEO's bonus was tied to operating income, the exact number his online strategy pushed down.

**Status:** paused for approval of the case's content quality and tone. Approved ("Approved, continue").

---

## 2026-11-28 · Phase 3: App scaffold, schema and scoring

**What was done**
- Created the Next.js 16 app (TypeScript, Tailwind v4, App Router) with Cache Components switched on, plus Zod for the case schema, Vitest for tests, and `motion` for the two animations that matter (the timeline playhead and the rewind).
- `lib/schema/case.ts` describes exactly what a case file may contain (word and character limits, 4 to 7 checkpoints, 3 to 6 cards each, 2 to 3 decisions, exactly one "what actually happened" option per decision, and so on).
- `lib/schema/integrity.ts` checks the things a schema can't: no evidence, source, stakeholder or update dated after its checkpoint; checkpoints in order; every decision linked; every key card visible by the time you decide; every stakeholder in an answer key already introduced.
- `scripts/validate-cases.ts` runs both checks on every case file. It runs before every build (`prebuild`) and will run in CI.
- `lib/scoring/` holds pure scoring functions with all weights in one file (`weights.ts`), and `lib/storage/store.ts` wraps localStorage.
- 49 automated tests: scoring (including no evidence, all red herrings, 50% vs 95% confidence), schema and integrity checks per case, a leak test that injects a future-dated card and expects it to be caught, and storage (resume, corrupted data, storage that throws).

**Decisions and alternatives**
- **No chart or UI library.** Three small charts and a handful of controls don't justify the download size, which matters for the Lighthouse target.
- **The no-lookahead rule is enforced twice:** once on the data (build fails), and again at runtime (the player filters cards by date), so one mistake can't leak the future.
- **Weights live in one file that the Methodology page imports,** so the explanation can never disagree with the code.
- **Month-only dates count as the last day of the month.** That is the strict reading: it can only make the leak check fail more often, never less.
- **Storage falls back to memory** when localStorage is blocked (private browsing), so the app still works, it just doesn't remember.

**Problems hit and fixes**
- `npm` refused to install because Vitest 5 needs a newer `@types/node`; upgraded to v24.
- TypeScript couldn't find `PageProps`; in this Next.js version those types are generated, so `next typegen` has to run first.
- The build rejected `dynamicParams`, which is gone when Cache Components is on. The bundled docs point to `generateStaticParams` plus a `<Suspense>` boundary around anything that reads the URL.

**What to understand from this phase**
- A "pure function" always gives the same output for the same input and touches nothing else. That's what makes scoring testable: no browser, no clock, no randomness.
- Validating data before every build turns a research mistake into a failed build instead of a wrong fact on the live site.

---

## 2026-11-28 · Phase 4: The player, rewind, debrief and the rest of the pages

**What was done**
- Built the case player: spoiler check, brief, a sticky timeline you can scrub back through (future checkpoints stay locked), evidence and stakeholder panels, and the four-step decision flow (read the incentives, make the call, show your evidence, commit with a confidence level and a so-what). Locking asks for a second confirmation.
- Built the rewind (the playhead sweeps back to the start, then plays forward through "you chose / they chose" and what happened next) and the debrief (three scores, the outcome-bias 2x2, a per-decision breakdown, so-what self-check, missed signals, lesson, share links).
- Added My Record (summary, quality vs outcome over time, calibration, spoiled vs unspoiled, every attempt, reset with confirmation), Methodology, About (with placeholders for you), Disclaimer, a shared-result page with its own social preview image, a site-wide preview image, 404 and error pages, sitemap and robots.txt.
- Played the Blockbuster case end to end in the browser at desktop and phone sizes.

**Decisions and alternatives**
- **Design skills, applied:** springs with no bounce for the playhead and rewind only; quick fades elsewhere; the translucent blurred material only on the floating header and bottom bar; system fonts; visible focus rings. Reduced motion swaps the rewind sweep for simple fades.
- **On phones the player uses three tabs** (Evidence, Stakeholders, Decide) instead of squeezing two columns, and the benefits/neutral/loses controls stack per option so they stay thumb-sized.
- **Chart colours were checked with a colour-blindness validator**, not by eye. The bright accent blue failed the dark-mode lightness check, so the charts use a slightly deeper blue in dark mode.
- **Share links carry only three numbers** (for example `q72-o45-b18`). No personal data, no database, and anyone can read what's being shared.
- **Share pages and My Record are excluded from search engines** in robots.txt; they're personal.

**Problems hit and fixes (found by actually playing it)**
- The header links overflowed on a 375px phone ("Methodology" was cut off). Replaced them with a Menu button below the tablet breakpoint.
- Starting a case or reaching the debrief kept the previous scroll position, so the player could open halfway down the page. Now each stage starts at the top, and moving keyboard focus no longer makes the page jump.
- Pressing "Skip animation" during the rewind left the playhead stuck mid-tape (it read 2008, not 2011), because a spring animation was still running. Fixed by stopping it on skip.
- A few buttons were missing `type="button"`. Harmless today, but they would submit a form if one were ever wrapped around them.
- Resume after refresh was tested mid-decision: the checkpoint, step, confidence and so-what text all came back.

**Known tradeoff**
- A mistyped case URL shows the 404 page, but the HTTP status is 200, because the page starts streaming before it knows the case doesn't exist. Next.js adds a `noindex` tag, so search engines still ignore it. Fixing the status would mean blocking every case page on the URL, which slows down navigation.

**What to understand from this phase**
- Testing in a real browser found four bugs that no unit test would have: overflow, scroll position, an animation race, and button types. Tests prove the logic; only using the thing proves the experience.

## Phase 5a: Fujifilm case ("After Film")

- Sources: Fujifilm annual reports for 2003 to 2008, as PDFs from annualreports.com, turned into text locally so every figure could be searched for. Kodak's 8-K and 10-K, Konica Minolta's press releases, and Fujifilm's results for the year to March 2025.
- Design: 5 checkpoints from September 2003 to February 2008, 26 evidence cards (5 of them red herrings), and 3 decisions: strategic direction, how deep to restructure, and where to invest next.
- Fact check: every figure was searched for in the source text. This caught two claims, which were removed:
  - A Kodak dividend comparison that was wrong.
  - A 2004 U.S. film decline seen only in a summary.
  - It also caught one misread number: a ¥20.9B "staff charge" that was really a percentage.
  - Details are in `docs/research/fujifilm-verify.md`.
- `npm run check` passes: lint, types, validation and 52 tests.

## Phase 5b: UX pass on the decision flow, plus motion

Feedback from playing the Fujifilm case: the decision felt complicated, moving between steps was easy to miss, and the site felt static.

- **Decision flow, reordered:** Choose, then Who wins, then Evidence, then Commit. Picking a side first is how people naturally think. The stakeholder tagging then tests that choice and flags "your pick".
- **Stakeholders one at a time:** the full grid of people and options is gone. You see one person at a time, with what they want. Finishing a person moves you on to the next unfinished one after a short pause, and a row of dots shows who is done.
- **Step changes you can't miss:**
  - A highlight slides to the active step, and finished steps show a tick.
  - Content slides in the direction you are moving.
  - The main button names the next step ("Next: Evidence →").
  - A line next to it says exactly what is missing ("Tag 4 more").
- **Commit step:** a summary of your call with a Change link, a confidence slider with a word label ("Leaning this way"), and a progress bar for the so-what.
- **Motion and atmosphere:**
  - A drifting grid background with a cursor spotlight.
  - Three slow pools of colour.
  - Gradient text in the hero.
  - Gradient primary buttons.
  - Cards that lift on hover with a gradient edge.
  - Staggered entrances, sections that rise as you scroll, and small looping illustrations.
- **Rules followed (apple-design skill):**
  - Springs with no overshoot.
  - Enter and exit along the same path.
  - Only transform and opacity are animated.
  - Background loops are slow (38 to 54 seconds).
  - With reduced motion on, slides become cross-fades and the background goes still.
  - No spotlight on touch screens.
- **Contrast:** the white button text is checked at 5.7:1 and 5.4:1. Each gradient text stop passes 3:1 for large text in both themes.
- **Layout:** the decision panel's layout follows its own width (container queries), so it works in the narrow side column and on phones.
- **Checked in the browser:** desktop dark and mobile light. Draft progress survives a reload with the new step order.

## Phase 5c: Layout and colour pass (user feedback)
- Colour: dropped the purple. Gradients now run light blue to deep navy; yellow is the contrast colour for primary buttons and the step markers. Navy text on yellow is 7.6:1 to 9.5:1; every gradient stop passes 3:1 for large text in both themes.
- Width: containers widened from 72rem to 88rem so wide screens have less empty space at the sides.
- Case player: stakeholders moved out of the right column into a full-width row (5 across on desktop). Each card shows name, group and what they want; role and pay sit behind a "More" toggle.
- Evidence cards: removed the kind label (Filing, Event...) and the source line. Sources are now small "Source ↗" chips in the card's top row, so every card is still cited. With no decision on screen, evidence fills the width in 2 or 3 columns.
- Home: removed the eyebrow pill, cut the subtitle to one line, shortened the step and "why it is different" copy, and moved the featured case beside the headline.
- TomTom research paused partway (2006 to 2009 annual reports extracted).

## Phase 5d: New hero and methodology layout (user feedback)
- Hero rebuilt as a full-height, centred stage: a soft light beam from the top, faint sparks, a glowing headline, four feature chips, a yellow "Start a case" button with an arrow chip, and "Scroll to explore" at the bottom.
- The drifting figures around the headline are real numbers from each case's first checkpoint only, so they decorate without spoiling anything.
- Dropped the interactive grid and pointer spotlight. The background is now just the slow colour glows, which also removes a pointermove listener.
- Featured case moved back to its own section under "How it works".
- Methodology: three columns on wide screens (sticky contents list, text at a readable width, and a sticky "At a glance" card with the scoring weights read from the same constants).
- All new motion stops under prefers-reduced-motion.

## Phase 5e: Motion, type size and header (user feedback)
- The light beam now swings: two cones rotate in opposite directions (11s and 15s) from the top of the hero.
- Removed the text glow from the headline; the second line keeps a plain blue gradient.
- Floating figures moved from the hero into the site-wide background, so they appear on every page and drift on both axes with a slight tilt. Visibility depends on the page: full on home (fading as you scroll past the hero), 55% on the library and record, 30% on text pages, 22% in a case. No figure repeats, and they are hidden on phones.
- Type scale up one step everywhere (body 17 to 18px, headings larger); hero headline up to 7rem.
- Header no longer has its own grey bar and border: it is transparent at the top and becomes a dark blur with a soft fading edge once you scroll.

## Phase 5f: Visual context instead of text (user feedback)
- "Why it is different" is now a looping marquee of eight icon cards moving left to right. It pauses on hover or keyboard focus, and under reduced motion turns into a static wrapped grid with the duplicate copy hidden.
- Big yellow figures: the featured case, every library card and every evidence-card stat show their number large in the contrast colour, with a checkpoint line underneath (dots for checkpoints, diamonds for decisions). These use only the first checkpoint, through a small `teaserOf` helper that keeps the case files out of the browser bundle.
- Case brief: bullet text replaced with three big-number tiles (checkpoints, calls to lock, minutes), three icon rows and the checkpoint line, beside the brief on wide screens.
- Methodology: a no-lookahead diagram, a stacked bar for the 40/30/30 quality weights, Brier and calibration tiles, a 2x2 grid for outcome bias, and icon cards for the research rules.
- New shared pieces: `components/visual/Icon.tsx`, `CaseVisual.tsx`, `Marquee.tsx`.

## Phase 5g: HD screenshots and README polish
- README screenshots retaken at 2880x1800 (1440x900 at 2x) with a Playwright script that plays the Blockbuster case end to end in headless Chromium. The old ones were 800px wide. The script and browser live outside the project, so nothing was added to package.json.
- Two real bugs surfaced while capturing: the light beam was cut off under the transparent header (the hero now extends up behind it), and the sticky header and timeline bars were so see-through that text scrolled behind them stayed readable (raised to 84% opacity).
- README: centred title with badges and the home page as a banner, a small flow diagram of the six steps, and screenshots paired side by side. Britannica replaced by TomTom in the status note and case table, with the reason for the swap.

## Phase 5h: logo
- New mark: six notched arrows around a hexagon, all running counter-clockwise like a tape winding back. Navy on a yellow tile.
- The style (flat, chunky, sharp-cornered shapes on yellow) came from a reference logo the user liked. I drew an original mark rather than copying it, because the reference is another company's brand.
- One source of truth in `lib/brand.ts`. The header lockup, favicon (`app/icon.svg`, `favicon.ico`, `apple-icon.png`), share images and the SVGs in `public/brand/` all draw from it.

## Phase 5i: home intro
- First visit to the home page in a session opens with a short intro on black. The six arrows of the mark draw themselves, fill in, the yellow tile settles behind them, and "Rewind" tracks in below.
- The transition comes out of the logo itself. The tile dissolves, the hexagon in the middle of the ring turns into a window onto the home page, and the ring zooms past the edges of the screen while the hero and header rise in on their usual stagger.
- How it works: a tiny inline script in the layout decides before first paint whether to play (only on "/", once per session, not for links to a section), so the page never flashes first. The hero's rise animations wait, paused, until the logo opens. The black layer is one SVG path with a hexagon cut out of it, scaled together with the ring. Only transform and opacity animate. The overlay unmounts when it finishes.
- Click, tap, scroll or any key skips to the reveal (about 1.5 seconds). Reduced motion gets the finished logo and a plain cross-fade in about a second. If the script ever fails, the page shows itself after 9 seconds.
- Bug found while testing: motion scales SVG groups around their own bounding box, so my fixed origin pointed at the corner of the black layer and the zoom swept the window off screen. Fixed by centring every animated group on the logo.

## Phase 6a: bonus case, McKinsey and Purdue
- First "Advisor's Dilemma" case. You play a McKinsey senior partner on the Purdue account from 2013 to 2018. There are three calls: how to take on the OxyContin sales work, what to propose when insurers threaten to drop the drug, and what to do when a colleague suggests getting rid of old Purdue files.
- The hard part was the no-lookahead rule. Almost everything about McKinsey's work for Purdue only became public in court papers from 2019 on. So the checkpoints only use what anyone could read at the time: CDC death data, FDA label decisions, the 2007 guilty plea, state lawsuits, and McKinsey's own published values (archived copies from 2013 and 2017). What McKinsey actually did comes out in the rewind, from the facts McKinsey admitted in its December 2024 agreement with the Justice Department.
- To stay fair, only one person is named: the partner who pleaded guilty to deleting records. Everyone else is described by role. The case also says plainly that the firm's leadership did not direct the deletions, and that Purdue never used the overdose-rebate idea.
- cdc.gov didn't load from my machine, so I checked the CDC figures against Wayback Machine copies. Three sentences went further than the source said, and I rewrote them. Notes are in `docs/research/mckinsey-purdue-verify.md`.
- The case passed validation and the no-lookahead check on its first run.

## Phase 6b: cursor buddy
- A small green pointer with rounded corners now trails the mouse on desktop, in the site's "wins" green. Its tips type themselves out letter by letter. The bubble takes its full size straight away, so it doesn't grow while typing. The idea came from heyclicky's on-screen buddy. The normal cursor stays, and the buddy follows just below and to the right of it on a soft spring.
- It speaks up in a speech bubble. Point at the McKinsey case in the library and it says Dentsu and Tokyo 2020 is the next Advisor's Dilemma. Open the McKinsey case and it says the same once, for about five seconds. The tips live in `lib/buddy.ts`, keyed by case.
- Near the right or bottom edge the bubble flips so it stays on screen. It only appears with a real mouse (no phones or tablets) and is hidden during the home intro and in forced-colours mode. Reduced motion drops the trailing spring. Screen readers get the same tip as hidden text on the case page.
- A snag while testing: the dev server kept serving an old copy of the stylesheet, so the new styles seemed missing. Clearing the `.next` dev cache fixed it.

## Phase 6c: Dentsu and Tokyo 2020 (bonus case)

- Added `content/cases/dentsu-tokyo2020.json`: 4 checkpoints, 3 decisions (how to sell sponsorships, how to help with test-event contracts, how to answer the charges), 13 dated sources.
- Only people convicted are named as having rigged bids. Takahashi's bribery case is described as an arrest he denies.
- The buddy now points McKinsey players to Dentsu and Dentsu players back to McKinsey.

## Phase 6d: guide cursor

- Replaced the trailing cursor buddy with a guide cursor (`components/site/GuideCursor.tsx`, `lib/guide.ts`). Any component calls `showGuide({ target, text })` or renders `<Guide>`; the green pointer fades in, glides to the target on two no-bounce springs, opens its bubble and types the hint, then leaves after 5 seconds, on a click or on Esc. It stays pinned while scrolling, never blocks clicks, keeps the bubble on screen, and is announced to screen readers. Reduced motion shows it at the target with the full text.
- Hints across the site, personalised from this browser's progress: home (new visitor vs welcome back), library (the case you left half-done), record, and inside a case (spoiler check, objective, dated evidence, each decision, advancing, looking back, the rewind and the debrief). Most show once per tab session.

## Phase 6e: AOL and Time Warner, videos, haptics, spotlight

- Added `content/cases/aol-time-warner.json`: you sit on Time Warner's board from the January 2000 offer to the 2002 accounting inquiries. Sources: CNN/Money, the FTC's 2000 consent order, PBS NewsHour and the SEC's 2005 settlement. SEC charges are described as settled without admitting or denying.
- Every case's debrief has a "Watch" section of verified YouTube videos (checked through YouTube's oEmbed). They load only on click, from youtube-nocookie.com, and only after the rewind, so they can't spoil anything.
- Haptics on phones (`lib/haptics.ts`): a light tap on buttons, a stronger one on locking a decision and rewinding. Uses the Vibration API, or a native switch tick on iPhone. Can be turned off.
- Spotlight mode in the case player: full screen, header, footer and floating figures hidden, room dimmed. Esc leaves.
- Start videos: Blockbuster, Fujifilm, Dentsu and AOL open with a "Set the scene" video on the brief. Only footage from before the case starts is allowed there (`placement: "start"` plus a `recorded` date, checked by the no-lookahead validator). McKinsey has none yet: no clean pre-2013 video was found.
- Simpler decisions: plainer step names (Choose, Who, Why, Lock in). "Who" now asks only how your own choice lands for each person, one tap each, all on one screen. Incentive scoring counts only the options you were asked about.
- Two pages per checkpoint: page 1 is all the facts and the people, ending in an "I've read the facts. Decide" button; page 2 is only the decision, with a way back to the facts.
- Start video is required: the case opens 45 seconds after you press play (remembered per case in this browser).
- Timeline: checkpoints are now placed on the line by percentage, so the dots always sit on it.
- Facts are a readable list, not a grid of boxes: one column of text at most 40rem wide, hairline dividers, the date and big number in a left column, higher-contrast body text at 1.6 line height, and plain "Source ↗" links. The floating background figures are hidden on case pages so nothing sits behind the text.
- The facts read as a story (`components/player/StoryView.tsx`): one paragraph per year, each fact a sentence opening with its month ("In March, ...", named only when it changes), small reference numbers, and a numbered reference list at the end. The people involved are a paragraph too. Facts new at this checkpoint read brighter than older ones.
- Focus while playing: the site header and footer are hidden on the case player so only the case is on screen.
