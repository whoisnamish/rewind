'use client';

import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion } from 'motion/react';
import { usePathname } from 'next/navigation';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { hideGuide, showGuide, subscribeGuide, type ActiveGuide } from '@/lib/guide';

/**
 * The guide cursor. A green pointer that glides to whatever `showGuide()` names and types a hint.
 *
 * 1. Appears just off your mouse (or the bottom-right corner on touch), fading and growing in.
 * 2. Glides to the target with no bounce; x and y run as separate springs so the path curves.
 * 3. Lands, pops the bubble open from its corner, and types the hint with a caret.
 * 4. Leaves after the hint's duration, or on any click or Esc.
 *
 * It follows its target every frame while the page scrolls and never blocks clicks.
 * Hovering anything with `data-guide="..."` for a moment also sends it there.
 * Reduced motion: it appears at the target with the full text. Screen readers hear the hint.
 */

const TYPE_MS = 26;
const GLIDE = { x: 0.9, y: 0.75 };
// Where the arrow's tip sits inside the 26px box (path starts at 4,3.2 in a 22-unit viewBox).
const TIP = { x: 5, y: 4 };

function tipPoint(g: ActiveGuide) {
  let r = g.el.getBoundingClientRect();
  if (g.at === 'center') return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  // Point at the text itself, not the empty end of a full-width block.
  const range = document.createRange();
  range.selectNodeContents(g.el);
  const rects = range.getClientRects();
  if (rects.length) r = g.at === 'start' ? rects[0] : rects[rects.length - 1];
  return g.at === 'start' ? { x: r.left + 4, y: r.bottom - 2 } : { x: r.right - 2, y: r.bottom - 4 };
}

export function GuideCursor() {
  const reduced = useReducedMotion();
  const pathname = usePathname();
  const [g, setG] = useState<ActiveGuide | null>(null);
  const [landed, setLanded] = useState(false);
  const [flip, setFlip] = useState({ x: false, y: false });
  const [shift, setShift] = useState(0);
  const bubbleRef = useRef<HTMLParagraphElement>(null);
  const mouse = useRef<{ x: number; y: number } | null>(null);
  const visibleRef = useRef(false);
  const gRef = useRef<ActiveGuide | null>(null);
  const shownAt = useRef(0);
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const opacity = useMotionValue(0);
  const scale = useMotionValue(0.6);

  useEffect(() => subscribeGuide((next) => { gRef.current = next; setG(next); }), []);

  // A new page starts clean.
  useEffect(() => hideGuide(), [pathname]);

  // Remember the mouse, dismiss on click or Esc, and glide to [data-guide] hints after a short hover.
  useEffect(() => {
    let dwell: number | undefined;
    let hoverEl: Element | null = null;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') mouse.current = { x: e.clientX, y: e.clientY };
    };
    const onOver = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const el = e.target instanceof Element ? e.target.closest('[data-guide]') : null;
      if (el === hoverEl) return;
      hoverEl = el;
      clearTimeout(dwell);
      if (!el || gRef.current?.el === el) return;
      dwell = window.setTimeout(() => {
        const text = el.getAttribute('data-guide');
        if (text) showGuide({ target: el, text, duration: 4000 });
      }, 450);
    };
    const onDown = () => {
      const cur = gRef.current;
      if (cur && performance.now() - shownAt.current > 250) hideGuide(cur.id);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') hideGuide();
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerover', onOver);
    window.addEventListener('pointerdown', onDown, true);
    window.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(dwell);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerover', onOver);
      window.removeEventListener('pointerdown', onDown, true);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  // Run one guide: appear, glide, land, wait, leave.
  useEffect(() => {
    if (!g) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- the store said hide
      setLanded(false);
      if (visibleRef.current) {
        animate(opacity, 0, { duration: reduced ? 0.15 : 0.3, ease: [0.22, 1, 0.36, 1] });
        if (!reduced) animate(scale, 0.9, { duration: 0.3, ease: [0.22, 1, 0.36, 1] });
      }
      visibleRef.current = false;
      return;
    }
    let raf = 0;
    let wait: number | undefined;
    let landT: number | undefined;
    let leaveT: number | undefined;
    const ctrls: { stop: () => void }[] = [];
    const p = { x: 0, y: 0 };
    setLanded(false);
    setShift(0);

    const begin = () => {
      // A hint for something off-screen brings it into view first; the cursor follows it there.
      const r = g.el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) g.el.scrollIntoView({ block: 'center', behavior: reduced ? 'auto' : 'smooth' });
      const target = tipPoint(g);
      const start = reduced
        ? target
        : visibleRef.current
          ? { x: x.get() + TIP.x, y: y.get() + TIP.y }
          : mouse.current
            ? { x: mouse.current.x + 16, y: mouse.current.y + 18 }
            : { x: window.innerWidth - 28, y: window.innerHeight - 28 };

      if (reduced) {
        p.x = p.y = 1;
      } else {
        ctrls.push(animate(0, 1, { type: 'spring', bounce: 0, duration: GLIDE.x, onUpdate: (v) => (p.x = v) }));
        ctrls.push(animate(0, 1, { type: 'spring', bounce: 0, duration: GLIDE.y, onUpdate: (v) => (p.y = v) }));
      }

      const loop = () => {
        if (!g.el.isConnected) return hideGuide(g.id);
        const t = tipPoint(g);
        x.set(start.x + (t.x - start.x) * p.x - TIP.x);
        y.set(start.y + (t.y - start.y) * p.y - TIP.y);
        raf = requestAnimationFrame(loop);
      };
      loop();
      if (!visibleRef.current) {
        scale.set(reduced ? 1 : 0.6);
        ctrls.push(animate(opacity, 1, { duration: 0.25, ease: [0.22, 1, 0.36, 1] }));
        if (!reduced) ctrls.push(animate(scale, 1, { duration: 0.25, ease: [0.22, 1, 0.36, 1] }));
      }
      visibleRef.current = true;
      shownAt.current = performance.now();

      landT = window.setTimeout(() => {
        const t = tipPoint(g);
        setFlip({ x: window.innerWidth >= 640 && t.x > window.innerWidth - 300, y: t.y > window.innerHeight - 150 });
        setLanded(true);
        const typing = reduced ? 0 : g.text.length * TYPE_MS;
        leaveT = window.setTimeout(() => hideGuide(g.id), typing + g.duration);
      }, reduced ? 0 : GLIDE.x * 1000);
    };

    // Wait out the home-page intro animation and the first-visit welcome.
    const tryBegin = () => {
      if (document.documentElement.dataset.intro === 'play' || document.documentElement.dataset.welcome === 'open') wait = window.setTimeout(tryBegin, 200);
      else begin();
    };
    tryBegin();

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(wait);
      clearTimeout(landT);
      clearTimeout(leaveT);
      ctrls.forEach((c) => c.stop());
    };
  }, [g, reduced, x, y, opacity, scale]);

  // On narrow screens, slide the bubble sideways so it stays inside the window.
  useLayoutEffect(() => {
    const b = bubbleRef.current;
    if (!landed || !b) return;
    const left = x.get() + b.offsetLeft;
    const right = left + b.offsetWidth;
    const pad = 8;
    if (right > window.innerWidth - pad) setShift(window.innerWidth - pad - right);
    else if (left < pad) setShift(pad - left);
  }, [landed, flip, x]);

  return (
    <>
      <p className="sr-only" role="status" aria-live="polite">
        {landed && g ? g.text : ''}
      </p>
      <motion.div
        aria-hidden="true"
        className={`buddy${flip.x ? ' buddy-flip-x' : ''}${flip.y ? ' buddy-flip-y' : ''}`}
        style={{ x, y, opacity, scale }}
      >
        <svg className="buddy-pointer" viewBox="0 0 22 22" width="26" height="26">
          <path className="buddy-rim" d="M4 3.2 17.6 9.4 11.2 11.3 8.9 17.7Z" />
          <path className="buddy-body" d="M4 3.2 17.6 9.4 11.2 11.3 8.9 17.7Z" />
        </svg>
        <AnimatePresence>
          {landed && g && (
            <motion.p
              ref={bubbleRef}
              key={g.id}
              className="buddy-bubble"
              style={{ marginLeft: shift }}
              initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={reduced ? { duration: 0.12 } : { type: 'spring', bounce: 0.2, duration: 0.35 }}
            >
              <Typed text={g.text} instant={!!reduced} />
            </motion.p>
          )}
        </AnimatePresence>
      </motion.div>
    </>
  );
}

/** Types the text a letter at a time over an invisible full copy, so the bubble never resizes. */
function Typed({ text, instant }: { text: string; instant: boolean }) {
  const [shown, setShown] = useState(instant ? text.length : 0);
  useEffect(() => {
    if (instant) return;
    let n = 0;
    const id = window.setInterval(() => {
      n += 1;
      setShown(n);
      if (n >= text.length) clearInterval(id);
    }, TYPE_MS);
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
