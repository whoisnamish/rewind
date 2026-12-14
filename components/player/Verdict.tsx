'use client';

import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Case } from '@/lib/schema/case';
import type { DecisionAnswer } from '@/lib/scoring/types';
import { scoreCase } from '@/lib/scoring/score';
import { formatDate } from '@/lib/player/visibility';
import { QUADRANT_COPY } from '@/components/charts/QuadrantChart';
import { BigLine, Words, slideMs, type Tone } from '@/components/site/Cinematic';
import { GlassPress } from '@/components/site/Glass';
import { MARK_PATHS, MARK_TRANSFORM } from '@/lib/brand';

/**
 * The verdict, in the same cinematic format as the welcome: black screen, big white SF Pro.
 * First a few big lines, one page each, timed to their length. Then the report types itself out:
 * for each decision, what you chose and how our model rates it played forward, then your score.
 *
 * The "chance" is each option's hindsight score (0-100) from the case file, the same number the
 * debrief uses for outcome match. The screen says it's our model's estimate, not a fact.
 */

const INTRO = ['We evaluated *your decisions.*', 'Then we played each one *forward.*', 'Here’s how it would have *gone.*'];

function outlook(score: number): string {
  if (score >= 75) return 'Most likely it holds up.';
  if (score >= 55) return 'Probably fine, with some bumps.';
  if (score >= 35) return 'A coin flip. It could go either way.';
  return 'More likely than not, it backfires.';
}

function toneFor(score: number): Tone {
  if (score >= 75) return 'blue';
  if (score >= 30) return 'yellow';
  return 'red';
}

type Line = { text: string; kind?: 'head' | 'dim'; tone?: Tone };

/** The Rewind mark spinning back like a tape, glyph only, cycling white, yellow and blue. */
function Spinner({ ms, onDone }: { ms: number; onDone: () => void }) {
  const reduce = useReducedMotion();
  useEffect(() => {
    const t = window.setTimeout(onDone, ms);
    return () => clearTimeout(t);
  }, [ms, onDone]);
  const s = ms / 1000;
  return (
    <motion.section
      className="cine"
      aria-label="Evaluating your decisions"
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.6, filter: 'blur(12px)', transition: { duration: 0.5 } }}
      transition={{ type: 'spring', bounce: 0, duration: 0.8 }}
    >
      <motion.svg
        viewBox="0 0 48 48"
        className="h-[min(38vw,38vh)] w-[min(38vw,38vh)]"
        aria-hidden="true"
        // A steady counter-clockwise loading spin.
        animate={reduce ? undefined : { rotate: -360 }}
        transition={{ duration: 1.1, ease: 'linear', repeat: Infinity }}
      >
        <motion.g
          transform={MARK_TRANSFORM}
          animate={{ fill: ['#ffffff', '#ffd23f', '#5aa2ff', '#ffffff', '#ffd23f', '#5aa2ff', '#ffffff'] }}
          transition={{ duration: s, ease: 'easeInOut' }}
        >
          {MARK_PATHS.map((d) => (
            <path key={d} d={d} />
          ))}
        </motion.g>
      </motion.svg>
    </motion.section>
  );
}

const CONFETTI = ['#ffd23f', '#5aa2ff', '#ffffff', '#ffd23f'];

/** A short burst of colour for a good run. Decorative only. */
function Celebrate({ delay }: { delay: number }) {
  const bits = useMemo(
    () =>
      Array.from({ length: 48 }, (_, i) => {
        // Fixed pseudo-random spread, so render stays pure.
        const rnd = (k: number) => ((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1 + 1) % 1;
        const a = (i / 48) * Math.PI * 2 + rnd(1) * 0.3;
        const r = 30 + rnd(2) * 25;
        return { x: Math.cos(a) * r, y: Math.sin(a) * r, rot: rnd(3) * 540 - 270, c: CONFETTI[i % 4], w: 6 + rnd(4) * 8 };
      }),
    [],
  );
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[61] overflow-hidden">
      {bits.map((b, i) => (
        <motion.span
          key={i}
          className="absolute left-1/2 top-1/2 rounded-[2px]"
          style={{ width: b.w, height: b.w * 0.45, background: b.c }}
          initial={{ x: 0, y: 0, opacity: 0, rotate: 0 }}
          animate={{ x: `${b.x}vw`, y: [`0vh`, `${b.y}vh`, `${b.y + 40}vh`], opacity: [0, 1, 1, 0], rotate: b.rot }}
          transition={{ delay, duration: 2.6, ease: [0.16, 1, 0.3, 1], times: [0, 0.4, 1] }}
        />
      ))}
    </div>
  );
}

export function Verdict({ c, answers, onDone }: { c: Case; answers: DecisionAnswer[]; onDone: () => void }) {
  const reduce = useReducedMotion();
  const [page, setPage] = useState(-1);
  const [spinMs] = useState(() => 5000 + Math.round(Math.random() * 2000));
  const endSpin = useCallback(() => setPage(0), []);
  const inReport = page >= INTRO.length;

  const { report, good } = useMemo(() => {
    const s = scoreCase(c, answers);
    const out: Line[] = [];
    const scores: number[] = [];
    for (const a of answers) {
      const d = c.decisions.find((x) => x.id === a.decisionId);
      const o = d?.options.find((x) => x.id === a.optionId);
      const cp = c.checkpoints.find((x) => x.id === d?.checkpointId);
      if (!d || !o || !cp) continue;
      const tone = toneFor(o.outcomeScore);
      out.push({ text: `${formatDate(cp.date, 'month')}. You chose *“${o.label}”.*`, tone });
      out.push({
        text: `Our model gives that about a *${o.outcomeScore}%* chance of working. ${outlook(o.outcomeScore)}${o.actual ? ' It’s also what they really did.' : ''}`,
        kind: 'dim',
        tone,
      });
      scores.push(o.outcomeScore);
    }
    const avg = scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : 0;
    const good = s.quadrant === 'deserved-success' || avg >= 70;
    out.push({ text: `Your reasoning scored *${s.decisionQuality}* out of 100.`, tone: toneFor(s.decisionQuality) });
    out.push({ text: QUADRANT_COPY[s.quadrant].headline, kind: 'head' });
    return { report: out, good };
  }, [c, answers]);

  // Intro pages move on by themselves.
  useEffect(() => {
    if (inReport || page < 0) return;
    const t = window.setTimeout(() => setPage((p) => p + 1), slideMs(INTRO[page]));
    return () => clearTimeout(t);
  }, [page, inReport]);

  // The report: each line starts once the one before it has finished typing.
  const starts = useMemo(() => {
    const out: number[] = [];
    for (let k = 0; k < report.length; k++) out.push(out.length ? out[out.length - 1] + (reduce ? 0.5 : report[out.length - 1].text.split(' ').length * 0.06 + 0.7) : 0.3);
    return out;
  }, [report, reduce]);
  const reportMs = ((starts.at(-1) ?? 0) + 1.2) * 1000;
  const [reportDone, setReportDone] = useState(false);
  useEffect(() => {
    if (!inReport) return;
    const t = window.setTimeout(() => setReportDone(true), reportMs);
    return () => clearTimeout(t);
  }, [inReport, reportMs]);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  return (
    <div role="dialog" aria-modal="true" aria-label="Your verdict" className="verdict fixed inset-0 z-[60] overflow-hidden bg-black">
      {!reportDone && (
        <button
          type="button"
          onClick={() => {
            setPage(INTRO.length);
            setReportDone(true);
          }}
          className="t-footnote absolute top-4 right-4 z-10 min-h-11 rounded-full px-4 font-semibold text-white/60 hover:text-white focus-visible:outline-2 focus-visible:outline-[#ffd23f]"
          style={{ top: 'max(1rem, env(safe-area-inset-top))' }}
        >
          Skip
        </button>
      )}
      <AnimatePresence mode="wait">
        {page < 0 ? (
          <Spinner key="spin" ms={spinMs} onDone={endSpin} />
        ) : !inReport ? (
          <BigLine key={page} text={INTRO[page]} tone="yellow" onNext={() => setPage((p) => p + 1)} />
        ) : (
          <motion.section
            key="report"
            className="absolute inset-0 grid justify-items-center overflow-y-auto px-6 py-12 [align-content:safe_center] [scrollbar-width:none]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
          >
            <div className="cine-report" aria-live="polite">
              <div className="space-y-4">
                {report.map((l, i) => (
                  <p key={i} className={l.kind === 'head' ? 'cine-head pt-4' : l.kind === 'dim' ? 'cine-dim' : ''}>
                    <Words text={l.text} tone={l.tone} delay={starts[i]} step={0.06} />
                  </p>
                ))}
              </div>
              {good && !reduce && <Celebrate delay={starts.at(-1) ?? 0} />}
              <motion.div
                className="mt-10 flex justify-center"
                initial={{ opacity: 0 }}
                animate={{ opacity: reportDone ? 1 : 0 }}
                transition={{ duration: 0.5 }}
              >
                {reportDone && <GlassPress size="lg" autoFocus onPress={onDone}>Rewind the tape</GlassPress>}
              </motion.div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
}
