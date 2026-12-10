import { GlassCard } from '@/components/liquid-glass/glass-card';
import { GlassLink } from '@/components/site/Glass';
import type { Metadata } from 'next';
import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { cases, getCase } from '@/lib/content/cases';
import { decodeShare } from '@/lib/scoring/share';
import { quadrant } from '@/lib/scoring/score';
import { QUADRANT_COPY, QuadrantChart } from '@/components/charts/QuadrantChart';

/**
 * A shared result. The URL carries only three numbers, so this page needs no storage
 * and no backend: it decodes the code and renders. Any code is accepted at request time;
 * one placeholder per case is prerendered so the route has a static shell.
 */
export function generateStaticParams() {
  return cases.map((c) => ({ caseId: c.id, code: 'q0-o0-b0' }));
}

export async function generateMetadata({ params }: PageProps<'/share/[caseId]/[code]'>): Promise<Metadata> {
  const { caseId, code } = await params;
  const c = getCase(caseId);
  const r = decodeShare(code);
  if (!c || !r) return { title: 'Shared result', robots: { index: false } };
  const title = `${r.quality}/100 on ${c.meta.title}`;
  const description = `Decision quality ${r.quality}, outcome match ${r.outcome}. ${c.meta.hook}`;
  return { title, description, robots: { index: false }, openGraph: { title: `${title} · Rewind`, description } };
}

export default function SharePage({ params }: PageProps<'/share/[caseId]/[code]'>) {
  return (
    <Suspense fallback={<div className="mx-auto h-[60vh] max-w-3xl" aria-busy="true" />}>
      <Shared params={params} />
    </Suspense>
  );
}

async function Shared({ params }: { params: Promise<{ caseId: string; code: string }> }) {
  const { caseId, code } = await params;
  const c = getCase(caseId);
  const r = decodeShare(code);
  if (!c || !r) notFound();
  const q = QUADRANT_COPY[quadrant(r.quality, r.outcome)];
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <p className="t-eyebrow text-accent">A shared result · {c.meta.company}</p>
      <h1 className="t-title-1 mt-1">{c.meta.title}</h1>
      <p className="t-callout mt-3 text-label-2">{c.meta.hook}</p>

      <dl className="mt-8 grid gap-3 sm:grid-cols-3">
        <Tile label="Decision quality" value={r.quality} suffix="/100" />
        <Tile label="Outcome match" value={r.outcome} suffix="/100" />
        <Tile label="Brier score" value={r.brier.toFixed(2)} note="0 is perfect" />
      </dl>

      <div className="mt-10 grid items-center gap-8 md:grid-cols-[1fr_16rem]">
        <div>
          <h2 className="t-title-3">{q.title}</h2>
          <p className="t-callout mt-2 text-label-2">{q.headline} Rewind scores reasoning and luck separately, so a good process can still meet a bad outcome.</p>
        </div>
        <QuadrantChart quality={r.quality} outcome={r.outcome} />
      </div>

      <div className="mt-12"><GlassCard className="p-6 sm:p-8 h-full rounded-[22px]">
        <p className="t-title-3">Think you&apos;d read it better?</p>
        <p className="t-callout mt-2 text-label-2">You&apos;ll see only what was public at the time. About {c.meta.estimatedMinutes} minutes.</p>
        <div className="mt-5">
          <GlassLink size="lg" href={`/cases/${c.id}`}>Play this case</GlassLink>
        </div>
      </GlassCard></div>
    </div>
  );
}

function Tile({ label, value, suffix, note }: { label: string; value: number | string; suffix?: string; note?: string }) {
  return (
    <div><GlassCard className="p-5 h-full rounded-[22px]">
      <dt className="t-footnote font-semibold text-label-2">{label}</dt>
      <dd className="mt-1">
        <span className="tabular text-[2.25rem] leading-none font-semibold tracking-[-0.02em]">{value}</span>
        {suffix && <span className="t-footnote text-label-2">{suffix}</span>}
        {note && <span className="t-caption mt-1 block text-label-2">{note}</span>}
      </dd>
    </GlassCard></div>
  );
}
