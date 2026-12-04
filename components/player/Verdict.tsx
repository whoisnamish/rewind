'use client';

import { motion, useReducedMotion } from 'motion/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { Case } from '@/lib/schema/case';
import type { DecisionAnswer } from '@/lib/scoring/types';
import { scoreCase } from '@/lib/scoring/score';
import { formatDate } from '@/lib/player/visibility';
import { QUADRANT_COPY } from '@/components/charts/QuadrantChart';

/**
 * The verdict. A black screen where the result of your calls types itself out, one line at a time,
 * in gradient text, before the rewind shows what really happened.
 * Each word fades and rises in on the GPU (opacity + transform only), so it stays at 60 fps.
 * Reduced motion: every line simply fades in. Skippable at any moment.
 */

const WORD_MS = 55;
const LINE_PAUSE_MS = 650;

export function Verdict({ c, answers, onDone }: { c: Case; answers: DecisionAnswer[]; onDone: () => void }) {
  const reduce = useReducedMotion();

  const lines = useMemo(() => {
    const s = scoreCase(c, answers);
    const out: { text: string; big?: boolean }[] = [{ text: 'We evaluated your decisions.', big: true }];
    for (const a of answers) {
      const d = c.decisions.find((x) => x.id === a.decisionId);
      const o = d?.options.find((x) => x.id === a.optionId);
      const cp = c.checkpoints.find((x) => x.id === d?.checkpointId);
      if (!d || !o || !cp) continue;
      out.push({ text: `${formatDate(cp.date, 'month')}: you chose “${o.label}”.` });
      out.push({ text: `Played forward, our model says that call holds up ${o.outcomeScore} out of 100.` });
    }
    out.push({ text: `Your reasoning scored ${s.decisionQuality} out of 100. Your calls matched history ${s.outcomeMatch} out of 100.` });
    out.push({ text: QUADRANT_COPY[s.quadrant].headline, big: true });
    out.push({ text: 'Now rewind the tape and see what really happened.' });
    return out;
  }, [c, answers]);

  // When each line starts, based on the word count of the lines before it.
  const starts = useMemo(() => {
    let t = 400;
    return lines.map((l) => {
      const at = t;
      t += reduce ? 700 : l.text.split(' ').length * WORD_MS + LINE_PAUSE_MS;
      return at;
    });
  }, [lines, reduce]);

  const [shown, setShown] = useState(0);
  const done = shown >= lines.length;

  useEffect(() => {
    const timers = starts.map((at, i) => window.setTimeout(() => setShown((n) => Math.max(n, i + 1)), at));
    return () => timers.forEach(clearTimeout);
  }, [starts]);

  // Keep the newest line in view, like a credit roll.
  const boxRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = boxRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: reduce ? 'auto' : 'smooth' });
  }, [shown, reduce]);

  // Lock the page behind the curtain.
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  return (
    <div ref={boxRef} role="dialog" aria-modal="true" aria-labelledby="verdict-h" className="verdict fixed inset-0 z-[60] overflow-y-auto bg-black">
      <div className="mx-auto flex min-h-full max-w-4xl flex-col justify-center px-6 py-20 sm:px-10">
        <h1 id="verdict-h" className="sr-only">Your verdict</h1>
        <div aria-live="polite" className="space-y-5">
          {lines.slice(0, shown).map((l, i) => (
            <p key={i} className={l.big ? 'verdict-big' : 'verdict-line'}>
              {reduce ? (
                <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }} className="verdict-grad">
                  {l.text}
                </motion.span>
              ) : (
                l.text.split(' ').map((w, j) => (
                  <motion.span
                    key={j}
                    className="verdict-grad inline-block will-change-transform"
                    initial={{ opacity: 0, y: '0.35em' }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: (j * WORD_MS) / 1000, type: 'spring', bounce: 0, duration: 0.5 }}
                  >
                    {w}&nbsp;
                  </motion.span>
                ))
              )}
            </p>
          ))}
        </div>

        <div className="mt-14 flex min-h-12 items-center gap-3">
          {done ? (
            <motion.button
              type="button"
              autoFocus
              onClick={onDone}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="pressable t-headline min-h-12 rounded-full btn-primary px-6"
            >
              Rewind the tape →
            </motion.button>
          ) : (
            <button type="button" onClick={() => setShown(lines.length)} className="pressable t-subhead min-h-11 rounded-full bg-white/10 px-5 font-semibold text-white">
              Skip
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
