'use client';

import Link from 'next/link';
import { CaseVisual } from '@/components/visual/CaseVisual';
import { useEffect, useMemo, useState } from 'react';
import type { CaseSummary } from '@/lib/content/cases';
import { load, type StoreData } from '@/lib/storage/store';
import { buddyHint } from '@/lib/buddy';
import { LibraryGuide } from '@/components/site/PageGuides';

type Status = { label: string; best?: number };

export function CaseLibrary({ items }: { items: CaseSummary[] }) {
  const [industry, setIndustry] = useState('All');
  const [difficulty, setDifficulty] = useState('All');
  const [store, setStore] = useState<StoreData | null>(null);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- read browser storage after mount
  useEffect(() => setStore(load()), []);

  const industries = useMemo(() => ['All', ...new Set(items.map((i) => i.meta.industry))], [items]);
  const difficulties = ['All', 'introductory', 'intermediate', 'advanced'].filter((d) => d === 'All' || items.some((i) => i.meta.difficulty === d));
  const shown = items.filter((i) => (industry === 'All' || i.meta.industry === industry) && (difficulty === 'All' || i.meta.difficulty === difficulty));

  const status = (id: string): Status | null => {
    if (!store) return null;
    const results = store.results.filter((r) => r.caseId === id);
    const best = results.length ? Math.max(...results.map((r) => r.decisionQuality)) : undefined;
    if (results.length) return { label: 'Completed', best };
    if (store.progress[id] && !store.progress[id].finished) return { label: 'In progress' };
    return { label: 'Not started' };
  };

  return (
    <>
      <LibraryGuide firstId={shown[0]?.id} titles={Object.fromEntries(items.map((i) => [i.id, i.meta.title]))} />
      <div className="mt-8 flex flex-wrap items-end gap-4">
        <Filter label="Industry" value={industry} options={industries} onChange={setIndustry} />
        <Filter label="Difficulty" value={difficulty} options={difficulties} onChange={setDifficulty} />
        <p className="t-footnote ml-auto text-label-2" aria-live="polite">
          {shown.length} of {items.length} cases
        </p>
      </div>
      <ul className="mt-6 grid gap-5 xl:grid-cols-2">
        {shown.map((c, i) => {
          const s = status(c.id);
          return (
            <li key={c.id} className="rise" style={{ ['--i' as string]: i }}>
              <Link href={`/cases/${c.id}`} data-guide={buddyHint(c.id)} data-case-id={c.id} className="card card-hover group grid h-full gap-6 p-6 lg:grid-cols-[1fr_minmax(0,0.9fr)]">
                <div className="flex flex-col">
                <div className="flex items-center justify-between gap-3">
                  <p className="t-eyebrow text-accent">{c.category === 'advisors-dilemma' ? "Bonus · Advisor's Dilemma" : c.meta.industry}</p>
                  {s && (
                    <span className={`t-caption rounded-full px-2.5 py-1 font-semibold ${s.label === 'Completed' ? 'bg-benefits-soft text-benefits' : s.label === 'In progress' ? 'bg-accent-soft text-accent' : 'bg-surface-2 text-label-2'}`}>
                      {s.label}
                      {s.best !== undefined && ` · best ${s.best}`}
                    </span>
                  )}
                </div>
                <h2 className="t-title-2 mt-3">{c.meta.title}</h2>
                <p className="t-subhead mt-1 font-semibold text-label-2">{c.meta.company}</p>
                <p className="t-callout mt-3 flex-1 text-label-2">{c.meta.hook}</p>
                <dl className="t-footnote mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-2 border-t border-separator pt-4 text-label-2">
                  <div><dt className="sr-only">Era</dt><dd>{c.meta.era}</dd></div>
                  <div><dt className="sr-only">Region</dt><dd>{c.meta.region}</dd></div>
                  <div><dt className="sr-only">Difficulty</dt><dd className="capitalize">{c.meta.difficulty}</dd></div>
                  <div><dt className="sr-only">Time</dt><dd>~{c.meta.estimatedMinutes} min</dd></div>
                </dl>
                </div>
                <CaseVisual t={c.teaser} size="md" />
              </Link>
            </li>
          );
        })}
      </ul>
      {shown.length === 0 && (
        <p className="t-callout mt-10 text-center text-label-2">
          No cases match those filters.{' '}
          <button type="button" className="text-accent underline-offset-2 hover:underline" onClick={() => { setIndustry('All'); setDifficulty('All'); }}>
            Clear filters
          </button>
        </p>
      )}
    </>
  );
}

function Filter({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (v: string) => void }) {
  const id = `filter-${label.toLowerCase()}`;
  return (
    <div>
      <label htmlFor={id} className="t-footnote block font-semibold text-label-2">{label}</label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className="t-subhead mt-1 min-h-10 rounded-xl border border-separator bg-surface px-3 capitalize">
        {options.map((o) => (
          <option key={o} value={o}>{o.charAt(0).toUpperCase() + o.slice(1)}</option>
        ))}
      </select>
    </div>
  );
}
