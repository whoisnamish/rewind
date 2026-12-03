'use client';

import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

/**
 * A small green pointer that trails the mouse and speaks up on certain spots.
 *
 * Any element with `data-buddy="..."` makes the buddy show that text while the pointer is over it.
 * An element with `data-buddy-intro="..."` makes it say that text once, for a few seconds,
 * the first time the pointer moves on that page.
 *
 * Only on devices with a real mouse. The native cursor stays: the buddy sits just below and to the
 * right of it. Only transform and opacity animate. Reduced motion drops the spring trail.
 */

const OFFSET = { x: 16, y: 18 };
const INTRO_MS = 5500;

export function Buddy() {
  const reduced = useReducedMotion();
  const pathname = usePathname();
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [hover, setHover] = useState<string | null>(null);
  const [intro, setIntro] = useState<string | null>(null);
  const [flip, setFlip] = useState({ x: false, y: false });
  const introShown = useRef<string | null>(null);

  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 520, damping: 42, mass: 0.6 });
  const sy = useSpring(y, { stiffness: 520, damping: 42, mass: 0.6 });

  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const update = () => setEnabled(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  // A new page gets a fresh chance at its intro line.
  useEffect(() => {
    introShown.current = null;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- clear the old page's bubble on navigation
    setIntro(null);
    setHover(null);
  }, [pathname]);

  useEffect(() => {
    if (!enabled) return;
    let timer: number | undefined;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      if (document.documentElement.dataset.intro === 'play') return setVisible(false);
      x.set(e.clientX + OFFSET.x);
      y.set(e.clientY + OFFSET.y);
      setVisible(true);
      // Keep the bubble on screen: open it to the left near the right edge, and upward near the bottom.
      const fx = e.clientX > window.innerWidth - 320;
      const fy = e.clientY > window.innerHeight - 140;
      setFlip((f) => (f.x === fx && f.y === fy ? f : { x: fx, y: fy }));

      const target = e.target instanceof Element ? e.target : null;
      setHover(target?.closest('[data-buddy]')?.getAttribute('data-buddy') ?? null);

      if (introShown.current !== window.location.pathname) {
        const line = document.querySelector('[data-buddy-intro]')?.getAttribute('data-buddy-intro');
        if (line) {
          introShown.current = window.location.pathname;
          setIntro(line);
          timer = window.setTimeout(() => setIntro(null), INTRO_MS);
        }
      }
    };
    const onLeave = (e: PointerEvent) => {
      if (!e.relatedTarget) setVisible(false);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerout', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerout', onLeave);
      clearTimeout(timer);
    };
  }, [enabled, x, y]);

  if (!enabled) return null;
  const line = hover ?? intro;

  return (
    <motion.div
      aria-hidden="true"
      className={`buddy${flip.x ? ' buddy-flip-x' : ''}${flip.y ? ' buddy-flip-y' : ''}`}
      style={{ x: reduced ? x : sx, y: reduced ? y : sy }}
      animate={{ opacity: visible ? 1 : 0, scale: visible ? 1 : 0.6 }}
      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
    >
      {/* Same arrow drawn twice with round joins: a thin page-coloured rim, then the green body. */}
      <svg className="buddy-pointer" viewBox="0 0 22 22" width="26" height="26">
        <path className="buddy-rim" d="M4 3.2 17.6 9.4 11.2 11.3 8.9 17.7Z" />
        <path className="buddy-body" d="M4 3.2 17.6 9.4 11.2 11.3 8.9 17.7Z" />
      </svg>
      <AnimatePresence>
        {line && (
          <motion.p
            key={line}
            className="buddy-bubble"
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={reduced ? { duration: 0.12 } : { type: 'spring', bounce: 0.25, duration: 0.4 }}
          >
            <Typed text={line} instant={!!reduced} />
          </motion.p>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

/**
 * Types the text out a letter at a time. The full text sits underneath, invisible, so the bubble
 * takes its final size at once and doesn't grow while typing.
 */
function Typed({ text, instant }: { text: string; instant: boolean }) {
  const [shown, setShown] = useState(instant ? text.length : 0);
  useEffect(() => {
    if (instant) return;
    let n = 0;
    const id = window.setInterval(() => {
      n += 1;
      setShown(n);
      if (n >= text.length) clearInterval(id);
    }, 24);
    return () => clearInterval(id);
  }, [text, instant]);
  const done = shown >= text.length;
  return (
    <span className="buddy-typed">
      <span className="buddy-typed-size">{text}</span>
      <span className="buddy-typed-text">
        {text.slice(0, shown)}
        {!done && <span className="buddy-caret" />}
      </span>
    </span>
  );
}
