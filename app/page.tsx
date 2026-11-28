import Link from 'next/link';
import { cases } from '@/lib/content/cases';
import { formatDate } from '@/lib/player/visibility';

export default function Home() {
  const featured = cases[0];
  const firstCp = featured.checkpoints[0];
  const sample = firstCp.evidence.find((e) => e.stat) ?? firstCp.evidence[0];
  // Real figures for the floating hero decoration, taken only from each case's first checkpoint so nothing is spoiled.
  const figures = cases
    .flatMap((c) => c.checkpoints[0].evidence.flatMap((e) => (e.stat ? [e.stat.value] : [])).concat(formatDate(c.checkpoints[0].date, 'month')))
    .slice(0, FLOAT_SPOTS.length);
  return (
    <>
      <section className="relative isolate flex min-h-[calc(100svh-3.5rem)] flex-col items-center justify-center overflow-hidden px-4 py-20 text-center sm:px-6">
        <div className="hero-beam -z-10" aria-hidden="true" />
        <HeroDecor figures={figures} />

        <p className="rise t-footnote inline-flex items-center gap-2 rounded-full border border-separator bg-surface/60 py-1 pr-1 pl-3 text-label-2 backdrop-blur" style={{ ['--i' as string]: 0 }}>
          Their history, your
          <span className="inline-flex items-center gap-1 rounded-full bg-surface-2 px-2 py-0.5 font-semibold text-label">
            <RewindIcon className="h-3 w-3 text-accent" /> call
          </span>
        </p>
        <h1 className="rise t-display hero-glow mt-6 max-w-5xl text-[clamp(2.6rem,7vw,5.5rem)]" style={{ ['--i' as string]: 1 }}>
          Make the call they made.
          <br />
          <span className="hero-gradient">Then rewind the tape.</span>
        </h1>

        <ul className="rise t-footnote mt-7 flex flex-wrap justify-center gap-x-5 gap-y-2 text-label-2" style={{ ['--i' as string]: 2 }}>
          {FEATURES.map(([label, icon]) => (
            <li key={label} className="inline-flex items-center gap-1.5">
              <FeatureIcon kind={icon} />
              {label}
            </li>
          ))}
        </ul>

        <div className="rise mt-9 flex flex-wrap justify-center gap-3" style={{ ['--i' as string]: 3 }}>
          <Link href={`/cases/${featured.id}`} className="pressable t-headline inline-flex min-h-12 items-center gap-3 rounded-full btn-primary py-1.5 pr-1.5 pl-6">
            Start a case
            <span aria-hidden="true" className="grid h-9 w-9 place-items-center rounded-full bg-[var(--on-hi)] text-[var(--hi-2)]">→</span>
          </Link>
          <Link href="/cases" className="pressable t-headline inline-flex min-h-12 items-center rounded-full border border-label-3/50 bg-surface/40 px-6 backdrop-blur hover:border-label-2">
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
        <Link href={`/cases/${featured.id}`} className="group card card-hover rise-on-scroll mt-3 grid gap-8 p-6 sm:p-8 md:grid-cols-[1.3fr_1fr]">
          <div>
            <p className="t-eyebrow text-accent">{featured.meta.industry} · {featured.meta.era}</p>
            <p className="t-title-1 mt-2">{featured.meta.title}</p>
            <p className="t-subhead mt-1 font-semibold text-label-2">{featured.meta.company}</p>
            <p className="t-callout mt-4 max-w-xl text-label-2">{featured.meta.hook}</p>
            <span className="t-headline mt-6 inline-block text-accent transition-transform group-hover:translate-x-1">Open the case →</span>
          </div>
          <div className="relative overflow-hidden rounded-2xl bg-surface-2 p-5" aria-hidden="true">
            <div className="pointer-events-none absolute -top-10 -right-10 h-40 w-40 rounded-full bg-[radial-gradient(closest-side,var(--glow-a),transparent)]" />
            <p className="t-caption tabular text-label-2">{formatDate(sample.date, 'short')}</p>
            <p className="t-headline mt-1">{sample.headline}</p>
            {sample.stat && (
              <p className="mt-3 flex items-baseline gap-2">
                <span className="tabular text-[2rem] leading-none font-semibold tracking-[-0.02em]">{sample.stat.value}</span>
                <span className="t-footnote text-label-2">{sample.stat.label}</span>
              </p>
            )}
          </div>
        </Link>
      </section>

      {/* Why different */}
      <section aria-labelledby="why-h" className="mx-auto max-w-[88rem] px-4 py-12 pb-20 sm:px-6">
        <h2 id="why-h" className="t-title-2">Why it is different</h2>
        <dl className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ['Real dates', 'Nothing from the future leaks in.'],
            ['Incentives', 'Who gains, who loses, and why.'],
            ['Process over luck', 'Quality and outcome scored apart.'],
            ['Calibration', 'See if you run overconfident.'],
          ].map(([t, d]) => (
            <div key={t} className="card rise-on-scroll p-5">
              <dt className="t-headline">{t}</dt>
              <dd className="t-subhead mt-1 text-label-2">{d}</dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}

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

/** Where the drifting figures sit: left %, top %, tilt, and whether to draw a box. Edges only, so text stays clear. */
const FLOAT_SPOTS: { x: number; y: number; r: number; box?: boolean; wide?: boolean }[] = [
  { x: 9, y: 26, r: -6 },
  { x: 84, y: 20, r: 8, box: true },
  { x: 10, y: 62, r: 4, box: true },
  { x: 87, y: 56, r: -5 },
  { x: 14, y: 84, r: 7 },
  { x: 79, y: 82, r: -8, box: true },
  { x: 22, y: 44, r: -3, wide: true },
  { x: 72, y: 40, r: 5, wide: true },
];

const SPARKS = [
  [32, 18], [41, 30], [58, 14], [66, 27], [48, 9], [36, 66], [62, 70], [53, 78], [27, 52], [71, 58], [45, 88], [57, 40],
];

function HeroDecor({ figures }: { figures: string[] }) {
  return (
    <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
      {SPARKS.map(([x, y], i) => (
        <span key={i} className="hero-spark absolute h-[3px] w-[3px] rounded-full bg-label/70 shadow-[0_0_8px_var(--hero-glow)]" style={{ left: `${x}%`, top: `${y}%`, ['--d' as string]: i * 0.7 }} />
      ))}
      {figures.map((f, i) => {
        const p = FLOAT_SPOTS[i];
        return (
          <span
            key={i}
            className={`absolute -translate-x-1/2 -translate-y-1/2 ${p.wide ? 'hidden xl:block' : 'hidden md:block'}`}
            style={{ left: `${p.x}%`, top: `${p.y}%` }}
          >
            <span
              className={`hero-float tabular block font-mono text-[clamp(1.25rem,2.2vw,2rem)] font-semibold whitespace-nowrap text-label-3/45 ${p.box ? 'rounded-lg border-2 border-label-3/30 px-2.5 py-1' : ''}`}
              style={{ rotate: `${p.r}deg`, ['--d' as string]: i * 1.7, ['--r2' as string]: `${p.r > 0 ? -2 : 2}deg` }}
            >
              {f}
            </span>
          </span>
        );
      })}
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
