import Link from 'next/link';
import { cases } from '@/lib/content/cases';
import { formatDate } from '@/lib/player/visibility';

export default function Home() {
  const featured = cases[0];
  const firstCp = featured.checkpoints[0];
  const sample = firstCp.evidence.find((e) => e.stat) ?? firstCp.evidence[0];
  return (
    <>
      <section className="mx-auto grid max-w-[88rem] items-center gap-12 px-4 pt-16 pb-12 sm:px-6 sm:pt-24 lg:grid-cols-[1.25fr_1fr]">
        <div>
          <h1 className="rise t-display max-w-4xl" style={{ ['--i' as string]: 0 }}>
            Make the call they made. <span className="text-gradient">Then rewind the tape.</span>
          </h1>
          <p className="rise t-title-3 mt-6 max-w-xl font-normal text-label-2" style={{ ['--i' as string]: 1 }}>
            Real business decisions, replayed with only what was known at the time.
          </p>
          <div className="rise mt-10 flex flex-wrap gap-3" style={{ ['--i' as string]: 2 }}>
            <Link href={`/cases/${featured.id}`} className="pressable t-headline inline-flex min-h-12 items-center rounded-full btn-primary px-6">
              Start a case <span aria-hidden="true" className="ml-1.5">→</span>
            </Link>
            <Link href="/cases" className="pressable t-headline inline-flex min-h-12 items-center rounded-full border border-separator bg-surface/70 px-6 backdrop-blur">
              Browse the library
            </Link>
          </div>
        </div>

        {/* Featured case, shown beside the headline on wide screens. */}
        <Link href={`/cases/${featured.id}`} className="rise group card card-hover block p-6 sm:p-7" style={{ ['--i' as string]: 3 }} aria-label={`Featured case: ${featured.meta.title}, ${featured.meta.company}`}>
          <p className="t-eyebrow flex items-center gap-2 text-hi-text">
            <span className="pulse-dot h-1.5 w-1.5 rounded-full bg-hi" aria-hidden="true" />
            Featured case
          </p>
          <p className="t-title-2 mt-2">{featured.meta.title}</p>
          <p className="t-subhead font-semibold text-label-2">{featured.meta.company} · {featured.meta.era}</p>
          <div className="relative mt-5 overflow-hidden rounded-2xl bg-surface-2 p-5" aria-hidden="true">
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
          <span className="t-headline mt-5 inline-block text-accent transition-transform group-hover:translate-x-1">Open the case →</span>
        </Link>
      </section>

      {/* How it works */}
      <section aria-labelledby="how-h" className="mx-auto max-w-[88rem] px-4 py-12 sm:px-6">
        <h2 id="how-h" className="t-title-2">How it works</h2>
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
