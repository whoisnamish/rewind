<div align="center">

# Rewind

**You’re the boss. What do you do?**

[![CI](https://github.com/whoisnamish/rewind/actions/workflows/ci.yml/badge.svg)](https://github.com/whoisnamish/rewind/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-1d6fd6.svg)](LICENSE)
![Next.js 16](https://img.shields.io/badge/Next.js-16-0b3b8c?logo=nextdotjs)
![Cost](https://img.shields.io/badge/running%20cost-%240-f5b700)

![Rewind home page](docs/images/home.jpg)

</div>

Rewind is a free web app where you replay real business decisions. You see only what was public at the time, make the call yourself, and then rewind to see what really happened.

**Live site:** coming soon.
**Status:** five cases are playable: Blockbuster, Fujifilm, AOL and Time Warner, and two bonus cases, McKinsey/Purdue and Dentsu/Tokyo 2020. TomTom and Better Place are in research.

## Why I built it

I was preparing for consulting internship interviews, and every practice case was made up. Clean numbers, one right answer, and no way to know if my judgment was actually good. I wanted to practise on real decisions where there is a real answer to check against afterwards.

## How a case works

1. **Spoiler check.** Tell it if you already know the ending.
2. **The brief.** A real date, a real person asking for advice, and a goal.
3. **The story.** Move through dated checkpoints. Each one adds a chapter of the story, with numbered sources. Some facts are true but misleading.
4. **Who wins.** For each option, mark which stakeholders win or lose.
5. **Lock your call.** Pick an option, the evidence behind it, and how confident you are.
6. **Verdict.** Each call gets the model's chance of it working, typed out on a black screen.
7. **Rewind.** See your call next to the real one, what happened next, and your scores.

| The story | The decision |
|---|---|
| ![The case told as a dated story with sources](docs/images/3-timeline.jpg) | ![Choosing an option](docs/images/5-decision.jpg) |

| The verdict | The rewind |
|---|---|
| ![Each call with the model's chance of it working](docs/images/8-verdict.jpg) | ![Your calls next to what the company really did](docs/images/6-rewind.jpg) |

| The debrief | |
|---|---|
| ![Three scores and the outcome-bias 2x2](docs/images/7-debrief.jpg) | |

## Good call or lucky call?

A good decision can turn out badly, and a bad one can get lucky. So Rewind gives you two separate scores:

- **Decision quality** checks your reasoning using only what was known then.
- **Outcome match** checks how your choices held up in hindsight.

| | Good outcome | Bad outcome |
|---|---|---|
| **Good decision** | Deserved success | Bad luck |
| **Bad decision** | Dumb luck | Poetic justice |

A third score checks whether your confidence matched how you actually did. When I tested the Blockbuster case in a hurry, I landed in "Dumb luck": my calls held up, but my reasoning didn't earn them.

Every rule and weight is explained in plain English on the site's Methodology page.

## Cases

| Case | Company | Years | Status |
|---|---|---|---|
| Be Kind, Rewind | Blockbuster | 2005-2007 | Playable |
| After Film | Fujifilm | 2003-2008 | Playable |
| TomTom | TomTom | 2007-2009 | In research |
| Better Place | Better Place | 2008-2012 | In research |
| The Advisor's Dilemma (bonus) | McKinsey and Purdue Pharma | 2013-2018 | Playable |
| Dentsu and Tokyo 2020 (bonus) | Dentsu | 2014-2023 | Playable |
| AOL and Time Warner | Time Warner | 2000-2009 | Playable |

## How it was built

- **Real sources only.** Facts come from company filings and annual reports. Every card has a date and a link.
- **No peeking ahead.** A script checks that nothing on a checkpoint is dated after it. On its first run it caught a Blockbuster card citing a filing two days too late.
- **No AI and no accounts.** Scoring is simple rules anyone can read, and your progress stays in your browser. That keeps it free.
- **Tested.** 61 automated tests cover the scoring and the case files, plus I played every case by hand on desktop and phone.

The full diary is in [BUILD_LOG.md](BUILD_LOG.md).

Built with Next.js, React, TypeScript, Tailwind CSS, Motion, Zod and Vitest. Hosted on Vercel's free tier.

## Run it locally

You need [Node.js](https://nodejs.org) 20 or newer.

```bash
git clone https://github.com/whoisnamish/rewind.git
```

```bash
cd rewind
```

```bash
npm install
```

```bash
npm run dev
```

Then open http://localhost:3000. To run all the checks and tests, use `npm run check`.

## Disclaimer

Rewind is an educational project. It isn't connected to any company or person in the cases. Facts are summarized from public sources and cited on every card. The scores and answer keys are my judgment, explained on the Methodology page. If you spot a mistake, please open an issue.

## About me

*Placeholder: a short bio goes here.*

Built by Namish Oberoi.

- LinkedIn: https://www.linkedin.com/in/namishoberoi/
- Email: namishoberoi2008@gmail.com
- GitHub: [@whoisnamish](https://github.com/whoisnamish)

Released under the [MIT License](LICENSE).
