import type { Metadata } from 'next';
import { caseSummaries } from '@/lib/content/cases';
import { RecordView } from '@/components/record/RecordView';
import { RecordGuide } from '@/components/site/PageGuides';

export const metadata: Metadata = {
  title: 'My record',
  description: 'Your decision quality, outcomes and calibration across every Rewind case you have finished. Stored only in this browser.',
};

export default function RecordPage() {
  const titles = Object.fromEntries(caseSummaries().map((c) => [c.id, c.meta.title]));
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
      <p className="t-eyebrow text-accent">My record</p>
      <h1 id="record-h" className="t-title-1 mt-1">How your judgment is trending</h1>
      <RecordGuide />
      <p className="t-callout mt-3 max-w-2xl text-label-2">
        Everything here lives only in this browser. There are no accounts and nothing is sent anywhere.
      </p>
      <RecordView titles={titles} />
    </div>
  );
}
