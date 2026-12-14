'use client';
import { GlassCard } from '@/components/liquid-glass/glass-card';

import { GlassPress } from '@/components/site/Glass';

import { useEffect, useMemo, useState } from 'react';
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from 'motion/react';
import type { Case } from '@/lib/schema/case';
import type { DecisionAnswer } from '@/lib/scoring/types';
import { dateToTime } from '@/lib/schema/integrity';
import { formatDate } from '@/lib/player/visibility';

type Beat =
  | { kind: 'decision'; date: string; decisionId: string }
  | { kind: 'event'; date: string; index: number };

const BEAT_MS = 1700;

/**
 * The rewind. Phase 1: a playhead sweeps backward across the whole tape (the "rewind").
 * Phase 2: it plays forward, stopping at each decision to show your call next to the real
 * one, then runs past the last checkpoint into what happened next.
 * Reduced motion: no sweep, each beat simply fades in. Skippable at any moment.
 */
export function RewindReveal({ c, answers, onDone }: { c: Case; answers: DecisionAnswer[]; onDone: () => void }) {
  const reduce = useReducedMotion();
  const beats = useMemo<Beat[]>(() => {
    const ds: Beat[] = c.decisions.map((d) => ({ kind: 'decision', date: c.checkpoints.find((cp) => cp.id === d.checkpointId)!.date, decisionId: d.id }));
    const es: Beat[] = c.rewind.timeline.map((t, index) => ({ kind: 'event', date: t.date, index }));
    return [...ds, ...es];
  }, [c]);

  const start = dateToTime(c.brief.date);
  const end = dateToTime(c.rewind.timeline.at(-1)!.date);
  const lastCheckpoint = dateToTime(c.checkpoints.at(-1)!.date);
  const pos = (d: string) => ((dateToTime(d) - start) / (end - start)) * 100;

  const [phase, setPhase] = useState<'rewinding' | 'playing' | 'done'>(reduce ? 'playing' : 'rewinding');
  const [shown, setShown] = useState(reduce ? 1 : 0);
  const head = useMotionValue(pos(c.checkpoints.at(-1)!.date));
  const headLeft = useTransform(head, (v) => `${v}%`);
  const year = useTransform(head, (v) => new Date(start + (v / 100) * (end - start)).getUTCFullYear());

  // Phase 1: sweep back to the start.
  useEffect(() => {
    if (phase !== 'rewinding') return;
    const controls = animate(head, 0, { duration: 1.1, ease: [0.65, 0, 0.35, 1] });
    controls.then(() => {
      setPhase('playing');
      setShown(1);
    });
    return () => controls.stop();
  }, [phase, head]);

  // Phase 2: step forward through each beat.
  useEffect(() => {
    if (phase !== 'playing') return;
    const beat = beats[shown - 1];
    const spring = beat && !reduce ? animate(head, pos(beat.date), { type: 'spring', bounce: 0, duration: 0.6 }) : undefined;
    const t = setTimeout(() => (shown >= beats.length ? setPhase('done') : setShown((s) => s + 1)), BEAT_MS);
    return () => {
      clearTimeout(t);
      spring?.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, shown]);

  const skip = () => {
    // jump() also stops any spring still in flight, so the playhead lands at the end.
    head.jump(100);
    setShown(beats.length);
    setPhase('done');
  };

  const visible = beats.slice(0, shown);

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <p className="t-eyebrow text-accent">The rewind</p>
      <h1 id="rewind-h" className="t-title-1 mt-1">What actually happened</h1>

      {/* The tape */}
      <div className="mt-8" aria-hidden="true"><GlassCard className="px-5 pt-10 pb-6 h-full rounded-[22px]">
        <div className="relative h-[3px] rounded-full bg-surface-2">
          <div className="absolute inset-y-0 left-0 rounded-full bg-accent/60" style={{ width: `${((lastCheckpoint - start) / (end - start)) * 100}%` }} />
          {c.checkpoints.map((cp) => (
            <span key={cp.id} className={`absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent ${cp.decisionId ? 'h-2.5 w-2.5 rotate-45 rounded-[2px]' : 'h-2 w-2'}`} style={{ left: `${pos(cp.date)}%` }} />
          ))}
          {c.rewind.timeline.map((t, i) => (
            <span key={i} className="absolute top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-label-3" style={{ left: `${pos(t.date)}%` }} />
          ))}
          {!reduce && (
            <motion.div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2" style={{ left: headLeft }}>
              <span className="block h-6 w-[3px] rounded-full bg-label shadow-md" />
              <motion.span className="t-caption tabular absolute -top-7 left-1/2 -translate-x-1/2 rounded-md bg-label px-1.5 py-0.5 font-semibold text-bg">{year}</motion.span>
            </motion.div>
          )}
        </div>
        <div className="t-caption tabular mt-4 flex justify-between text-label-2">
          <span>{formatDate(c.brief.date, 'month')}</span>
          <span>What you knew ▸ what came next</span>
          <span>{formatDate(c.rewind.timeline.at(-1)!.date, 'month')}</span>
        </div>
      </GlassCard></div>

      <ol className="mt-8 space-y-4" aria-live="polite">
        {visible.map((b) => (
          <motion.li
            key={b.kind + (b.kind === 'decision' ? b.decisionId : b.index)}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 14, filter: 'blur(4px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={reduce ? { duration: 0.25 } : { type: 'spring', bounce: 0, duration: 0.5 }}
          >
            {b.kind === 'decision' ? <DecisionBeat c={c} decisionId={b.decisionId} answer={answers.find((a) => a.decisionId === b.decisionId)} /> : <EventBeat c={c} index={b.index} />}
          </motion.li>
        ))}
      </ol>

      <div className="mt-10 flex flex-wrap items-center gap-3">
        {phase === 'done' ? (
          <GlassPress size="lg" autoFocus onPress={onDone}>See your debrief</GlassPress>
        ) : (
          <GlassPress tone="neutral" onPress={skip}>Skip animation</GlassPress>
        )}
      </div>
    </div>
  );
}

function DecisionBeat({ c, decisionId, answer }: { c: Case; decisionId: string; answer?: DecisionAnswer }) {
  const d = c.decisions.find((x) => x.id === decisionId)!;
  const actual = d.options.find((o) => o.actual)!;
  const mine = d.options.find((o) => o.id === answer?.optionId);
  const reveal = c.rewind.decisionsRevealed.find((r) => r.decisionId === decisionId)!;
  const cp = c.checkpoints.find((x) => x.id === d.checkpointId)!;
  const same = mine?.id === actual.id;
  return (
    <article><GlassCard className="overflow-hidden h-full rounded-[22px]">
      <div className="grid sm:grid-cols-2">
        <div className="border-b border-separator p-4 sm:border-r sm:border-b-0">
          <p className="t-caption text-label-2">You chose</p>
          <p className="t-headline mt-0.5">{mine?.label ?? 'No answer'}</p>
        </div>
        <div className={`p-4 ${same ? 'bg-benefits-soft' : 'bg-accent-soft'}`}>
          <p className="t-caption text-label-2">They chose{same ? ' (same call)' : ''}</p>
          <p className="t-headline mt-0.5">{actual.label}</p>
        </div>
      </div>
      <div className="p-4 sm:p-5">
        <p className="t-eyebrow tabular text-accent">{formatDate(cp.date, 'month')} · Decision {c.decisions.indexOf(d) + 1}</p>
        <p className="t-callout mt-2">{reveal.whatHappened}</p>
        <p className="t-subhead mt-3 text-label-2">
          <strong className="text-label">The incentives behind it: </strong>
          {reveal.incentives}
        </p>
      </div>
    </GlassCard></article>
  );
}

function EventBeat({ c, index }: { c: Case; index: number }) {
  const t = c.rewind.timeline[index];
  return (
    <article className="flex gap-4 rounded-2xl p-4">
      <time className="t-footnote tabular w-20 shrink-0 pt-0.5 font-semibold text-label-2" dateTime={t.date}>
        {formatDate(t.date, 'month')}
      </time>
      <div>
        <h3 className="t-headline">{t.title}</h3>
        {t.stat && (
          <p className="mt-1 flex items-baseline gap-2">
            <span className="tabular text-[1.5rem] font-semibold tracking-[-0.02em]">{t.stat.value}</span>
            <span className="t-footnote text-label-2">{t.stat.label}</span>
          </p>
        )}
        <p className="t-subhead mt-1 text-label-2">{t.body}</p>
      </div>
    </article>
  );
}
