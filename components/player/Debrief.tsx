'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import type { Case } from '@/lib/schema/case';
import type { CaseProgress } from '@/lib/storage/store';
import { upsertResult } from '@/lib/storage/store';
import { scoreCase } from '@/lib/scoring/score';
import type { SoWhatCheck } from '@/lib/scoring/types';
import { encodeShare } from '@/lib/scoring/share';
import { SO_WHAT, THRESHOLDS, WEIGHTS } from '@/lib/scoring/weights';
import { evidenceUpTo } from '@/lib/player/visibility';
import { QuadrantChart, QUADRANT_COPY } from '@/components/charts/QuadrantChart';
import { EvidenceCard } from './EvidenceCard';
import { VideoCard } from './VideoCard';

const EMPTY_CHECK: SoWhatCheck = { answersObjective: false, specific: false, actionable: false };

export function Debrief({
  c,
  progress,
  onProgress,
  onReplay,
  nextCase,
}: {
  c: Case;
  progress: CaseProgress;
  onProgress: (p: CaseProgress) => void;
  onReplay: () => void;
  nextCase?: { id: string; title: string };
}) {
  const score = useMemo(
    () => scoreCase(c, progress.answers, c.decisions.map((d) => progress.soWhatChecks[d.id] ?? EMPTY_CHECK)),
    [c, progress.answers, progress.soWhatChecks],
  );
  const [copied, setCopied] = useState(false);
  const sources = useMemo(() => new Map(c.sources.map((s) => [s.id, s])), [c]);
  const allEvidence = useMemo(() => evidenceUpTo(c, c.checkpoints.length - 1), [c]);

  // Record the result (and update it as so-what boxes are ticked).
  useEffect(() => {
    upsertResult({
      attemptId: progress.startedAt,
      caseId: c.id,
      spoiler: progress.spoiler,
      completedAt: new Date().toISOString(),
      decisionQuality: score.decisionQuality,
      outcomeMatch: score.outcomeMatch,
      brier: score.brier,
      calls: progress.answers.map((a, i) => ({ confidence: a.confidence, result: score.decisions[i].outcome / 100 })),
    });
  }, [c.id, progress.startedAt, progress.spoiler, progress.answers, score]);

  const shareUrl = typeof window !== 'undefined' ? `${window.location.origin}/share/${c.id}/${encodeShare({ quality: score.decisionQuality, outcome: score.outcomeMatch, brier: score.brier })}` : '';
  const share = async () => {
    const text = `I replayed "${c.meta.title}" on Rewind: decision quality ${score.decisionQuality}/100, outcome match ${score.outcomeMatch}/100.`;
    try {
      if (navigator.share) {
        await navigator.share({ title: 'My Rewind result', text, url: shareUrl });
        return;
      }
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      /* user cancelled the share sheet */
    }
  };

  const setCheck = (decisionId: string, key: keyof SoWhatCheck, value: boolean) => {
    const cur = progress.soWhatChecks[decisionId] ?? EMPTY_CHECK;
    onProgress({ ...progress, soWhatChecks: { ...progress.soWhatChecks, [decisionId]: { ...cur, [key]: value } } });
  };

  const cal = score.calibration;
  const q = QUADRANT_COPY[score.quadrant];

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <p className="t-eyebrow text-accent">Debrief · {c.meta.title}</p>
      <h1 className="t-title-1 mt-1">{q.headline}</h1>
      <p className="t-callout mt-2 max-w-2xl text-label-2">{q.body}</p>

      {/* Three separate scores */}
      <section aria-labelledby="scores-h" className="mt-10">
        <h2 id="scores-h" className="sr-only">Your scores</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <ScoreTile
            label="Decision quality"
            value={score.decisionQuality}
            note={`Was your reasoning sound given only what was known then?${score.soWhatBonus ? ` Includes +${score.soWhatBonus} so-what bonus.` : ''}`}
            accent
          />
          <ScoreTile label="Outcome match" value={score.outcomeMatch} note="Did your calls turn out right in hindsight? Partly luck." />
          <div className="card p-5">
            <p className="t-footnote font-semibold text-label-2">Calibration</p>
            <p className="tabular mt-1 text-[2.5rem] leading-none font-semibold tracking-[-0.03em]">{score.brier.toFixed(2)}</p>
            <p className="t-footnote mt-1 text-label-2">Brier score · 0 is perfect, 0.25 is a coin flip</p>
            <p className="t-subhead mt-3">
              You averaged <strong>{Math.round(cal.meanConfidence * 100)}%</strong> confidence; your calls scored <strong>{Math.round(cal.meanResult * 100)}%</strong> in hindsight.{' '}
              {cal.label === 'well calibrated' ? 'That’s well calibrated.' : `That’s ${cal.label} by ${Math.abs(Math.round(cal.gap * 100))} points.`}
            </p>
          </div>
        </div>
      </section>

      {/* Outcome bias */}
      <section aria-labelledby="bias-h" className="mt-14 grid items-start gap-8 md:grid-cols-[1fr_320px]">
        <div>
          <h2 id="bias-h" className="t-title-2">Good decisions, bad outcomes</h2>
          <div className="t-callout mt-3 space-y-3 text-label-2">
            <p>
              A good decision can end badly, and a bad decision can get lucky. Judging a choice only by how it turned out is called <strong className="text-label">outcome bias</strong>, and it&apos;s how people learn the wrong lessons from history.
            </p>
            <p>
              That&apos;s why Rewind keeps two scores apart. <strong className="text-label">Decision quality</strong> grades your process using only what was public at the time. <strong className="text-label">Outcome match</strong> grades what happened next. Consulting judgment is about the first one: interviewers grade your structure and reasoning, not whether you can predict the future.
            </p>
          </div>
        </div>
        <QuadrantChart quality={score.decisionQuality} outcome={score.outcomeMatch} />
      </section>

      {/* Per decision */}
      <section aria-labelledby="decisions-h" className="mt-14">
        <h2 id="decisions-h" className="t-title-2">Decision by decision</h2>
        <p className="t-subhead mt-1 text-label-2">
          Decision quality = {Math.round(WEIGHTS.evidence * 100)}% evidence + {Math.round(WEIGHTS.incentives * 100)}% incentives + {Math.round(WEIGHTS.coherence * 100)}% coherence.{' '}
          <Link href="/methodology" className="text-accent underline-offset-2 hover:underline">How scoring works</Link>
        </p>
        <div className="mt-6 space-y-6">
          {c.decisions.map((d, i) => {
            const a = progress.answers.find((x) => x.decisionId === d.id);
            const s = score.decisions.find((x) => x.decisionId === d.id);
            if (!a || !s) return null;
            const mine = d.options.find((o) => o.id === a.optionId)!;
            const actual = d.options.find((o) => o.actual)!;
            const missedKey = d.keyEvidence.filter((k) => !a.evidenceIds.includes(k));
            const check = progress.soWhatChecks[d.id] ?? EMPTY_CHECK;
            return (
              <article key={d.id} className="card overflow-hidden" aria-labelledby={`dq-${d.id}`}>
                <header className="border-b border-separator p-5">
                  <p className="t-eyebrow text-label-2">Decision {i + 1}</p>
                  <h3 id={`dq-${d.id}`} className="t-title-3 mt-1">{d.question}</h3>
                  <p className="t-subhead mt-2">
                    You: <strong>{mine.label}</strong> ({Math.round(a.confidence * 100)}% sure) · Real: <strong>{actual.label}</strong> · Hindsight score for your option: <strong className="tabular">{mine.outcomeScore}</strong>
                  </p>
                </header>
                <div className="grid gap-6 p-5 md:grid-cols-2">
                  <div className="space-y-3">
                    <Bar label="Evidence" value={s.evidence} detail={`${s.keyHits} key card${s.keyHits === 1 ? '' : 's'} picked${s.redHerringsPicked ? `, ${s.redHerringsPicked} red herring${s.redHerringsPicked > 1 ? 's' : ''}` : ''}`} />
                    <Bar label="Incentives" value={s.incentives} detail="Stakeholder tags matching the answer key" />
                    <Bar label="Coherence" value={s.coherence} detail="Does your choice follow from your evidence?" />
                    {missedKey.length > 0 && (
                      <p className="t-footnote text-label-2">
                        <strong className="text-label">Key evidence you didn&apos;t pick: </strong>
                        {missedKey.map((k) => allEvidence.find((e) => e.id === k)?.headline).join(' · ')}
                      </p>
                    )}
                  </div>
                  <div>
                    <p className="t-footnote font-semibold text-label-2">Your &ldquo;so what&rdquo;</p>
                    <p className="t-callout mt-1">&ldquo;{a.soWhat}&rdquo;</p>
                    <p className="t-footnote mt-4 font-semibold text-label-2">A model answer</p>
                    <p className="t-callout mt-1 text-label-2">&ldquo;{d.modelSoWhat}&rdquo;</p>
                    <fieldset className="mt-4">
                      <legend className="t-footnote font-semibold">Check your own line (worth up to +{SO_WHAT.maxBonus} bonus):</legend>
                      {([
                        ['answersObjective', 'It answers the objective'],
                        ['specific', 'It is specific (numbers, names, timing)'],
                        ['actionable', 'Someone could act on it tomorrow'],
                      ] as const).map(([k, l]) => (
                        <label key={k} className="t-subhead mt-1.5 flex min-h-8 cursor-pointer items-center gap-2.5">
                          <input type="checkbox" className="h-4.5 w-4.5 accent-[var(--accent)]" checked={check[k]} onChange={(e) => setCheck(d.id, k, e.target.checked)} />
                          {l}
                        </label>
                      ))}
                    </fieldset>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="signals-h" className="mt-14">
        <h2 id="signals-h" className="t-title-2">Missed signals</h2>
        <p className="t-subhead mt-1 text-label-2">What a sharp strategist could have spotted at the time.</p>
        <ul className="mt-5 space-y-3">
          {c.rewind.missedSignals.map((m, i) => (
            <li key={i} className="card t-callout p-4">{m.text}</li>
          ))}
        </ul>
      </section>

      {c.videos?.some((v) => v.placement === 'end') && (
        <section aria-labelledby="watch-h" className="mt-14">
          <h2 id="watch-h" className="t-title-2">Watch</h2>
          <p className="t-subhead mt-1 text-label-2">Real footage and reporting, now that you know how it ended.</p>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {c.videos.filter((v) => v.placement === 'end').map((v) => (
              <VideoCard key={v.youtubeId} v={v} />
            ))}
          </div>
        </section>
      )}

      <section aria-labelledby="lesson-h" className="mt-14 rounded-3xl bg-accent-soft p-6 sm:p-8">
        <h2 id="lesson-h" className="t-eyebrow text-accent">The lesson</h2>
        <p className="t-title-3 mt-2">{c.rewind.lesson}</p>
      </section>

      <div className="mt-10 flex flex-wrap gap-3">
        <button type="button" onClick={share} className="pressable t-subhead min-h-11 rounded-full btn-primary px-5 font-semibold">
          {copied ? 'Link copied' : 'Share result'}
        </button>
        <a
          className="pressable t-subhead inline-flex min-h-11 items-center rounded-full bg-surface-2 px-5 font-semibold"
          href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          Share on LinkedIn<span className="sr-only"> (opens in a new tab)</span>
        </a>
        {nextCase && (
          <Link href={`/cases/${nextCase.id}`} className="pressable t-subhead inline-flex min-h-11 items-center rounded-full bg-surface-2 px-5 font-semibold">
            Next case: {nextCase.title}
          </Link>
        )}
        <button type="button" onClick={onReplay} className="pressable t-subhead min-h-11 rounded-full px-5 font-semibold text-accent">
          Replay this case
        </button>
      </div>
      <p className="t-footnote mt-3 text-label-2" role="status" aria-live="polite">{copied ? 'Share link copied to your clipboard.' : ''}</p>

      <details className="mt-14">
        <summary className="t-headline cursor-pointer">All evidence, with red herrings marked</summary>
        <div className="mt-4 divide-y divide-separator">
          {allEvidence.map((e) => (
            <EvidenceCard key={e.id} e={e} sources={sources} reveal />
          ))}
        </div>
      </details>
      <details className="mt-6">
        <summary className="t-headline cursor-pointer">Sources for this case ({c.sources.length})</summary>
        <ol className="t-footnote mt-4 list-decimal space-y-1.5 pl-5 text-label-2">
          {c.sources.map((s) => (
            <li key={s.id}>
              {s.url ? <a href={s.url} className="text-accent underline-offset-2 hover:underline" target="_blank" rel="noopener noreferrer">{s.title}</a> : s.title}, {s.publisher}, {s.date} ({s.type})
            </li>
          ))}
        </ol>
      </details>
      <p className="t-footnote mt-8 text-label-2">
        Scores are rule-based. A good decision is {THRESHOLDS.goodDecision}+ on decision quality; a good outcome is {THRESHOLDS.goodOutcome}+ on outcome match.
      </p>
    </div>
  );
}

function ScoreTile({ label, value, note, accent }: { label: string; value: number; note: string; accent?: boolean }) {
  return (
    <div className="card p-5">
      <p className="t-footnote font-semibold text-label-2">{label}</p>
      <p className={`tabular mt-1 text-[2.5rem] leading-none font-semibold tracking-[-0.03em] ${accent ? 'text-accent' : ''}`}>
        {value}
        <span className="t-subhead font-normal text-label-2">/100</span>
      </p>
      <p className="t-footnote mt-2 text-label-2">{note}</p>
    </div>
  );
}

function Bar({ label, value, detail }: { label: string; value: number; detail: string }) {
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <span className="t-subhead font-semibold">{label}</span>
        <span className="t-subhead tabular">{value}</span>
      </div>
      <div className="mt-1 h-1.5 rounded-full bg-surface-2" role="img" aria-label={`${label}: ${value} out of 100`}>
        <div className="h-full rounded-full bg-accent" style={{ width: `${value}%` }} />
      </div>
      <p className="t-caption mt-1 text-label-2">{detail}</p>
    </div>
  );
}
