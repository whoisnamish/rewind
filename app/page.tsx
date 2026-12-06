import Link from 'next/link';
import { cases, teaserOf } from '@/lib/content/cases';
import { CaseVisual } from '@/components/visual/CaseVisual';
import { Marquee, type MarqueeItem } from '@/components/visual/Marquee';
import { Intro } from '@/components/site/Intro';
import { HomeGuide } from '@/components/site/PageGuides';

export default function Home() {
  const featured = cases[0];
  return (
    <>
      <Intro />
      <HomeGuide featured={featured.id} titles={Object.fromEntries(cases.map((c) => [c.id, c.meta.title]))} />
      <section className="relative isolate -mt-16 flex min-h-svh flex-col items-center justify-center overflow-hidden px-4 pt-36 pb-20 text-center sm:px-6">
        <div className="hero-beam -z-10" aria-hidden="true" />
        <div className="hero-beam hero-beam-2 -z-10" aria-hidden="true" />
        <HeroSparks />

        <p className="rise t-subhead inline-flex items-center gap-2 rounded-full border border-separator bg-surface/60 py-1 pr-1 pl-3 text-label-2 backdrop-blur" style={{ ['--i' as string]: 0 }}>
          Their history, your
          <span className="inline-flex items-center gap-1 rounded-full bg-surface-2 px-2 py-0.5 font-semibold text-label">
            <RewindIcon className="h-3 w-3 text-accent" /> call
          </span>
        </p>
        <h1 className="rise t-display mt-6 max-w-6xl text-[clamp(3rem,8.5vw,7rem)]" style={{ ['--i' as string]: 1 }}>
          Be the boss of a real company.
          <br />
          <span className="hero-gradient">See if you’d have got it right.</span>
        </h1>

        <p className="rise hero-explain mx-auto mt-6 max-w-2xl text-label" style={{ ['--i' as string]: 2 }}>
          Rewind drops you into a real business decision from history, like Blockbuster facing Netflix. You read only what was known at the time, make the call yourself, then see what really happened and how good your reasoning was.
        </p>

        <ul className="rise t-subhead mt-8 flex flex-wrap justify-center gap-x-5 gap-y-2 text-label-2" style={{ ['--i' as string]: 2 }}>
          {FEATURES.map(([label, icon]) => (
            <li key={label} className="inline-flex items-center gap-1.5">
              <FeatureIcon kind={icon} />
              {label}
            </li>
          ))}
        </ul>

        <div className="rise mt-9 flex flex-wrap justify-center gap-3" style={{ ['--i' as string]: 3 }}>
          <Link id="home-start" href={`/cases/${featured.id}`} className="pressable t-headline inline-flex min-h-12 items-center gap-3 rounded-full btn-primary py-1.5 pr-1.5 pl-6">
            Start a case
            <span aria-hidden="true" className="grid h-9 w-9 place-items-center rounded-full bg-[var(--on-hi)] text-[var(--hi-2)]">→</span>
          </Link>
          <Link id="home-library" href="/cases" className="pressable t-headline inline-flex min-h-12 items-center rounded-full border border-label-3/50 bg-surface/40 px-6 backdrop-blur hover:border-label-2">
            Browse the library
          </Link>
        </div>

        <div className="t-footnote absolute inset-x-0 bottom-6 mx-auto hidden max-w-[88rem] items-center justify-between px-6 text-label-2 md:flex">
          <p>
            <span className="font-semibold text-label">{cases.length} cases</span> live · free, no sign-up
          </p>
          <a href="#how-h" className="inline-flex items-center gap-1.5 hover:text-label">
            <span><span className="font-semibold text-label">Scroll</span> to explore</span>
            <span aria-hidden="true" className="hero-float inline-block" style={{ ['--d' as string]: 0 }}>↓</span>
          </a>
        </div>
      </section>

      {/* How it works */}
      <section aria-labelledby="how-h" className="mx-auto max-w-[88rem] px-4 py-12 sm:px-6">
        <h2 id="how-h" className="t-title-2 scroll-mt-24">How it works</h2>
        <ol className="mt-6 grid gap-4 md:grid-cols-3">
          {[
            { n: '1', t: 'Investigate', d: 'Dated evidence, some of it noise.', visual: 'timeline' },
            { n: '2', t: 'Decide', d: 'Pick a move, map who wins, set your confidence.', visual: 'decide' },
            { n: '3', t: 'Rewind', d: 'See what really happened. Reasoning and luck scored apart.', visual: 'rewind' },
          ].map((s) => (
            <li key={s.n} className="card card-hover rise-on-scroll p-6">
              <StepVisual kind={s.visual} />
              <p className="t-eyebrow mt-6 text-accent">Step {s.n}</p>
              <h3 className="t-title-3 mt-1">{s.t}</h3>
              <p className="t-subhead mt-2 text-label-2">{s.d}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Featured */}
      <section aria-labelledby="featured-h" className="mx-auto max-w-[88rem] px-4 py-12 sm:px-6">
        <h2 id="featured-h" className="t-eyebrow flex items-center gap-2 text-hi-text">
          <span className="pulse-dot h-1.5 w-1.5 rounded-full bg-hi" aria-hidden="true" />
          Featured case
        </h2>
        <Link href={`/cases/${featured.id}`} className="group card card-hover rise-on-scroll mt-3 grid items-stretch gap-8 p-6 sm:p-8 md:grid-cols-[1fr_1fr]">
          <div>
            <p className="t-eyebrow text-accent">{featured.meta.industry} · {featured.meta.era}</p>
            <p className="t-title-1 mt-2">{featured.meta.title}</p>
            <p className="t-subhead mt-1 font-semibold text-label-2">{featured.meta.company}</p>
            <p className="t-callout mt-4 max-w-xl text-label-2">{featured.meta.hook}</p>
            <ul className="mt-6 flex flex-wrap gap-2">
              {[featured.meta.region, featured.meta.difficulty.charAt(0).toUpperCase() + featured.meta.difficulty.slice(1), `~${featured.meta.estimatedMinutes} min`].map((t) => (
                <li key={t} className="t-footnote rounded-full bg-surface-2 px-3 py-1 font-semibold text-label-2 capitalize">{t}</li>
              ))}
            </ul>
            <span className="t-headline mt-6 inline-block text-accent transition-transform group-hover:translate-x-1">Open the case →</span>
          </div>
          <CaseVisual t={teaserOf(featured)} />
        </Link>
      </section>

      {/* Why different */}
      <section aria-labelledby="why-h" className="mx-auto max-w-[88rem] px-4 py-12 pb-24 sm:px-6">
        <h2 id="why-h" className="t-title-2">Why it is different</h2>
        <div className="mt-6">
          <Marquee label="What makes Rewind different" items={WHY} />
        </div>
      </section>
    </>
  );
}

const WHY: MarqueeItem[] = [
  { title: 'Real dates', body: 'Nothing from the future leaks in.', icon: 'clock' },
  { title: 'Incentives', body: 'Who gains, who loses, and why.', icon: 'people' },
  { title: 'Process over luck', body: 'Quality and outcome scored apart.', icon: 'scale' },
  { title: 'Calibration', body: 'See if you run overconfident.', icon: 'gauge' },
  { title: 'Red herrings', body: 'True facts that pull you the wrong way.', icon: 'alert' },
  { title: 'Primary sources', body: 'Filings and reports, linked on every card.', icon: 'doc' },
  { title: 'Plain rules', body: 'No AI grading. Every score is explained.', icon: 'rules' },
  { title: 'Free', body: 'No sign-up, nothing to install.', icon: 'gift' },
];

function StepVisual({ kind }: { kind: string }) {
  if (kind === 'timeline')
    return (
      <svg viewBox="0 0 240 48" className="h-12 w-full" aria-hidden="true">
        <line x1="8" y1="24" x2="232" y2="24" stroke="var(--surface-2)" strokeWidth="4" strokeLinecap="round" />
        <line x1="8" y1="24" x2="128" y2="24" stroke="var(--accent)" strokeWidth="4" strokeLinecap="round" className="draw-line" />
        {[8, 64, 128, 184, 232].map((x, i) => (
          <circle key={x} className={i === 2 ? 'pulse-dot' : undefined} cx={x} cy="24" r={i === 2 ? 8 : 5} fill={i <= 2 ? 'var(--accent)' : 'var(--surface-2)'} stroke={i === 2 ? 'var(--accent-soft)' : 'none'} strokeWidth="6" />
        ))}
      </svg>
    );
  if (kind === 'decide')
    return (
      <svg viewBox="0 0 240 48" className="h-12 w-full" aria-hidden="true">
        {[['+', 'var(--benefits)'], ['0', 'var(--neutral)'], ['−', 'var(--loses)']].map(([s, col], i) => (
          <g key={s} transform={`translate(${8 + i * 78} 6)`}>
            <rect width="68" height="36" rx="10" fill="var(--surface-2)" />
            <text x="34" y="24" textAnchor="middle" fontSize="16" fontWeight="700" fill={col}>{s}</text>
          </g>
        ))}
      </svg>
    );
  return (
    <svg viewBox="0 0 240 48" className="h-12 w-full" aria-hidden="true">
      <line x1="8" y1="24" x2="232" y2="24" stroke="var(--surface-2)" strokeWidth="4" strokeLinecap="round" />
      <line x1="8" y1="24" x2="160" y2="24" stroke="var(--accent)" strokeWidth="4" strokeLinecap="round" opacity="0.5" className="draw-line" />
      <path d="M118 12 104 24l14 12M138 12l-14 12 14 12" fill="none" stroke="var(--accent)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="210" cy="24" r="6" fill="var(--label-3)" />
    </svg>
  );
}

const FEATURES = [
  ['Real, dated sources', 'doc'],
  ['No hindsight', 'clock'],
  ['Incentive maps', 'people'],
  ['Scored on reasoning', 'target'],
] as const;

const SPARKS = [
  [32, 18], [41, 30], [58, 14], [66, 27], [48, 9], [36, 66], [62, 70], [53, 78], [27, 52], [71, 58], [45, 88], [57, 40],
];

function HeroSparks() {
  return (
    <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
      {SPARKS.map(([x, y], i) => (
        <span key={i} className="hero-spark absolute h-[3px] w-[3px] rounded-full bg-label/60" style={{ left: `${x}%`, top: `${y}%`, ['--d' as string]: i * 0.7 }} />
      ))}
    </div>
  );
}

function RewindIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={className} fill="currentColor" aria-hidden="true">
      <path d="M8 3.5v9L1.5 8 8 3.5Zm6.5 0v9L8 8l6.5-4.5Z" />
    </svg>
  );
}

function FeatureIcon({ kind }: { kind: (typeof FEATURES)[number][1] }) {
  const common = { viewBox: '0 0 16 16', className: 'h-3.5 w-3.5 text-accent', fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true };
  if (kind === 'doc') return <svg {...common}><path d="M4 1.75h5.5L12.5 5v9.25h-8.5z" /><path d="M6.5 8.5h4M6.5 11h3" /></svg>;
  if (kind === 'clock') return <svg {...common}><circle cx="8" cy="8" r="6" /><path d="M8 4.75V8l2 1.5" /></svg>;
  if (kind === 'people') return <svg {...common}><circle cx="5.5" cy="5.5" r="2.25" /><circle cx="11" cy="6.5" r="1.75" /><path d="M1.75 13.5c.5-2.25 2-3.5 3.75-3.5s3.25 1.25 3.75 3.5M10 10.25c1.75-.25 3.25.75 3.75 3.25" /></svg>;
  return <svg {...common}><circle cx="8" cy="8" r="6" /><circle cx="8" cy="8" r="3" /><circle cx="8" cy="8" r=".75" fill="currentColor" /></svg>;
}
