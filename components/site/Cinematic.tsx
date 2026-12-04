'use client';

import { motion } from 'motion/react';

/**
 * The cinematic text format shared by the first-visit welcome and the verdict:
 * big white SF Pro, centred on black. Words rise in out of a soft blur, one after another,
 * and the whole line lifts away on exit. Only opacity, transform and filter animate.
 */

const EASE_IN_OUT = [0.65, 0, 0.35, 1] as const;
const SPRING = { type: 'spring' as const, bounce: 0, duration: 0.9 };

/** How long a page stays up: short lines go quickly, longer ones get time to be read. */
export function slideMs(text: string): number {
  const words = text.trim().split(/\s+/).length;
  return Math.min(4200, 1300 + words * 280);
}

function prefersReduced() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Words of one line, each rising in after the last. */
export function Words({ text, delay = 0, step = 0.08 }: { text: string; delay?: number; step?: number }) {
  const reduced = prefersReduced();
  const words = text.split(' ');
  return (
    <>
      {words.map((w, i) => (
        <motion.span
          key={i}
          className="inline-block"
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: '0.35em', filter: 'blur(12px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={reduced ? { duration: 0.4, delay } : { ...SPRING, delay: delay + i * step }}
        >
          {w}
          {i < words.length - 1 ? ' ' : ''}
        </motion.span>
      ))}
    </>
  );
}

/** One full-screen page with a single big line. Use inside AnimatePresence with a key. */
export function BigLine({ text, onNext }: { text: string; onNext?: () => void }) {
  const reduced = prefersReduced();
  return (
    <motion.section
      aria-live="polite"
      className="cine"
      initial={{ opacity: 1 }}
      animate={{ opacity: 1 }}
      exit={
        reduced
          ? { opacity: 0, transition: { duration: 0.3 } }
          : { opacity: 0, y: -24, filter: 'blur(10px)', transition: { duration: 0.55, ease: EASE_IN_OUT } }
      }
      onClick={onNext}
    >
      <h1 className="cine-big">
        <Words text={text} delay={0.12} />
      </h1>
    </motion.section>
  );
}
