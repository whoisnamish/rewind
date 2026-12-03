'use client';

import { useEffect, useRef } from 'react';
import type { Checkpoint, Source } from '@/lib/schema/case';
import { formatDate, type StakeholderView, type VisibleEvidence } from '@/lib/player/visibility';

/**
 * The case told as one story. Each checkpoint you've reached is a chapter, written by hand so a
 * newcomer can follow it from the first line. Each paragraph carries small reference numbers;
 * the numbered sources sit beside the story on wide screens and after it on phones.
 * A checkpoint without a written chapter falls back to its facts, one sentence each.
 */

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const TIME_START = /^(Since|By|After|Before|In|On|During|Over|Between|From|Earlier|Later|Until|Within|Months|Weeks|Years|Four|Three|Two)\b/;

function fallback(e: VisibleEvidence): string {
  const body = e.body.trim();
  if (TIME_START.test(body)) return body;
  const m = Number(e.date.slice(5, 7));
  return `In ${MONTHS[m - 1]} ${e.date.slice(0, 4)}, ${body}`;
}

function Refs({ nums }: { nums: number[] }) {
  return (
    <sup className="story-ref">
      {nums.map((n, i) => (
        <a key={n} href={`#ref-${n}`}>
          {i > 0 ? ',' : ''}
          {n}
        </a>
      ))}
    </sup>
  );
}

export function StoryView({
  checkpoints,
  evidence,
  people,
  sources,
  current,
  jump = 0,
}: {
  checkpoints: Checkpoint[];
  evidence: VisibleEvidence[];
  people: StakeholderView[];
  sources: Map<string, Source>;
  current: number;
  /** Changes each time a date is picked, so picking the same date again still jumps. */
  jump?: number;
}) {
  // Number each source the first time the story uses it.
  const refs: string[] = [];
  const refNo = (id: string) => {
    if (!refs.includes(id)) refs.push(id);
    return refs.indexOf(id) + 1;
  };

  const chapters = checkpoints.slice(0, current + 1).map((cp, i) => ({
    cp,
    i,
    paras: cp.story?.length
      ? cp.story.map((p) => ({ text: p.text, nums: p.sources.map(refNo) }))
      : evidence
          .filter((e) => e.checkpointIndex === i)
          .sort((a, b) => a.date.localeCompare(b.date))
          .map((e) => ({ text: fallback(e), nums: e.sources.map(refNo) })),
  }));
  // Picking a date on the timeline brings that chapter to the top of the screen.
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const el = document.getElementById(`ch-${checkpoints[current]?.id}`)?.closest('section');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (el && current > 0) el.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' });
    else window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  }, [current, checkpoints, jump]);

  const cast = people.map((p) => ({ p, nums: p.sources.map(refNo) }));

  return (
    <div className="story grid gap-x-12 gap-y-14 xl:grid-cols-[minmax(0,1fr)_minmax(18rem,24rem)] 2xl:gap-x-20">
      <article className="min-w-0">
        {chapters.map(({ cp, i, paras }) => (
          <section key={cp.id} aria-labelledby={`ch-${cp.id}`} className="mt-14 scroll-mt-36 first:mt-0">
            <h3 id={`ch-${cp.id}`} className={chapters.length === 1 ? 'sr-only' : 'story-chapter'}>
              <span className="story-date">
                {formatDate(cp.date, 'month')}
                {i === current && current > 0 ? ' · New' : ''}
              </span>
              {cp.title}
            </h3>
            {paras.map((p, j) => (
              <p key={j} className={`story-text ${j === 0 && chapters.length === 1 ? '' : 'mt-5'}`}>
                {p.text}
                <Refs nums={p.nums} />
              </p>
            ))}
          </section>
        ))}
      </article>

      <aside className="story-side min-w-0">
        {cast.length > 0 && (
          <section aria-labelledby="h-cast">
            <h3 id="h-cast" className="story-date">
              Who&apos;s involved
            </h3>
            <ul className="mt-4 space-y-4">
              {cast.map(({ p, nums }) => (
                <li key={p.id} className="story-person">
                  <p className="font-semibold">
                    {p.name} <span className="font-normal">· {p.role}</span>
                  </p>
                  <p className="mt-1">
                    {p.wants}
                    {p.latestChange ? ` Lately: ${p.latestChange.change.charAt(0).toLowerCase() + p.latestChange.change.slice(1)}` : ''}
                    <Refs nums={nums} />
                  </p>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section aria-labelledby="refs-h" className="mt-10 border-t border-separator pt-6">
          <h3 id="refs-h" className="story-date">
            References
          </h3>
          <ol className="story-person mt-3 space-y-2">
            {refs.map((id, i) => {
              const s = sources.get(id);
              if (!s) return null;
              return (
                <li key={id} id={`ref-${i + 1}`} className="flex gap-2 scroll-mt-40">
                  <span className="tabular w-6 shrink-0 text-right">{i + 1}.</span>
                  <span className="min-w-0 break-words">
                    {s.publisher},{' '}
                    {s.url ? (
                      <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-accent underline-offset-2 hover:underline">
                        {s.title} ↗<span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    ) : (
                      s.title
                    )}
                    , {s.date}
                  </span>
                </li>
              );
            })}
          </ol>
        </section>
      </aside>
    </div>
  );
}
