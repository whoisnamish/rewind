'use client';
import { GlassCard } from '@/components/liquid-glass/glass-card';

import Link from 'next/link';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import type { Case } from '@/lib/schema/case';
import { evidenceUpTo, cap, formatDate, stakeholdersAt } from '@/lib/player/visibility';
import { clearProgress, getProgress, saveProgress, storageAvailable, subscribe, type CaseProgress, type SpoilerAnswer } from '@/lib/storage/store';
import type { DecisionAnswer } from '@/lib/scoring/types';
import { Lockup } from '@/components/site/Logo';
import { TimelineScrubber } from './TimelineScrubber';
import { IconTile } from '@/components/visual/Icon';
import { CheckpointLine } from '@/components/visual/CaseVisual';
import { teaserOf } from '@/lib/content/teaser';
import { StoryView } from './StoryView';
import { GlassChoices, GlassPress } from '@/components/site/Glass';
import { DecisionFlow, emptyDraft } from './DecisionFlow';
import { RewindReveal } from './RewindReveal';
import { Verdict } from './Verdict';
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
  const [jump, setJump] = useState(0);
  const [stage, setStage] = useState<'brief' | 'play' | 'verdict' | 'rewind' | 'debrief'>('brief');
  const [tab, setTab] = useState<Tab>('evidence');
  const [canSave, setCanSave] = useState(true);
  const reduce = useReducedMotion();
  const mainRef = useRef<HTMLDivElement>(null);
  const sources = useMemo(() => new Map(c.sources.map((s) => [s.id, s])), [c]);
  const spotlight = useSpotlight();

  // While playing, the site's own header and footer step aside so only the case is on screen.
  useEffect(() => {
    const root = document.documentElement;
    if (stage === 'play') root.dataset.focus = 'on';
    else delete root.dataset.focus;
    return () => {
      delete root.dataset.focus;
    };
  }, [stage]);

  // Resume saved progress after mount (localStorage only exists in the browser).
  useEffect(() => {
    const saved = fitToCase(c, getProgress(c.id));
    /* eslint-disable react-hooks/set-state-in-effect -- one-time hydration from browser storage */
    setCanSave(storageAvailable());
    if (saved) {
      setP(saved);
      setViewing(saved.reached);
      setStage(saved.finished ? 'debrief' : 'play');
    }
    setLoaded(true);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [c]);

  // The same case open in another tab moved ahead: follow it rather than overwrite it later.
  useEffect(
    () =>
      subscribe(() => {
        const other = fitToCase(c, getProgress(c.id));
        setP((mine) => {
          if (!mine || !other || other.startedAt !== mine.startedAt) return mine;
          const ahead = other.reached > mine.reached || other.answers.length > mine.answers.length || (other.finished && !mine.finished);
          return ahead ? { ...other, draft: mine.draft } : mine;
        });
      }),
    [c],
  );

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
  const people = stakeholdersAt(c, viewing);
  const lockedHere = c.decisions.find((d) => d.id === viewedCp.decisionId);
  const lockedAnswer = lockedHere && p.answers.find((a) => a.decisionId === lockedHere.id);

  const advance = () => {
    if (pendingDecision) return;
    haptic(isLast ? 'success' : 'select');
    if (isLast) {
      update({ ...p, finished: true, draft: undefined });
      setStage('verdict');
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
      return;
    }
    const reached = p.reached + 1;
    update({ ...p, reached, draft: undefined });
    setViewing(reached);
    setTab('evidence');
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

  if (stage === 'verdict') return <Verdict c={c} answers={p.answers} onDone={() => { setStage('rewind'); window.scrollTo({ top: 0 }); }} />;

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
        <div className="mb-3 flex items-center justify-between gap-3">
          <div className="t-footnote flex min-w-0 items-center gap-2 text-label-2">
            <Link href="/" aria-label="Rewind home" className="pressable shrink-0 self-center rounded-lg">
              <Lockup />
            </Link>
            <span className="hidden text-separator sm:inline" aria-hidden="true">|</span>
            <span className="hidden truncate sm:inline"><span className="font-semibold text-label">{c.meta.title}</span> · {c.meta.company}</span>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <p className="t-footnote tabular whitespace-nowrap text-label-2" aria-label={`Checkpoint ${p.reached + 1} of ${c.checkpoints.length}`}>
              <span className="hidden sm:inline">Checkpoint </span>
              {p.reached + 1}
              <span className="sm:hidden">/</span>
              <span className="hidden sm:inline"> of </span>
              {c.checkpoints.length}
            </p>
            <HapticsSwitch />
            <SpotlightButton on={spotlight.on} onToggle={spotlight.toggle} />
          </div>
        </div>
        <TimelineScrubber c={c} reached={p.reached} viewing={viewing} onView={(i) => { setViewing(i); setJump((n) => n + 1); if (i !== p.reached && tab === 'decide') setTab('evidence'); }} />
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
            <p className="t-callout mt-2 max-w-3xl text-label">{viewedCp.summary}</p>
          </motion.header>
        </AnimatePresence>

        {deciding && draft && pendingDecision ? (
          /* Page 2: only the decision. The facts are one tap away. */
          <div id="panel-decide" className="mx-auto mt-6 max-w-3xl">
            <div className="mb-3">
              <GlassPress tone="neutral" size="sm" onPress={() => openPage('read')}>← Back to the facts</GlassPress>
            </div>
            <DecisionFlow c={c} decision={pendingDecision} evidence={allEvidence} draft={draft} onDraft={(d) => update({ ...p, draft: d })} onLock={lock} />
          </div>
        ) : (
          /* Page 1: everything you need to know, then one button to the decision. */
          <>
            <section id="panel-evidence" aria-labelledby="h-evidence" className="mt-10">
              <h2 id="h-evidence" className="sr-only">The story so far</h2>
              <StoryView checkpoints={c.checkpoints} evidence={allEvidence} people={people} sources={sources} current={viewing} jump={jump} />
            </section>

            {lockedAnswer && lockedHere && (
              <div className="mt-10"><GlassCard className="p-4 sm:p-5 h-full rounded-[22px]">
                <p className="t-eyebrow text-label-2">Your locked decision</p>
                <p className="t-headline mt-1">{lockedHere.options.find((o) => o.id === lockedAnswer.optionId)?.label}</p>
                <p className="t-subhead mt-1 text-label-2">&ldquo;{lockedAnswer.soWhat}&rdquo; · {Math.round(lockedAnswer.confidence * 100)}% confident</p>
              </GlassCard></div>
            )}

            {showDecide && (
              <div className="mt-12 flex flex-col items-center gap-3 rounded-3xl bg-accent-soft p-6 text-center sm:p-8">
                <p className="t-eyebrow text-accent">Decision time</p>
                <p className="t-title-3 max-w-2xl">{pendingDecision?.question}</p>
                <div className="mt-2">
                  <GlassPress size="lg" onPress={() => openPage('decide')}>I&apos;ve read the facts. Decide</GlassPress>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Floating action bar */}
      <div className="chrome fixed inset-x-0 bottom-0 z-30 border-t border-separator" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
        <div className="mx-auto flex max-w-[88rem] items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <p className="t-footnote min-w-0 text-pretty text-label-2" aria-live="polite">
            {viewing < p.reached
              ? 'You are looking back. Your decisions here are locked.'
              : pendingDecision
                ? deciding ? 'Lock in your decision to move forward in time.' : 'Read the facts, then decide.'
                : isLast
                  ? 'All decisions are locked. Time to see what really happened.'
                  : `Next: ${formatDate(c.checkpoints[p.reached + 1].date, 'month').replace(/^(\w{3})\w*/, '$1')}`}
          </p>
          {viewing < p.reached ? (
            <GlassPress id="back-btn" tone="neutral" className="shrink-0" onPress={() => setViewing(p.reached)}>Back to now</GlassPress>
          ) : pendingDecision ? (
            deciding ? (
            <GlassPress id="decide-btn" tone="neutral" className="shrink-0" onPress={() => openPage('read')}>← The facts</GlassPress>
          ) : (
            <GlassPress id="decide-btn" className="shrink-0" onPress={() => openPage('decide')}>Decide</GlassPress>
          )
          ) : (
            <GlassPress id="advance-btn" className="shrink-0" onPress={advance}>{isLast ? 'Rewind the tape' : 'Advance in time'}</GlassPress>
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
        {c.meta.era} · {c.meta.region} · {cap(c.meta.difficulty)} · about {c.meta.estimatedMinutes} minutes
      </p>

      {startVideo && (
        <div className="mt-8 max-w-2xl">
          <p className="t-eyebrow mb-2 text-accent">Set the scene</p>
          <VideoCard v={startVideo} requireSeconds={watched ? undefined : WATCH_SECONDS} onWatched={markWatched} />
        </div>
      )}

      {!watched ? null : !spoiler ? (
        <fieldset className="mt-10"><GlassCard className="p-5 sm:p-6 h-full rounded-[22px]">
          <legend className="sr-only">Spoiler check</legend>
          <h2 id="spoiler-h" className="t-title-3">Before you start: do you already know how this story ended?</h2>
          <p className="t-subhead mt-1 text-label-2">Be honest. It doesn&apos;t change your score, but it lets your record compare spoiled and unspoiled play.</p>
          <div className="mt-5">
            <GlassChoices
              label="Do you know how this ends?"
              options={[
                ['yes', 'Yes'],
                ['roughly', 'Roughly'],
                ['no', 'No'],
              ] as const}
              onChange={(v) => setSpoiler(v)}
            />
          </div>
        </GlassCard></fieldset>
      ) : (
        <section aria-labelledby="brief-h" className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-start">
          <h2 id="brief-h" className="sr-only">Brief</h2>
          <div>
            <p className="t-eyebrow tabular text-label-2">{formatDate(c.brief.date)}</p>
            <p className="t-title-3 mt-3 font-normal leading-relaxed">{c.brief.text}</p>
            <div className="mt-8"><GlassCard className="flex gap-4 border-l-4 border-l-accent p-5 h-full rounded-[22px]">
              <IconTile name="mark" />
              <div>
                <p className="t-eyebrow text-accent">Your objective</p>
                <p id="brief-objective" className="t-headline mt-1.5">{c.brief.objective}</p>
                <p className="t-footnote mt-2 text-label-2">Asked by {c.brief.askedBy}. Keep it in view.</p>
              </div>
            </GlassCard></div>
            <div className="mt-10 hidden lg:block">
              <GlassPress size="lg" onPress={() => onStart(spoiler)}>Open the case file</GlassPress>
            </div>
          </div>

          {/* What's ahead, as numbers rather than bullet points. */}
          <aside aria-label="What's ahead" className="lg:sticky lg:top-24"><GlassCard className="p-5 h-full rounded-[22px]">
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
          </GlassCard></aside>
          <div className="lg:hidden">
            <GlassPress size="lg" onPress={() => onStart(spoiler)}>Open the case file</GlassPress>
          </div>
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

/**
 * Saved progress must still fit this case: a checkpoint index in range, and answers that name
 * decisions and options the case has. Anything else (an edited save, a case that changed since)
 * is trimmed so the player resumes instead of crashing.
 */
function fitToCase(c: Case, saved: CaseProgress | undefined): CaseProgress | undefined {
  if (!saved) return undefined;
  const answers = saved.answers.filter((a) => c.decisions.some((d) => d.id === a.decisionId && d.options.some((o) => o.id === a.optionId)));
  const reached = Math.min(saved.reached, c.checkpoints.length - 1);
  const allLocked = c.decisions.every((d) => answers.some((a) => a.decisionId === d.id));
  const draft = saved.draft && c.decisions.some((d) => d.id === saved.draft?.decisionId) ? saved.draft : undefined;
  return { ...saved, answers, reached, draft, finished: saved.finished && allLocked };
}
