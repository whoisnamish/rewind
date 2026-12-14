'use client';
import { GlassCard } from '@/components/liquid-glass/glass-card';

import { GlassPress } from '@/components/site/Glass';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { clearProgress, exportData, importData, load, resetAll, storageAvailable, subscribe, type StoreData } from '@/lib/storage/store';
import { calibrationSummary, quadrant } from '@/lib/scoring/score';
import { QUADRANT_COPY } from '@/components/charts/QuadrantChart';
import { CalibrationChart, SpoilerChart, TrendChart, type CalibrationBucket } from '@/components/charts/RecordCharts';

const SPOILER_LABEL = { no: 'Unspoiled', roughly: 'Roughly knew', yes: 'Knew the ending' } as const;

export function RecordView({ titles }: { titles: Record<string, string> }) {
  const [state, setState] = useState<{ data: StoreData; canSave: boolean } | null>(null);
  const [confirming, setConfirming] = useState(false);

  // Browser storage only exists after mount; read it once, then follow changes (e.g. reset).
  useEffect(() => {
    const read = () => setState({ data: load(), canSave: storageAvailable() });
    read();
    return subscribe(read);
  }, []);

  if (!state) return <div className="mt-10 h-64 animate-pulse rounded-3xl bg-surface-2" aria-busy="true" />;

  const { data, canSave } = state;
  const results = [...data.results].sort((a, b) => a.completedAt.localeCompare(b.completedAt));
  const inProgress = Object.values(data.progress).filter((p) => !p.finished);

  if (results.length === 0) {
    return (
      <>
      <RecordControls
        inProgress={inProgress.map((p) => ({ id: p.caseId, title: titles[p.caseId] ?? p.caseId }))}
        hasData={results.length > 0 || inProgress.length > 0}
        confirming={confirming}
        setConfirming={setConfirming}
      />
      <div className="mt-10"><GlassCard className="p-8 text-center h-full rounded-[22px]">
        {!canSave && <StorageNote />}
        <p className="t-title-3">No finished cases yet</p>
        <p className="t-callout mx-auto mt-2 max-w-md text-label-2">
          Finish a case and your scores land here: decision quality against outcome over time, how well calibrated your confidence is, and whether knowing the ending helps.
        </p>
        <Link href={inProgress[0] ? `/cases/${inProgress[0].caseId}` : '/cases'} className="pressable t-headline mt-6 inline-flex min-h-12 items-center rounded-full btn-primary px-6">
          {inProgress[0] ? `Resume ${titles[inProgress[0].caseId] ?? 'your case'}` : 'Pick a case'}
        </Link>
        {inProgress.length === 0 && <div className="mt-6 flex justify-center"><BackupControls /></div>}
      </GlassCard></div>
      </>
    );
  }

  const avg = (xs: number[]) => (xs.length ? Math.round(xs.reduce((s, x) => s + x, 0) / xs.length) : 0);
  const avgQuality = avg(results.map((r) => r.decisionQuality));
  const avgOutcome = avg(results.map((r) => r.outcomeMatch));
  const calls = results.flatMap((r) => r.calls);
  const cal = calibrationSummary(calls);
  const overall = quadrant(avgQuality, avgOutcome);

  // Bucket calls by stated confidence: 50-55, 60-65, 70-75, 80-85, 90-95.
  const bucketMap = new Map<number, { sum: number; n: number }>();
  for (const call of calls) {
    const centre = Math.floor(Math.round(call.confidence * 100) / 10) * 10 + 5;
    const b = bucketMap.get(centre) ?? { sum: 0, n: 0 };
    b.sum += call.result;
    b.n += 1;
    bucketMap.set(centre, b);
  }
  const buckets: CalibrationBucket[] = [...bucketMap.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([confidence, b]) => ({ confidence, result: Math.round((b.sum / b.n) * 100), n: b.n }));

  const spoilerGroups = (['no', 'roughly', 'yes'] as const).map((k) => {
    const rs = results.filter((r) => r.spoiler === k);
    return { label: SPOILER_LABEL[k], quality: rs.length ? avg(rs.map((r) => r.decisionQuality)) : null, n: rs.length };
  });

  const fmt = (iso: string) => {
    const d = new Date(iso);
    return `${d.getUTCDate()} ${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getUTCMonth()]} ${d.getUTCFullYear()}`;
  };

  return (
    <>
      {!canSave && <StorageNote />}
      <RecordControls
        inProgress={inProgress.map((p) => ({ id: p.caseId, title: titles[p.caseId] ?? p.caseId }))}
        hasData={results.length > 0 || inProgress.length > 0}
        confirming={confirming}
        setConfirming={setConfirming}
      />

      <dl className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Cases finished" value={String(results.length)} />
        <Stat label="Avg decision quality" value={String(avgQuality)} suffix="/100" />
        <Stat label="Avg outcome match" value={String(avgOutcome)} suffix="/100" />
        <Stat
          label="Calibration"
          value={cal.label === 'well calibrated' ? 'On target' : cal.label === 'overconfident' ? 'Overconfident' : 'Underconfident'}
          note={`${Math.round(cal.meanConfidence * 100)}% sure on average, scored ${Math.round(cal.meanResult * 100)}`}
        />
      </dl>

      <p className="t-callout mt-6 text-label-2">
        Overall you sit in <strong className="text-label">{QUADRANT_COPY[overall].title}</strong>. {QUADRANT_COPY[overall].headline}
      </p>

      <Section title="Decision quality vs outcome, over time" sub="If the two lines move apart, you are learning to separate process from luck.">
        <TrendChart points={results.map((r) => ({ label: titles[r.caseId] ?? r.caseId, date: fmt(r.completedAt), quality: r.decisionQuality, outcome: r.outcomeMatch }))} />
      </Section>

      <Section title="Calibration" sub={`Based on ${calls.length} locked ${calls.length === 1 ? 'call' : 'calls'}. Brier scores per case are on each debrief.`}>
        <CalibrationChart buckets={buckets} />
      </Section>

      <Section title="Spoiled vs unspoiled" sub="Average decision quality, split by what you said you knew before starting.">
        <SpoilerChart groups={spoilerGroups} />
      </Section>

      <Section title="Every attempt">
        <ul className="divide-y divide-separator">
          {[...results].reverse().map((r) => (
            <li key={r.attemptId} className="flex flex-wrap items-baseline gap-x-4 gap-y-1 py-3">
              <Link href={`/cases/${r.caseId}`} className="t-headline text-accent underline-offset-2 hover:underline">{titles[r.caseId] ?? r.caseId}</Link>
              <span className="t-footnote text-label-2">{fmt(r.completedAt)} · {SPOILER_LABEL[r.spoiler]}</span>
              <span className="t-footnote tabular ml-auto">Quality <strong>{r.decisionQuality}</strong> · Outcome <strong>{r.outcomeMatch}</strong> · Brier <strong>{r.brier.toFixed(2)}</strong></span>
            </li>
          ))}
        </ul>
      </Section>

    </>
  );
}

function Stat({ label, value, suffix, note }: { label: string; value: string; suffix?: string; note?: string }) {
  return (
    <div><GlassCard className="p-4 h-full rounded-[22px]">
      <dt className="t-footnote font-semibold text-label-2">{label}</dt>
      <dd className="mt-1">
        <span className="tabular text-[1.75rem] leading-tight font-semibold tracking-[-0.02em]">{value}</span>
        {suffix && <span className="t-footnote text-label-2">{suffix}</span>}
        {note && <span className="t-caption mt-1 block text-label-2">{note}</span>}
      </dd>
    </GlassCard></div>
  );
}

function Section({ title, sub, children }: { title: string; sub?: string; children: React.ReactNode }) {
  return (
    <section className="mt-14">
      <h2 className="t-title-3">{title}</h2>
      {sub && <p className="t-subhead mt-1 text-label-2">{sub}</p>}
      <div className="mt-4"><GlassCard className="p-5 h-full rounded-[22px]">{children}</GlassCard></div>
    </section>
  );
}

function StorageNote() {
  return (
    <p role="status" className="t-subhead mt-8 rounded-2xl bg-accent-soft p-4 text-label">
      Your browser is blocking local storage (private mode does this), so scores only last until you close the tab.
    </p>
  );
}

/** Restart one case in progress, or wipe the whole record. Sits at the top so it is easy to find. */
/** Keep a copy of the record as a file, and bring it back on another browser or after a wipe. */
function BackupControls() {
  const [note, setNote] = useState('');
  const download = () => {
    const url = URL.createObjectURL(new Blob([exportData()], { type: 'application/json' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: `rewind-record-${new Date().toISOString().slice(0, 10)}.json` });
    a.click();
    URL.revokeObjectURL(url);
    setNote('Saved a copy to your downloads.');
  };
  const restore = async (file: File | undefined) => {
    if (!file) return;
    setNote(file.size < 2_000_000 && importData(await file.text()) ? 'Record restored.' : "That file isn't a Rewind record.");
  };
  return (
    <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-4 gap-y-2">
      <span className="t-subhead text-label-2">Your record lives only in this browser.</span>
      <button type="button" onClick={download} className="t-subhead min-h-6 font-semibold text-accent underline-offset-2 hover:underline">Download a copy</button>
      <label className="t-subhead min-h-6 cursor-pointer font-semibold text-accent underline-offset-2 hover:underline focus-within:underline">
        Restore from file
        <input type="file" accept="application/json,.json" className="sr-only" onChange={(e) => { void restore(e.target.files?.[0]); e.target.value = ''; }} />
      </label>
      <span className="t-footnote text-label-2" role="status" aria-live="polite">{note}</span>
    </div>
  );
}

function RecordControls({
  inProgress,
  hasData,
  confirming,
  setConfirming,
}: {
  inProgress: { id: string; title: string }[];
  hasData: boolean;
  confirming: boolean;
  setConfirming: (v: boolean) => void;
}) {
  if (!hasData) return null;
  return (
    <section aria-label="Reset" className="mt-8 flex flex-col gap-4 rounded-2xl border border-separator p-4 sm:p-5 lg:flex-row lg:items-center">
      {inProgress.length > 0 && (
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
          <span className="t-subhead font-semibold">In progress:</span>
          {inProgress.map((c) => (
            <span key={c.id} className="t-subhead inline-flex max-w-full items-center gap-1 rounded-full bg-surface-2 py-1 pr-1 pl-3">
              <Link href={`/cases/${c.id}`} className="truncate text-accent underline-offset-2 hover:underline">{c.title}</Link>
              <GlassPress tone="neutral" size="sm" onPress={() => clearProgress(c.id)}>Restart</GlassPress>
            </span>
          ))}
        </div>
      )}
      {inProgress.length === 0 && <BackupControls />}
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center lg:ml-auto lg:justify-end">
        {confirming ? (
          <>
            <p className="t-subhead w-full sm:w-auto lg:max-w-xs">Delete every score and case in progress? This can&apos;t be undone.</p>
            <GlassPress tone="danger" onPress={() => { resetAll(); setConfirming(false); }}>Yes, reset everything</GlassPress>
            <GlassPress tone="neutral" onPress={() => setConfirming(false)}>Cancel</GlassPress>
          </>
        ) : (
          <GlassPress tone="neutral" onPress={() => setConfirming(true)}>Reset all cases</GlassPress>
        )}
      </div>
    </section>
  );
}
