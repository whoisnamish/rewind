import Link from 'next/link';
import { cases } from '@/lib/content/cases';
import { formatDate } from '@/lib/player/visibility';

export default function Home() {
  const featured = cases[0];
  const firstCp = featured.checkpoints[0];
  const sample = firstCp.evidence.find((e) => e.stat) ?? firstCp.evidence[0];
  return (
    <>
      <section className="mx-auto max-w-6xl px-4 pt-16 pb-12 sm:px-6 sm:pt-24">
        <p className="rise t-eyebrow inline-flex items-center gap-2 rounded-full border border-separator bg-surface/70 px-3 py-1 text-accent backdrop-blur" style={{ ['--i' as string]: 0 }}>
          <span className="pulse-dot h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
          Strategy cases from real history
        </p>
        <h1 className="rise t-display mt-4 max-w-4xl" style={{ ['--i' as string]: 1 }}>
          Make the call they made. <span className="text-gradient">Then rewind the tape.</span>
        </h1>
        <p className="rise t-title-3 mt-6 max-w-2xl font-normal text-label-2" style={{ ['--i' as string]: 2 }}>
          Step through real business disruptions seeing only what was known at the time. Make the call, map who wins and loses, then find out what actually happened, and why.
        </p>
        <div className="rise mt-10 flex flex-wrap gap-3" style={{ ['--i' as string]: 3 }}>
          <Link href={`/cases/${featured.id}`} className="pressable t-headline inline-flex min-h-12 items-center rounded-full btn-primary px-6">
            Start a case <span aria-hidden="true" className="ml-1.5">→</span>
          </Link>
          <Link href="/cases" className="pressable t-headline inline-flex min-h-12 items-center rounded-full border border-separator bg-surface/70 px-6 backdrop-blur">
            Browse the library
          </Link>
        </div>
      </section>

      {/* How it works */}
      <section aria-labelledby="how-h" className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <h2 id="how-h" className="t-title-2">How a case plays</h2>
        <ol className="mt-6 grid gap-4 md:grid-cols-3">
          {[
            { n: '1', t: 'Investigate', d: 'Move through dated checkpoints. New evidence appears with its source. Some of it is noise.', visual: 'timeline' },
            { n: '2', t: 'Decide', d: 'Pick your move, map who wins and who loses, choose your evidence, set your confidence and write your "so what". Then lock it.', visual: 'decide' },
            { n: '3', t: 'Rewind', d: 'See what the company really did, what happened next, and score your reasoning separately from the outcome.', visual: 'rewind' },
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
      <section aria-labelledby="why-h" className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-[1fr_1.2fr]">
          <div>
            <h2 id="why-h" className="t-title-2">Why this is different from case prep</h2>
            <p className="t-callout mt-3 text-label-2">
              Most practice cases are invented, tidy, and treat the client as one rational actor. Real decisions are messy, made with partial information by people with competing incentives.
            </p>
          </div>
          <dl className="grid gap-5 sm:grid-cols-2">
            {[
              ['Real companies, real dates', 'Every fact is from a public source dated before the decision. Nothing from the future leaks in, and a test checks it.'],
              ['Incentives, not just logic', 'You map who gains and who loses before every call: CEOs and their pay, boards, lenders, activists, unions, the disruptor.'],
              ['Process over luck', 'Decision quality and outcome are scored separately, so you learn from your reasoning rather than from hindsight.'],
              ['Honest about confidence', 'You set a confidence level each time. Over many cases you see if you run overconfident.'],
            ].map(([t, d]) => (
              <div key={t}>
                <dt className="t-headline">{t}</dt>
                <dd className="t-subhead mt-1 text-label-2">{d}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Featured */}
      <section aria-labelledby="featured-h" className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <h2 id="featured-h" className="t-eyebrow text-label-2">Featured case</h2>
        <Link href={`/cases/${featured.id}`} className="group card card-hover rise-on-scroll mt-3 grid gap-8 p-6 sm:p-8 md:grid-cols-[1.3fr_1fr]">
          <div>
            <p className="t-eyebrow text-accent">{featured.meta.industry} · {featured.meta.era}</p>
            <p className="t-title-1 mt-2">{featured.meta.title}</p>
            <p className="t-subhead mt-1 font-semibold text-label-2">{featured.meta.company}</p>
            <p className="t-callout mt-4 text-label-2">{featured.meta.hook}</p>
            <span className="t-headline mt-6 inline-block text-accent transition-transform group-hover:translate-x-1">Open the case file →</span>
          </div>
          <div className="relative overflow-hidden rounded-2xl bg-surface-2 p-5" aria-hidden="true">
            <div className="pointer-events-none absolute -top-10 -right-10 h-40 w-40 rounded-full bg-[radial-gradient(closest-side,var(--glow-b),transparent)]" />
            <p className="t-caption tabular text-label-2">{formatDate(sample.date, 'short')} · evidence card</p>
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
