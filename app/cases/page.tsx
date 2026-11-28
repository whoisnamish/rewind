import type { Metadata } from 'next';
import { caseSummaries } from '@/lib/content/cases';
import { CaseLibrary } from '@/components/library/CaseLibrary';

export const metadata: Metadata = {
  title: 'Case library',
  description: 'Real business disruption cases across industries, decades and regions. Each one is built only from what was public at the time.',
};

export default function CasesPage() {
  return (
    <div className="mx-auto max-w-[88rem] px-4 py-12 sm:px-6 sm:py-16">
      <p className="t-eyebrow text-accent">Case library</p>
      <h1 className="t-title-1 mt-1">Pick a moment in history</h1>
      <p className="t-callout mt-3 max-w-2xl text-label-2">
        Every case is a real company at a real decision point. You&apos;ll only see what was public at the time, with a dated source on every card.
      </p>
      <CaseLibrary items={caseSummaries()} />
    </div>
  );
}
