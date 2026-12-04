'use client';

import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useMemo, useState } from 'react';
import type { Case } from '@/lib/schema/case';
import type { DecisionAnswer } from '@/lib/scoring/types';
import { scoreCase } from '@/lib/scoring/score';
import { formatDate } from '@/lib/player/visibility';
import { QUADRANT_COPY } from '@/components/charts/QuadrantChart';
import { BigLine, Words, slideMs } from '@/components/site/Cinematic';

/**
 * The verdict, in the same cinematic format as the welcome: black screen, big white SF Pro.
 * First a few big lines, one page each, timed to their length. Then the report types itself out:
 * for each decision, what you chose and how our model rates it played forward, then your score.
 *
 * The "chance" is each option's hindsight score (0-100) from the case file, the same number the
 * debrief uses for outcome match. The screen says it's our model's estimate, not a fact.
 */

const INTRO = ['We evaluated your decisions.', 'Then we played each one forward.', 'Here’s how it would have gone.'];

function outlook(score: number): string {
  if (score >= 75) return 'Most likely it holds up.';
  if (score >= 55) return 'Probably fine, with some bumps.';
  if (score >= 35) return 'A coin flip. It could go either way.';
  return 'More likely than not, it backfires.';
}

type Line = { text: string; kind?: 'head' | 'dim' };

export function Verdict({ c, answers, onDone }: { c: Case; answers: DecisionAnswer[]; onDone: () => void }) {
  const reduce = useReducedMotion();
  const [page, setPage] = useState(0);
  const inReport = page >= INTRO.length;

  const report = useMemo<Line[]>(() => {
    const s = scoreCase(c, answers);
    const out: Line[] = [];
    for (const a of answers) {
      const d = c.decisions.find((x) => x.id === a.decisionId);
      const o = d?.options.find((x) => x.id === a.optionId);
      const cp = c.checkpoints.find((x) => x.id === d?.checkpointId);
      if (!d || !o || !cp) continue;
      out.push({ text: `${formatDate(cp.date, 'month')}. You chose “${o.label}”.` });
      out.push({
        text: `Our model gives that about a ${o.outcomeScore}% chance of working. ${outlook(o.outcomeScore)}${o.actual ? ' It’s also what they really did.' : ''}`,
        kind: 'dim',
      });
    }
    out.push({ text: `Your reasoning scored ${s.decisionQuality} out of 100.` });
    out.push({ text: QUADRANT_COPY[s.quadrant].headline, kind: 'head' });
    return out;
  }, [c, answers]);

  // Intro pages move on by themselves.
  useEffect(() => {
    if (inReport) return;
    const t = window.setTimeout(() => setPage((p) => p + 1), slideMs(INTRO[page]));
    return () => clearTimeout(t);
  }, [page, inReport]);

  // The report: each line starts once the one before it has finished typing.
  const starts = useMemo(() => {
    let t = 0.3;
    return report.map((l) => {
      const at = t;
      t += reduce ? 0.5 : l.text.split(' ').length * 0.06 + 0.7;
      return at;
    });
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
      <AnimatePresence mode="wait">
        {!inReport ? (
          <BigLine key={page} text={INTRO[page]} onNext={() => setPage((p) => p + 1)} />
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
                    <Words text={l.text} delay={starts[i]} step={0.06} />
                  </p>
                ))}
              </div>
              <motion.div
                className="mt-10 flex justify-center"
                initial={{ opacity: 0 }}
                animate={{ opacity: reportDone ? 1 : 0 }}
                transition={{ duration: 0.5 }}
              >
                <button
                  type="button"
                  onClick={onDone}
                  tabIndex={reportDone ? 0 : -1}
                  className="min-h-12 rounded-full bg-white px-7 text-[1.0625rem] font-semibold text-black transition-transform active:scale-[0.97]"
                >
                  Rewind the tape
                </button>
              </motion.div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
}
