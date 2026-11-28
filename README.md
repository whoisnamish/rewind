<div align="center">

# Rewind

**Make the call they made. Then rewind the tape.**

[![CI](https://github.com/whoisnamish/rewind/actions/workflows/ci.yml/badge.svg)](https://github.com/whoisnamish/rewind/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-1d6fd6.svg)](LICENSE)
![Next.js 16](https://img.shields.io/badge/Next.js-16-0b3b8c?logo=nextdotjs)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-1d6fd6?logo=typescript&logoColor=white)
![Cost](https://img.shields.io/badge/running%20cost-%240-f5b700)
![No AI](https://img.shields.io/badge/AI-none-0b3b8c)

![Rewind home page](docs/images/home.jpg)

</div>

Rewind is a free web app for practising business judgment on real history. You step through a real company's crisis seeing only what was public at the time, decide what you would do, and then watch what actually happened. It scores your reasoning separately from your luck.

**Live site:** coming soon (deploying to Vercel next)

> **Status: work in progress.** Two of the four main cases are written and playable (Blockbuster and Fujifilm). TomTom, Better Place and the bonus McKinsey/Purdue case are being researched. The screenshots on this page come from the app running locally, and an animated GIF of the rewind will be added once the site is live.

---

## Contents

1. [The problem](#the-problem)
2. [The idea](#the-idea)
3. [The core concept](#the-core-concept-decision-quality-vs-outcome)
4. [How it was made](#how-it-was-made)
5. [Case library](#case-library)
6. [Methodology](#methodology)
7. [Architecture](#architecture)
8. [Tech stack](#tech-stack)
9. [Run it locally](#run-it-locally)
10. [Add your own case](#add-your-own-case)
11. [Testing and quality](#testing-and-quality)
12. [What I'd build next](#what-id-build-next)
13. [Sources and credits](#sources-and-credits)
14. [Disclaimer](#disclaimer)
15. [About me](#about-me)

---

## The problem

I built this while preparing for consulting internship interviews, and the usual practice material kept bothering me.

- **The cases are made up.** Practice cases are tidy on purpose: one client, clean numbers, a single right answer. Real decisions are messy, made with partial information, and full of noise that looks important.
- **You never find out if your judgment was any good.** With an invented case there is no reality to check against. You compare yourself to a model answer someone else wrote.
- **Incentives get ignored.** Most frameworks treat the company as one rational actor. In real life the CEO's bonus, the lenders' loan terms, an activist on the board and the staff whose jobs are at stake all pull in different directions, and that often decides what happens.

What interviewers actually grade is the reasoning: how you structure a problem, which facts you treat as important, whether you notice who wins and who loses, and whether you can land on a clear recommendation. They are not grading whether you can predict the future. I wanted a tool that trains exactly that, on cases where there is a real answer to compare against afterwards.

## The idea

A case in Rewind plays in six steps.

```mermaid
flowchart LR
  A["1 Spoiler check"] --> B["2 Brief"] --> C["3 Timeline"] --> D["4 Who wins"] --> E["5 Lock the call"] --> F["6 Rewind and debrief"]
  E -. next checkpoint .-> C
```

**1. Spoiler check.** Before anything else, you say whether you already know how the story ended. It doesn't change your score, but My Record later compares how you do on cases you knew versus cases you didn't.

**2. Drop in.** A short brief (under 120 words) puts you in the room on a real date, with a real person asking for your advice and a clear objective.

| Spoiler check | The brief |
|---|---|
| ![Spoiler check](docs/images/1-spoiler.jpg) | ![The brief](docs/images/2-brief.jpg) |

**3. Replay the timeline.** You move forward through 4 to 7 dated checkpoints. Each one adds 3 to 6 evidence cards, every card with its date and a linked source. Some cards are red herrings: true facts that looked important at the time but weren't. You can scrub back to earlier checkpoints, but the future stays locked.

![The timeline and evidence](docs/images/3-timeline.jpg)

**4. Read the incentives.** At each decision you go through the stakeholders one at a time and mark how each option would land for them: wins, neutral or loses. Their pay structures and what they wanted at the time are on their cards.

| Who wins, who loses | The stakeholder board |
|---|---|
| ![Tagging how each option lands for each stakeholder](docs/images/5b-people.jpg) | ![The stakeholder board](docs/images/4-incentives.jpg) |

**5. Make the call.** You choose one of 3 or 4 options (one of them is what the company really did), pick the 2 or 3 evidence cards that drove your choice, set how confident you are, and write a one-line "so what". Then you lock it. There is no going back.

| Choose | Commit |
|---|---|
| ![Choosing an option](docs/images/5-decision.jpg) | ![Setting confidence and writing the so-what](docs/images/5c-commit.jpg) |

**6. Rewind and debrief.** The tape rewinds, then plays forward: your call next to theirs, what happened next, and the signals you missed. The debrief gives you three scores and places you on the outcome-bias 2x2.

| The rewind | The debrief |
|---|---|
| ![Your calls next to what the company really did](docs/images/6-rewind.jpg) | ![Three scores and the outcome-bias 2x2](docs/images/7-debrief.jpg) |

## The core concept: decision quality vs outcome

A good decision can turn out badly, and a bad decision can get lucky. Judging a choice only by how it turned out is called **outcome bias**, and it is how people learn the wrong lessons from history. So Rewind keeps two scores apart:

- **Decision quality (0 to 100)** grades your process using only what was knowable then: did you pick the evidence that mattered, read the incentives right, and choose something your own evidence supports?
- **Outcome match (0 to 100)** grades your choices in hindsight, using what actually happened next.

Put them together and you land in one of four boxes:

| | Good outcome | Bad outcome |
|---|---|---|
| **Good decision** | Deserved success | Bad luck |
| **Bad decision** | Dumb luck | Poetic justice |

"Dumb luck" is the dangerous one, because it feels like skill.

A third score, **calibration**, checks whether your confidence matches reality. It uses a Brier score: the average of (your confidence minus how the call actually scored) squared. 0 is perfect, and saying 50% on a coin flip every time gives 0.25.

**A worked example from a real test run.** While testing, I played the Blockbuster case quickly. I matched Blockbuster's real choice on the first two decisions, but I grabbed evidence carelessly and tagged stakeholders without much thought. The debrief gave me:

- Decision quality **22**: my evidence and incentive reading didn't support my calls.
- Outcome match **60**: the calls themselves held up reasonably well in hindsight.
- Brier score **0.07**: I said 70% each time, and my calls scored 60%, so I was well calibrated.

That puts the run in **Dumb luck**, and the debrief headline said so: "It worked out. Your reasoning didn't earn it." That is exactly the lesson the app is built to teach.

## How it was made

The full diary, written as I went, is in [BUILD_LOG.md](BUILD_LOG.md). Here is the short version, phase by phase.

### Research: the case prep market and what interviewers look for

- **What I did:** looked at how people usually practise (casebooks, partner drills, frameworks) and at what firms say they assess: structuring, judgment under uncertainty, synthesis into a clear recommendation, and commercial awareness.
- **Key decision:** the gap is not more frameworks. It is checking your judgment against reality, and paying attention to people's incentives. That became the two pillars of the app.
- **What I learned:** a tool is more convincing in an interview when it trains the exact skill being tested, rather than being impressive in general.

### Choosing the concept and cutting features

- **What I did:** settled on "replay real history with no hindsight, then reveal."
- **What I cut:**
  - **AI features.** AI grading of free text would be the obvious extra, but it costs money per use, can be inconsistent, and is hard to explain to a user who disagrees with a score.
  - **Accounts and a backend.** Version 1 uses plain rules that anyone can read on the Methodology page. Scores live in the browser, so there is no database to secure or pay for.
- **What I learned:** cutting features is a decision you should be able to defend, the same as adding one. Rule-based scoring is less clever but completely transparent.

### Case selection

- **What I did:** shortlisted 10 real disruption cases and scored each one against written criteria (the full table is in [docs/CASE_SHORTLIST.md](docs/CASE_SHORTLIST.md)):
  - a clear decision window
  - enough public evidence available at the time
  - visible conflicts between stakeholders
  - an ending most people don't know, or a lesser-known moment inside a famous story
  - variety across industry, decade, region and outcome
- **Key decision:** picked Britannica, Fujifilm, Blockbuster and Better Place. (Britannica was later swapped for TomTom, because I could not reliably get at its early-1990s primary sources online.) Between them they cover an incumbent that misread the threat, one that reinvented itself, a good response that was reversed, and a disruptor that failed. I added a bonus "Advisor's Dilemma" case on McKinsey's work for Purdue Pharma, kept separate so the disruption theme stays clean.
- **What changed:** "avoid famous endings" turned into "pick a moment inside the story that most people never heard about". Everyone knows Blockbuster died, but few know about Total Access or the fight over the CEO's bonus.

### Researching each case

- **Sources:** primary documents wherever possible.
  - Blockbuster: Blockbuster's and Netflix's SEC filings (10-K, 10-Q, 8-K, proxy statements).
  - Fujifilm: Fujifilm's annual reports, Kodak's SEC filings and Konica Minolta's press releases.
- **How facts are dated:** every card cites a document *published* on or before its checkpoint, not just an event that happened before it. If the only source for an old fact is a later report, that fact can't be used early. Dates given only as a month count as the last day of that month, the strict reading. Figures are shown as they were reported at the time, not as later restated.
- **How leaks are prevented:** a validation script checks every date in every case file before every build. On its very first run it caught a real leak: a Blockbuster card cited a filing from August 14, 2007 on a checkpoint dated August 12.
- **Fact checking:** for Fujifilm I turned the annual report PDFs into text and searched for every figure in the case. This removed a wrong Kodak dividend claim, a figure I had only seen in a summary, and a number I had misread (a percentage I took for a yen amount). Anything not checked word for word is listed in `docs/research/<case>-verify.md`.
- **What I learned:** "no hindsight" is harder than it sounds, and the boring documents are the best ones. Blockbuster's proxy statement showed the CEO's bonus was tied to operating income, the exact number his online strategy was pushing down.

### Designing the scoring system

- **What I did:** wrote the scoring as pure functions (same input, same output, nothing else touched) with every weight in one file that the Methodology page imports, so the explanation can never disagree with the code.
- **Why rule-based:** transparent, free to run, the same for everyone, and easy to test. The limits are written down on the Methodology page.
- **What I learned:** a score has to be explainable to the person who disagrees with it, or they stop trusting the whole tool.

### Design, using the Apple design skills

- **What I did:** installed two design skills for my AI coding assistant: Emil Kowalski's `apple-design` (motion and interaction feel) and dickwu's `apple-design-hig` (a reviewer built on Apple's Human Interface Guidelines). Where they disagreed, I wrote down which rule I followed and why (see Step 0 in the build log).
- **In practice:**
  - System fonts and size-specific letter spacing.
  - Translucent blur only on the floating header and bottom bar.
  - Springs with no bounce, and motion that enters and leaves along the same path.
  - A blue-to-navy palette with yellow saved for primary actions and key figures.
  - A swinging light beam on the home page, and real figures from the cases drifting in the background, fainter on pages where you read or decide.
  - Colour-blind-safe chart colours checked with a validator script, not by eye.
  - With "reduce motion" switched on, slides become simple fades.
- **What changed after playtesting:** the first decision flow asked you to tag every stakeholder for every option in one big grid before you had even chosen anything. It felt heavy, and the step changes were easy to miss. I reordered it to choose first, then test that choice against one stakeholder at a time. I also added a sliding stepper, and the main button now names the next step and says what is still missing. A later pass swapped walls of text for visuals: big yellow figures, checkpoint lines, a looping strip of feature cards and diagrams on the methodology page.
- **What I learned:** the order of questions changes how hard a task feels, even when the questions are identical.

### Testing, validation and QA

- **Automated:** 52 tests cover scoring (including edge cases like no evidence, all red herrings, 50% vs 95% confidence), every case file's schema and dates, a test that deliberately injects a future-dated card and expects it to be caught, and browser storage (resume, corrupted data, storage that's blocked).
- **By hand:** I played the cases end to end in a real browser at desktop and phone sizes. That found bugs no unit test would have caught:
  - The header overflowing on a 375px phone.
  - Pages opening halfway down after a stage change.
  - A rewind "Skip" button that left the playhead stuck mid-tape.
- **What I learned:** tests prove the logic; only using the thing proves the experience.

### Deployment

- **Plan:** Vercel's free tier, with GitHub Actions running lint, type checks, case validation and tests on every push. The site is fully static apart from the share-image generator, so hosting costs nothing. This section will be updated with the live URL and Lighthouse scores once it's deployed.

## Case library

| Case | Company | Industry | Era | Region | Decision points | Hook |
|---|---|---|---|---|---|---|
| **Be Kind, Rewind** | Blockbuster Inc. | Video rental and retail | 2005-2007 | United States | Fight for online rental or retreat; how far to push Total Access; what a new CEO does with it | The world's biggest rental chain has just killed its own late fees, and now it has to outrun a mail-order upstart with a debt load it didn't have a year ago. |
| **After Film** | Fuji Photo Film Co. (Fujifilm) | Imaging and materials | 2003-2008 | Japan | What to build the company around; what to do with the film factories; where to invest next | Film still pays the bills at one of Japan's best-run companies, but digital cameras are booming. |
| TomTom *(in research)* | TomTom | Navigation devices | 2007-2009 | Netherlands | Coming soon | The sat-nav leader bets on owning the map just as phones start to give navigation away. |
| Better Place *(in research)* | Better Place | Electric vehicles | 2008-2012 | Israel and Denmark | Coming soon | A battery-swap network that needed the whole world to change at once. |
| Advisor's Dilemma *(bonus, in research)* | McKinsey and Purdue Pharma | Consulting | 2000s-2010s | United States | Coming soon | What an adviser owes to people who aren't the client. |

## Methodology

The full version, with numbers read straight from the scoring code, is on the site's Methodology page. In plain English:

**Decision quality**, per decision, is 40% evidence + 30% incentives + 30% coherence:

- **Evidence (40%).** The case author marks the key evidence for each decision. You pick 2 or 3 cards.
  - Precision counts 60%: how many of your picks were key.
  - Recall counts 40%: how many of the key cards you found.
  - Each red herring you pick costs 25 points. The score never goes below 0.
- **Incentives (30%).** The share of your wins/neutral/loses tags that match the answer key. Where a stakeholder's position was genuinely arguable, more than one answer is accepted.
- **Coherence (30%).** Does your choice follow from your own evidence? Every option lists the cards that support it and the cards that cut against it. The score is (supporting picks minus contradicting picks) divided by your picks, floored at 0.

**Outcome match:**
- Each option has an outcome score set by the case author from what happened next. The company's real choice isn't automatically 100: if it turned out badly, it scores low.

**Calibration:**
- Confidence runs from 50% to 95% in 5% steps.
- The Brier score is shown on each debrief.
- Across cases, being within 10 points of your average result counts as well calibrated.

**So-what bonus:**
- After the rewind you compare your one-line "so what" with a model answer and tick up to three boxes (answers the objective, specific, actionable).
- Each tick is worth 2 points, up to 6. It's self-assessed and deliberately small.

**The 2x2:**
- A decision quality of 60 or more is a good decision.
- An outcome match of 50 or more is a good outcome.

**The no-lookahead rule:**
- Nothing on a checkpoint may be dated after it: evidence, sources and stakeholder updates are all checked.
- It is enforced twice: by the validation script before every build, and again by the player at runtime, which filters cards by date.

**Research and sourcing rules:**
- Primary sources first.
- Every fact dated and linked.
- Original wording, with very short quotes only when needed.
- Estimates marked with a badge.
- Red herrings are true facts, never invented ones.
- Real people are described factually, with no speculation about motives presented as fact.

**Known limitations:**
- Rule-based scoring can't fully judge free-text reasoning. The so-what is self-assessed for that reason.
- Case selection involves judgment, and so do the answer keys.
- Public sources miss internal company information the real decision-makers had.
- Outcome scores depend on the author's reading of history, and the counterfactuals (what would have happened otherwise) are uncertain.
- With only a few cases played, calibration numbers are noisy.

## Architecture

```mermaid
flowchart LR
  subgraph Content
    J["content/cases/*.json<br/>one file per case"]
  end
  subgraph Rules
    S["lib/schema<br/>Zod schema + date integrity"]
    W["lib/scoring/weights.ts<br/>every weight in one place"]
    SC["lib/scoring<br/>pure scoring functions"]
  end
  subgraph Checks
    V["scripts/validate-cases.ts<br/>runs before every build + in CI"]
    T["tests/<br/>Vitest"]
  end
  subgraph App
    R["lib/content/cases.ts<br/>case registry"]
    P["components/player<br/>timeline, decision flow, rewind, debrief"]
    ST["lib/storage<br/>browser storage"]
    M["app/methodology<br/>imports the same weights"]
  end
  J --> S --> V
  J --> R --> P
  W --> SC --> P
  W --> M
  P <--> ST
  S --> T
  SC --> T
```

**Folder structure**

| Folder | What's in it |
|---|---|
| `app/` | The pages (home, library, player, My Record, Methodology, About, Disclaimer, share pages, 404, error) and social preview images. |
| `components/player/` | The case player: timeline scrubber, evidence cards, stakeholder board, decision flow, rewind and debrief. |
| `components/charts/` | Hand-built SVG charts for the debrief and My Record. |
| `components/site/` | Header, footer, logo and the animated background. |
| `content/cases/` | The cases themselves, one JSON file each. |
| `lib/schema/` | What a case file is allowed to contain, plus the date checks. |
| `lib/scoring/` | Scoring functions and the single weights file. |
| `lib/storage/` | Saving progress and results in the browser. |
| `lib/content/` | The list of cases the app shows. |
| `scripts/` | Case validation and a case preview generator. |
| `tests/` | Automated tests. |
| `docs/` | The case shortlist, per-case verification lists, previews and README images. |

## Tech stack

| Tool | Why |
|---|---|
| Next.js 16 (App Router) | Static pages by default, so the site is fast and free to host. |
| React 19 + TypeScript | Type checking catches mistakes in case data and scoring before they ship. |
| Tailwind CSS v4 | Quick, consistent styling with design tokens in one file. |
| Zod | Validates every case file against a strict schema. |
| Motion | Interruptible spring animations for the timeline, rewind and decision steps. |
| Vitest | Fast tests for the scoring and the case files. |
| Vercel (free tier) | One-click deploys from GitHub. |
| GitHub Actions | Runs lint, types, validation and tests on every push. |

No AI, no database and no chart library in version 1. Every service used has a free tier.

## Run it locally

You need [Node.js](https://nodejs.org) version 20 or newer. Check with:

```bash
node --version
```

1. Download the code:

```bash
git clone https://github.com/whoisnamish/rewind.git
```

2. Go into the folder:

```bash
cd rewind
```

3. Install the dependencies (this takes a minute the first time):

```bash
npm install
```

4. Start the app:

```bash
npm run dev
```

5. Open http://localhost:3000 in your browser.

Other useful commands:

```bash
npm run check
```

That runs lint, type checks, case validation and all the tests in one go.

```bash
npm run build
```

That makes a production build (it validates the cases first and stops if anything is wrong).

## Add your own case

A case is a single JSON file in `content/cases/`. Copy `content/cases/blockbuster.json` as a model, then register your file in `lib/content/cases.ts`. Run `npm run validate`: it will tell you exactly what's missing or dated wrong. A full authoring guide and a blank template (CASE_AUTHORING.md) are coming next.

## Testing and quality

- **What's tested:**
  - Scoring rules and their edge cases.
  - Every case file's structure and dates.
  - A deliberate future-date leak, which must be caught.
  - Browser storage, including corrupted and blocked storage.
- **Run the tests:** `npm test` (or `npm run check` for everything).
- **Continuous integration:** every push runs the same checks on GitHub Actions.
- **Lighthouse:** the target is 90+ on mobile for performance, accessibility, best practices and SEO. Scores will be added here after deployment.
- **QA checklist:** QA.md is coming with the deploy.

## What I'd build next

- **AI feedback on "so what" lines**, as an optional extra next to the rule-based score, never replacing it.
- **More case packs:** a Japan market entry pack, a healthcare pack, and more "advisor's dilemma" ethics cases.
- **Team mode:** a group plays the same case and compares decisions before the rewind, like a case interview with peers.
- **Educator dashboard:** a teacher sets a case and sees how a class reasoned, without collecting personal data.
- **Optional accounts**, so your record follows you between devices.

## Sources and credits

- **Case sources:** every case cites its sources on each evidence card, with links, and the full source list sits at the end of each case file in `content/cases/`. Verification status per case: [Blockbuster](docs/research/blockbuster-verify.md), [Fujifilm](docs/research/fujifilm-verify.md).
- **Design skills:**
  - [`apple-design`](https://github.com/emilkowalski/skills) by Emil Kowalski.
  - `apple-design-hig` by dickwu, a reviewer built on Apple's Human Interface Guidelines.
- **Libraries:** Next.js, React, Tailwind CSS, Zod, Motion and Vitest, all open source.

## Disclaimer

Rewind is an educational tool. It isn't affiliated with, endorsed by or connected to any company or person featured. Facts are summarized from public sources and cited on every card. Outcome scores and answer keys are the author's judgment, explained on the Methodology page. Nothing here is investment or business advice. If you spot an error, please open an issue.

## About me

*Placeholder: a short bio goes here.*

- LinkedIn: *add link*
- Email: *add address*
- GitHub: [@whoisnamish](https://github.com/whoisnamish)

Code released under the [MIT License](LICENSE).
