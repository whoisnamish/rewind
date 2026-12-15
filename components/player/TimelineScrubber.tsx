'use client';

import { motion, useReducedMotion } from 'motion/react';
import type { Case } from '@/lib/schema/case';
import { formatDate } from '@/lib/player/visibility';

/**
 * The signature element. Past checkpoints can be revisited (read-only), the current one is
 * highlighted, future ones are locked. The progress fill and the "you are here" marker move
 * on a critically damped spring (no overshoot), per Apple's default for non-gesture motion.
 */
export function TimelineScrubber({
  c,
  reached,
  viewing,
  onView,
}: {
  c: Case;
  reached: number;
  viewing: number;
  onView: (i: number) => void;
}) {
  const reduce = useReducedMotion();
  const n = c.checkpoints.length;
  const spring = reduce ? { duration: 0 } : { type: 'spring' as const, bounce: 0, duration: 0.45 };
  const pct = n > 1 ? (reached / (n - 1)) * 100 : 100;

  return (
    <nav aria-label="Case timeline" className="relative">
      {/* One track; every checkpoint is placed on it by percentage, so the dots always sit on the line. */}
      <div className="relative mx-8 h-[58px]">
        <div className="absolute inset-x-0 top-[17px] h-[3px] rounded-full bg-surface-2" aria-hidden="true">
          <motion.div className="absolute inset-y-0 left-0 rounded-full bg-accent" initial={false} animate={{ width: `${pct}%` }} transition={spring} />
        </div>
        <ol>
          {c.checkpoints.map((cp, i) => {
            const locked = i > reached;
            const current = i === viewing;
            const hasDecision = !!cp.decisionId;
            const left = n > 1 ? (i / (n - 1)) * 100 : 50;
            return (
              <li key={cp.id} className="absolute top-0 -translate-x-1/2" style={{ left: `${left}%` }}>
                <button
                  type="button"
                  disabled={locked}
                  onClick={() => onView(i)}
                  aria-current={current ? 'step' : undefined}
                  aria-label={`Checkpoint ${i + 1} of ${n}, ${formatDate(cp.date, 'month')}, ${cp.title}${hasDecision ? ', decision point' : ''}${locked ? ', locked' : ''}`}
                  className="group flex min-w-11 flex-col items-center gap-1 rounded-xl px-1 pt-2 pb-1 disabled:cursor-not-allowed"
                >
                  <span className="relative grid h-[21px] w-[21px] place-items-center">
                    {current && <motion.span layoutId="playhead" transition={spring} className="absolute inset-0 rounded-full bg-accent-soft ring-2 ring-accent" />}
                    <span
                      className={`relative block transition-colors ${hasDecision ? 'h-[11px] w-[11px] rotate-45 rounded-[3px]' : 'h-[9px] w-[9px] rounded-full'} ${
                        locked ? 'bg-surface-2 ring-1 ring-separator' : 'bg-accent'
                      }`}
                    />
                  </span>
                  <span className={`t-caption tabular whitespace-nowrap ${current ? 'font-semibold text-label' : locked ? 'text-label-3' : 'text-label-2 group-hover:text-label'}`}>
                    {current ? (
                      formatDate(cp.date, 'month').replace(/^(\w{3})\w*/, '$1')
                    ) : (
                      <>
                        {/* On a narrow phone the other stops show just the year, so labels don't collide. */}
                        <span className="hidden min-[400px]:inline">{formatDate(cp.date, 'month').replace(/^(\w{3})\w*/, '$1')}</span>
                        <span className="min-[400px]:hidden">{i > 0 && c.checkpoints[i - 1].date.slice(0, 4) === cp.date.slice(0, 4) ? formatDate(cp.date, 'month').slice(0, 3) : `’${cp.date.slice(2, 4)}`}</span>
                      </>
                    )}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
      <p className="sr-only" aria-live="polite">
        Viewing checkpoint {viewing + 1} of {n}: {c.checkpoints[viewing].title}.
      </p>
    </nav>
  );
}
