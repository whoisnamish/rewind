'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import type { Case } from '@/lib/schema/case';
import { evidenceUpTo, formatDate, stakeholdersAt } from '@/lib/player/visibility';
import { clearProgress, getProgress, saveProgress, storageAvailable, type CaseProgress, type SpoilerAnswer } from '@/lib/storage/store';
import type { DecisionAnswer } from '@/lib/scoring/types';
import { TimelineScrubber } from './TimelineScrubber';
import { IconTile } from '@/components/visual/Icon';
import { CheckpointLine } from '@/components/visual/CaseVisual';
import { teaserOf } from '@/lib/content/teaser';
import { EvidenceCard } from './EvidenceCard';
import { StakeholderBoard } from './StakeholderBoard';
import { DecisionFlow, emptyDraft } from './DecisionFlow';
import { RewindReveal } from './RewindReveal';
import { Debrief } from './Debrief';
import { buddyHint } from '@/lib/buddy';
import { Guide } from '@/components/site/Guide';
import { HapticsSwitch, SpotlightButton, useSpotlight } from './Spotlight';
import { haptic } from '@/lib/haptics';
import { VideoCard } from './VideoCard';

type Tab = 'evidence' | 'stakeholders' | 'decide';

export function CasePlayer({ c, nextCase }: { c: Case; nextCase?: { id: string; title: string } }) {
  const [loaded, setLoaded] = useState(false);
  const [p, setP] = useState<CaseProgress | null>(null);
  const [viewing, setViewing] = useState(0);
  const [stage, setStage] = useState<'brief' | 'play' | 'rewind' | 'debrief'>('brief');
  const [tab, setTab] = useState<Tab>('evidence');
  const [scope, setScope] = useState<'checkpoint' | 'all'>('checkpoint');
  const [canSave, setCanSave] = useState(true);
  const reduce = useReducedMotion();
  const mainRef = useRef<HTMLDivElement>(null);
  const sources = useMemo(() => new Map(c.sources.map((s) => [s.id, s])), [c]);
  const spotlight = useSpotlight();

  // Resume saved progress after mount (localStorage only exists in the browser).
  useEffect(() => {
    const saved = getProgress(c.id);
    /* eslint-disable react-hooks/set-state-in-effect -- one-time hydration from browser storage */
    setCanSave(storageAvailable());
    if (saved) {
      setP(saved);
      setViewing(saved.reached);
      setStage(saved.finished ? 'debrief' : 'play');
    }
    setLoaded(true);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [c.id]);

  const update = (next: CaseProgress) => {
    setP(next);
    saveProgress(next);
  };

  const start = (spoiler: SpoilerAnswer) => {
    const fresh: CaseProgress = { caseId: c.id, spoiler, startedAt: new Date().toISOString(), reached: 0, answers: [], finished: false, soWhatChecks: {} };
    update(fresh);
    setViewing(0);
    setStage('play');
    window.scrollTo({ top: 0 });
    focusMain();
  };

  // Move focus for screen readers without letting the browser jump the page.
  const focusMain = () => requestAnimationFrame(() => mainRef.current?.focus({ preventScroll: true }));

  if (!loaded) return <PlayerSkeleton />;

  if (!p || stage === 'brief') return <Brief c={c} onStart={start} />;

  const reachedCp = c.checkpoints[p.reached];
  const pendingDecision = c.decisions.find((d) => d.id === reachedCp.decisionId && !p.answers.some((a) => a.decisionId === d.id));
  const isLast = p.reached === c.checkpoints.length - 1;
  const viewedCp = c.checkpoints[viewing];
  const allEvidence = evidenceUpTo(c, viewing);
  const shownEvidence = scope === 'checkpoint' ? allEvidence.filter((e) => e.checkpointIndex === viewing) : [...allEvidence].reverse();
  const people = stakeholdersAt(c, viewing);
  const lockedHere = c.decisions.find((d) => d.id === viewedCp.decisionId);
  const lockedAnswer = lockedHere && p.answers.find((a) => a.decisionId === lockedHere.id);

  const advance = () => {
    if (pendingDecision) return;
    haptic(isLast ? 'success' : 'select');
    if (isLast) {
      update({ ...p, finished: true, draft: undefined });
      setStage('rewind');
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
      return;
    }
    const reached = p.reached + 1;
    update({ ...p, reached, draft: undefined });
    setViewing(reached);
    setTab('evidence');
    setScope('checkpoint');
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    focusMain();
  };

  const lock = (a: DecisionAnswer) => {
    haptic('success');
    update({ ...p, answers: [...p.answers.filter((x) => x.decisionId !== a.decisionId), a], draft: undefined });
    setTab('evidence');
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  };

  const replay = () => {
    clearProgress(c.id);
    setP(null);
    setViewing(0);
    setStage('brief');
    window.scrollTo({ top: 0 });
  };

  if (stage === 'rewind')
    return (
      <>
        <Guide target="#rewind-h" delay={1200} text={`This is what really happened in ${c.meta.title}. Watch how it lines up with your calls.`} />
        <RewindReveal c={c} answers={p.answers} onDone={() => { setStage('debrief'); window.scrollTo({ top: 0 }); }} />
      </>
    );
  if (stage === 'debrief' || p.finished)
    return (
      <>
        <Guide
          target="#lesson-h"
          delay={1500}
          once={`debrief-${c.id}`}
          text={buddyHint(c.id) ?? (nextCase ? `Ready for another? ${nextCase.title} is next in the library.` : 'Replay it any time to try a different call.')}
        />
        <Debrief c={c} progress={p} onProgress={update} onReplay={replay} nextCase={nextCase} />
      </>
    );

  const draft = pendingDecision ? (p.draft?.decisionId === pendingDecision.id ? p.draft : emptyDraft(pendingDecision)) : undefined;
  const showDecide = !!pendingDecision && viewing === p.reached;
  const deciding = showDecide && tab === 'decide';
  const openPage = (page: 'read' | 'decide') => {
    setTab(page === 'decide' ? 'decide' : 'evidence');
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  };

  // The guide cursor's hint for this moment in the case.
  const decisionNo = pendingDecision ? c.decisions.indexOf(pendingDecision) + 1 : 0;
  const nextCp = c.checkpoints[p.reached + 1];
  const guide =
    viewing < p.reached
      ? { target: '#back-btn', once: `back-${c.id}`, text: "You're looking back. Your calls here stay locked." }
      : pendingDecision
        ? { target: '#decide-btn', once: `decide-${c.id}-${pendingDecision.id}`, delay: p.reached === 0 ? 6500 : 900, text: `Decision ${decisionNo} of ${c.decisions.length}. Read the evidence, then make your call here.` }
        : isLast
          ? { target: '#advance-btn', once: `last-${c.id}`, text: 'All your calls are locked. Rewind the tape to see what really happened.' }
          : { target: '#advance-btn', once: `adv-${c.id}-${p.reached}`, text: `Done here? Jump ahead to ${formatDate(nextCp.date, 'month')}.` };

  return (
    <div className="mx-auto max-w-[88rem] px-4 pb-32 sm:px-6">
      {p.reached === 0 && viewing === 0 && (
        <Guide target="#h-evidence" once={`evidence-${c.id}`} text={`Every card is dated. You only see what was known by ${formatDate(viewedCp.date, 'month')}.`} />
      )}
      <Guide key={guide.once} {...guide} />
      {!canSave && (
        <p role="status" className="t-footnote mt-4 rounded-xl bg-warn-soft px-3 py-2">
          Your browser is blocking storage, so progress won&apos;t be saved if you leave this page. Everything else works.
        </p>
      )}
      <div className="chrome sticky top-16 z-30 -mx-4 border-b border-separator px-4 pt-4 pb-1 sm:-mx-6 sm:px-6">
        <div className="mb-3 flex items-baseline justify-between gap-3">
          <p className="t-footnote truncate text-label-2">
            <span className="font-semibold text-label">{c.meta.title}</span> · {c.meta.company}
          </p>
          <div className="flex shrink-0 items-center gap-2">
            <p className="t-footnote tabular text-label-2">
              Checkpoint {p.reached + 1} of {c.checkpoints.length}
            </p>
            <HapticsSwitch />
            <SpotlightButton on={spotlight.on} onToggle={spotlight.toggle} />
          </div>
        </div>
        <TimelineScrubber c={c} reached={p.reached} viewing={viewing} onView={(i) => { setViewing(i); if (i !== p.reached && tab === 'decide') setTab('evidence'); }} />
      </div>

      <div ref={mainRef} tabIndex={-1} className="outline-none">
        <AnimatePresence mode="wait" initial={false}>
          <motion.header
            key={viewedCp.id}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={reduce ? { duration: 0.15 } : { type: 'spring', bounce: 0, duration: 0.35 }}
            className="mt-8"
          >
            <p className="t-eyebrow tabular text-accent">
              <time dateTime={viewedCp.date}>{formatDate(viewedCp.date)}</time>
              {viewing < p.reached && <span className="ml-2 text-label-2">· Looking back (read-only)</span>}
            </p>
            <h1 className="t-title-1 mt-1">{viewedCp.title}</h1>
            <p className="t-callout mt-2 max-w-2xl text-label-2">{viewedCp.summary}</p>
          </motion.header>
        </AnimatePresence>

        {deciding && draft && pendingDecision ? (
          /* Page 2: only the decision. The facts are one tap away. */
          <div id="panel-decide" className="mx-auto mt-6 max-w-3xl">
            <button type="button" onClick={() => openPage('read')} className="pressable t-subhead mb-3 min-h-11 rounded-full px-3 font-semibold text-accent">
              ← Back to the facts
            </button>
            <DecisionFlow c={c} decision={pendingDecision} evidence={allEvidence} draft={draft} onDraft={(d) => update({ ...p, draft: d })} onLock={lock} />
          </div>
        ) : (
          /* Page 1: everything you need to know, then one button to the decision. */
          <>
            <section id="panel-evidence" aria-labelledby="h-evidence" className="mt-6">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                <h2 id="h-evidence" className="t-title-3">The facts</h2>
                <div className="grid grid-cols-2 gap-1 rounded-[10px] bg-surface-2 p-0.5" role="radiogroup" aria-label="Which facts to show">
                  {(['checkpoint', 'all'] as const).map((s) => (
                    <button key={s} type="button" role="radio" aria-checked={scope === s} onClick={() => setScope(s)} className={`pressable t-caption min-h-8 rounded-lg px-3 font-semibold ${scope === s ? 'bg-surface shadow-sm' : 'text-label-2'}`}>
                      {s === 'checkpoint' ? 'New this time' : `Everything so far (${allEvidence.length})`}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                {shownEvidence.map((e) => (
                  <EvidenceCard key={e.id} e={e} sources={sources} isNew={scope === 'all' && e.checkpointIndex === viewing && viewing > 0} />
                ))}
              </div>
            </section>

            <section id="panel-stakeholders" aria-labelledby="h-stakeholders" className="mt-10">
              <h2 id="h-stakeholders" className="t-title-3 mb-3">The people involved</h2>
              <StakeholderBoard people={people} />
            </section>

            {lockedAnswer && lockedHere && (
              <div className="card mt-10 p-4 sm:p-5">
                <p className="t-eyebrow text-label-2">Your locked decision</p>
                <p className="t-headline mt-1">{lockedHere.options.find((o) => o.id === lockedAnswer.optionId)?.label}</p>
                <p className="t-subhead mt-1 text-label-2">&ldquo;{lockedAnswer.soWhat}&rdquo; · {Math.round(lockedAnswer.confidence * 100)}% confident</p>
              </div>
            )}

            {showDecide && (
              <div className="mt-12 flex flex-col items-center gap-3 rounded-3xl bg-accent-soft p-6 text-center sm:p-8">
                <p className="t-eyebrow text-accent">Decision time</p>
                <p className="t-title-3 max-w-2xl">{pendingDecision?.question}</p>
                <button type="button" onClick={() => openPage('decide')} className="pressable t-headline mt-2 min-h-12 rounded-full btn-primary px-6">
                  I&apos;ve read the facts. Decide →
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Floating action bar */}
      <div className="chrome fixed inset-x-0 bottom-0 z-30 border-t border-separator" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
        <div className="mx-auto flex max-w-[88rem] items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <p className="t-footnote text-label-2" aria-live="polite">
            {viewing < p.reached
              ? 'You are looking back. Your decisions here are locked.'
              : pendingDecision
                ? deciding ? 'Lock in your decision to move forward in time.' : 'Read the facts, then decide.'
                : isLast
                  ? 'All decisions are locked. Time to see what really happened.'
                  : `Next: ${formatDate(c.checkpoints[p.reached + 1].date, 'month')}`}
          </p>
          {viewing < p.reached ? (
            <button id="back-btn" type="button" onClick={() => setViewing(p.reached)} className="pressable t-subhead min-h-11 shrink-0 rounded-full bg-surface-2 px-5 font-semibold">
              Back to now
            </button>
          ) : pendingDecision ? (
            deciding ? (
            <button id="decide-btn" type="button" onClick={() => openPage('read')} className="pressable t-subhead min-h-11 shrink-0 rounded-full bg-surface-2 px-5 font-semibold">
              ← The facts
            </button>
          ) : (
            <button id="decide-btn" type="button" onClick={() => openPage('decide')} className="pressable t-subhead min-h-11 shrink-0 rounded-full btn-primary px-5 font-semibold">
              Decide →
            </button>
          )
          ) : (
            <button id="advance-btn" type="button" onClick={advance} className="pressable t-subhead min-h-11 shrink-0 rounded-full btn-primary px-5 font-semibold">
              {isLast ? 'Rewind the tape' : 'Advance in time'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

const WATCH_SECONDS = 45;

function Brief({ c, onStart }: { c: Case; onStart: (s: SpoilerAnswer) => void }) {
  const [spoiler, setSpoiler] = useState<SpoilerAnswer | null>(null);
  const startVideo = c.videos?.find((v) => v.placement === 'start');
  const watchKey = `rewind:watched:${c.id}`;
  const [watched, setWatched] = useState(!startVideo);
  useEffect(() => {
    // Someone who already watched it in this browser isn't made to watch again.
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- read browser storage after mount
      if (localStorage.getItem(watchKey)) setWatched(true);
    } catch {}
  }, [watchKey]);
  const markWatched = useCallback(() => {
    setWatched(true);
    try {
      localStorage.setItem(watchKey, '1');
    } catch {}
  }, [watchKey]);
  return (
    <div className={`mx-auto px-4 py-12 sm:px-6 sm:py-16 ${spoiler ? 'max-w-[72rem]' : 'max-w-2xl'}`}>
      <p className="t-eyebrow text-accent">
        {c.category === 'advisors-dilemma' ? "Bonus case · Advisor's Dilemma" : 'Case'} · {c.meta.industry}
      </p>
      <h1 className="t-display mt-2">{c.meta.title}</h1>
      {spoiler ? (
        <Guide target="#brief-objective" delay={900} text={`It's ${formatDate(c.brief.date, 'month')}. This is your goal, so keep it in view.`} />
      ) : (
        <Guide target="#spoiler-h" delay={1200} once={`spoiler-${c.id}`} text={`Quick check before you step into ${c.meta.company.split(",")[0]}. Your answer only tags your record.`} />
      )}
      <p className="t-footnote mt-3 text-label-2">
        {c.meta.era} · {c.meta.region} · {c.meta.difficulty} · about {c.meta.estimatedMinutes} minutes
      </p>

      {startVideo && (
        <div className="mt-8 max-w-2xl">
          <p className="t-eyebrow mb-2 text-accent">Set the scene</p>
          <VideoCard v={startVideo} requireSeconds={watched ? undefined : WATCH_SECONDS} onWatched={markWatched} />
        </div>
      )}

      {!watched ? null : !spoiler ? (
        <fieldset className="card mt-10 p-5 sm:p-6">
          <legend className="sr-only">Spoiler check</legend>
          <h2 id="spoiler-h" className="t-title-3">Before you start: do you already know how this story ended?</h2>
          <p className="t-subhead mt-1 text-label-2">Be honest. It doesn&apos;t change your score, but it lets your record compare spoiled and unspoiled play.</p>
          <div className="mt-5 grid gap-2 sm:grid-cols-3">
            {([
              ['yes', 'Yes'],
              ['roughly', 'Roughly'],
              ['no', 'No'],
            ] as const).map(([v, l]) => (
              <button key={v} type="button" onClick={() => setSpoiler(v)} className="pressable t-headline min-h-12 rounded-xl border border-separator hover:bg-surface-2">
                {l}
              </button>
            ))}
          </div>
        </fieldset>
      ) : (
        <section aria-labelledby="brief-h" className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-start">
          <h2 id="brief-h" className="sr-only">Brief</h2>
          <div>
            <p className="t-eyebrow tabular text-label-2">{formatDate(c.brief.date)}</p>
            <p className="t-title-3 mt-3 font-normal leading-relaxed">{c.brief.text}</p>
            <div className="card mt-8 flex gap-4 border-l-4 border-l-accent p-5">
              <IconTile name="mark" />
              <div>
                <p className="t-eyebrow text-accent">Your objective</p>
                <p id="brief-objective" className="t-headline mt-1.5">{c.brief.objective}</p>
                <p className="t-footnote mt-2 text-label-2">Asked by {c.brief.askedBy}. Keep it in view.</p>
              </div>
            </div>
            <button type="button" onClick={() => onStart(spoiler)} className="pressable t-headline mt-10 hidden min-h-12 rounded-full btn-primary px-6 lg:inline-flex lg:items-center">
              Open the case file <span aria-hidden="true" className="ml-1.5">→</span>
            </button>
          </div>

          {/* What's ahead, as numbers rather than bullet points. */}
          <aside aria-label="What's ahead" className="card p-5 lg:sticky lg:top-24">
            <dl className="grid grid-cols-3 gap-3 text-center">
              {[
                [c.checkpoints.length, 'dated checkpoints'],
                [c.decisions.length, 'calls to lock'],
                [c.meta.estimatedMinutes, 'minutes'],
              ].map(([n, l]) => (
                <div key={l} className="rounded-xl bg-surface-2 px-2 py-4">
                  <dd className="tabular figure-hi text-[2.5rem] leading-none font-bold tracking-[-0.03em]">{n}</dd>
                  <dt className="t-caption mt-1.5 text-label-2">{l}</dt>
                </div>
              ))}
            </dl>
            <ol className="mt-5 space-y-3">
              {([
                ['clock', 'See only what was public at each date.'],
                ['people', 'Map who wins and loses, then lock your call.'],
                ['scale', 'Rewind the tape and see what really happened.'],
              ] as const).map(([icon, t]) => (
                <li key={t} className="t-subhead flex items-center gap-3 text-label-2">
                  <IconTile name={icon} className="h-9 w-9" />
                  {t}
                </li>
              ))}
            </ol>
            <div className="mt-5 border-t border-separator pt-4">
              <CheckpointLine t={teaserOf(c)} />
            </div>
          </aside>
          <button type="button" onClick={() => onStart(spoiler)} className="pressable t-headline min-h-12 w-full rounded-full btn-primary px-6 sm:w-auto lg:hidden">
            Open the case file
          </button>
        </section>
      )}
    </div>
  );
}

function PlayerSkeleton() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6" aria-busy="true" aria-label="Loading case">
      <div className="h-4 w-32 rounded bg-surface-2" />
      <div className="mt-4 h-12 w-3/4 rounded-lg bg-surface-2" />
      <div className="mt-8 h-40 rounded-2xl bg-surface-2" />
    </div>
  );
}
