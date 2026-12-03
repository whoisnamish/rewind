import type { Metadata } from 'next';
import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { cases, getCase } from '@/lib/content/cases';
import { CasePlayer } from '@/components/player/CasePlayer';
import { buddyHint } from '@/lib/buddy';

export const ensureStatic = 'navigation';

export function generateStaticParams() {
  return cases.map((c) => ({ id: c.id }));
}

export async function generateMetadata({ params }: PageProps<'/cases/[id]'>): Promise<Metadata> {
  const { id } = await params;
  const c = getCase(id);
  if (!c) return {};
  return {
    title: `${c.meta.title} (${c.meta.company}, ${c.meta.era})`,
    description: c.meta.hook,
    openGraph: { title: `${c.meta.title} · Rewind`, description: c.meta.hook },
  };
}

export default function CasePage({ params }: PageProps<'/cases/[id]'>) {
  return (
    <Suspense fallback={<div className="mx-auto h-[60vh] max-w-2xl" aria-busy="true" />}>
      <CaseLoader params={params} />
    </Suspense>
  );
}

async function CaseLoader({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const c = getCase(id);
  if (!c) notFound();
  const i = cases.indexOf(c);
  const next = cases[(i + 1) % cases.length];
  const hint = buddyHint(c.id);
  return (
    <>
      {/* The cursor buddy reads this and says it once when the page opens (components/site/Buddy.tsx). */}
      {hint && <span hidden data-buddy-intro={hint} />}
      <CasePlayer c={c} nextCase={next.id !== c.id ? { id: next.id, title: next.meta.title } : undefined} />
    </>
  );
}
