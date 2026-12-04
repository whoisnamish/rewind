'use client';

import { AnimatePresence, animate, motion, type AnimationSequence } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { BRAND, MARK_PATHS, MARK_TRANSFORM } from '@/lib/brand';

/**
 * First-visit intro on the home page. One continuous sequence:
 *   1. on black, the six arrows of the mark draw themselves, fill, and the tile settles in behind them
 *   2. "Rewind" tracks in below, and the full logo holds for a beat
 *   2b. first visit only: the logo steps back and three big pages explain Rewind on the same black screen;
 *       each page holds five seconds and moves on by itself, then the logo comes back
 *   3. the tile dissolves, so the home page shows through the hexagon at the centre of the ring,
 *      then the ring zooms past the edges of the screen and the hero rises in behind it.
 *
 * Whether it plays is decided before first paint by INTRO_SCRIPT (lib/intro.ts, run from the root layout): only on "/",
 * once per browser session, and never on a link to a section. Everything that moves is transform or
 * opacity. Click, tap, scroll or any key skips straight to the reveal. Reduced motion gets a short fade.
 */


const EASE_OUT = [0.22, 1, 0.36, 1] as const;
const EASE_IN_OUT = [0.65, 0, 0.35, 1] as const;
const WORD = 'Rewind'.split('');

// The see-through hexagon at the centre of the ring, in tile units (the tile is 48x48).
// Pointy-top like the ring and flush with its inside edge, so no arrow tip hangs over the page.
const HOLE_R = 9.0;
const HOLE = Array.from({ length: 6 }, (_, k) => {
  const a = ((60 * k + 30) * Math.PI) / 180;
  return `${(24 + HOLE_R * Math.cos(a)).toFixed(2)} ${(24 + HOLE_R * Math.sin(a)).toFixed(2)}`;
});
const HOLE_APOTHEM = HOLE_R * Math.cos(Math.PI / 6);
// A big black square with that hexagon cut out (even-odd). Covers any screen at scale 1, and is
// centred on the tile so its box centre (motion scales SVG around fill-box centre) is the logo's centre.
const CURTAIN = `M-600 -600H648V648H-600Z M${HOLE.join(' L')}Z`;

// First-visit welcome, told on the intro's black screen before the zoom into the site.
export const WELCOME_KEY = 'rewind:welcomed';
const SLIDE_MS = 5000;
const SLIDES = [
  { big: 'Welcome to Rewind.', small: '' },
  {
    big: 'Step into real business decisions from history.',
    small: 'Like Blockbuster facing Netflix, or Fujifilm watching film disappear. Every fact is real and dated.',
  },
  {
    big: 'You only see what they knew then.',
    small: 'Read the story, make the call yourself, then we rewind the tape and show you what really happened.',
  },
  { big: 'Ready to jump into the adventure?', small: '' },
];

export function Intro() {
  const [active, setActive] = useState(true);
  const [slide, setSlide] = useState(-1);
  const welcomeDone = useRef<(() => void) | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    if (html.dataset.intro !== 'play') return; // CSS keeps the overlay hidden
    const el = root.current!;
    const q = <T extends Element>(s: string) => el.querySelector(s) as T;
    const qa = (s: string) => Array.from(el.querySelectorAll(s));
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let stopped = false;
    let current: { complete: () => void; stop: () => void } | null = null;
    const timers: number[] = [];
    let skip: () => void = () => {};
    let skipped = false; // once skipped, the build-up and the hold are both cut short
    const wait = (ms: number) =>
      new Promise<void>((resolve) => {
        if (skipped) return resolve();
        const t = window.setTimeout(resolve, ms);
        timers.push(t);
        skip = () => {
          clearTimeout(t);
          resolve();
        };
      });
    const play = (seq: AnimationSequence) => {
      const controls = animate(seq);
      current = controls;
      skip = () => controls.complete();
      return controls.then(() => undefined);
    };

    const reveal = () => {
      html.dataset.intro = 'reveal';
    };
    const finish = () => {
      if (stopped) return;
      html.dataset.intro = 'done';
      setActive(false);
    };

    // Any interaction skips ahead. During the build-up that means jumping to the end of the current
    // step; the reveal itself is short enough to let finish.
    let skipping = false;
    const onInteract = () => {
      if (skipping) return;
      skipping = true;
      skipped = true;
      skip();
      timers.push(window.setTimeout(() => (skipping = false), 50));
    };
    const events = ['pointerdown', 'keydown', 'wheel', 'touchmove'] as const;
    for (const e of events) window.addEventListener(e, onInteract, { passive: true });

    async function run() {
      if (reduced) {
        // The finished logo, a short hold, then a plain cross-fade to the page.
        for (const n of qa('[data-a="tile"], [data-a="navy"], [data-a="char"], [data-a="logo"]')) (n as HTMLElement).style.opacity = '1';
        (q('[data-a="stroke"]') as HTMLElement).style.opacity = '0';
        await wait(700);
        if (stopped) return;
        reveal();
        await play([[el, { opacity: 0 }, { duration: 0.4, ease: 'easeOut' }]]);
        return finish();
      }

      // 1 and 2: draw, fill, settle, wordmark.
      await play([
        [q('[data-a="logo"]'), { opacity: [0, 1], scale: [0.9, 1] }, { duration: 1.5, ease: EASE_OUT, at: 0 }],
        ...qa('[data-a="stroke"] path').map(
          (p, i): AnimationSequence[number] => [p, { strokeDashoffset: [1, 0] }, { duration: 0.75, ease: EASE_IN_OUT, at: 0.1 + i * 0.08 }],
        ),
        [q('[data-a="yellow"]'), { opacity: [0, 1] }, { duration: 0.45, ease: EASE_OUT, at: 0.8 }],
        [q('[data-a="stroke"]'), { opacity: [1, 0] }, { duration: 0.3, ease: EASE_OUT, at: 1.0 }],
        [q('[data-a="tile"]'), { opacity: [0, 1], scale: [0.86, 1] }, { duration: 0.6, ease: EASE_OUT, at: 1.05 }],
        [q('[data-a="navy"]'), { opacity: [0, 1] }, { duration: 0.45, ease: EASE_OUT, at: 1.12 }],
        ...qa('[data-a="char"]').map(
          (c, i): AnimationSequence[number] => [
            c,
            { opacity: [0, 1], x: [`${(i - 2.5) * 0.14}em`, '0em'] },
            { duration: 0.8, ease: EASE_OUT, at: 1.4 + i * 0.035 },
          ],
        ),
      ]);
      if (stopped) return;
      await wait(450); // the hold
      if (stopped) return;

      // 2b: the first-visit welcome, on the same black screen.
      let seen = true;
      try {
        seen = localStorage.getItem(WELCOME_KEY) === '1';
      } catch {
        /* storage blocked: skip the welcome */
      }
      if (!seen) {
        for (const e of events) window.removeEventListener(e, onInteract); // taps now turn pages, not skip
        skipped = false;
        await play([
          [q('[data-a="logo"]'), { opacity: 0, scale: 0.94 }, { duration: 0.5, ease: EASE_OUT, at: 0 }],
          [q('[data-a="word"]'), { opacity: 0, y: -8 }, { duration: 0.4, ease: EASE_OUT, at: 0 }],
        ]);
        if (stopped) return;
        await new Promise<void>((resolve) => {
          welcomeDone.current = resolve;
          setSlide(0);
        });
        if (stopped) return;
        try {
          localStorage.setItem(WELCOME_KEY, '1');
        } catch {
          /* ignore */
        }
        await play([
          [q('[data-a="logo"]'), { opacity: 1, scale: 1 }, { duration: 0.6, ease: EASE_OUT, at: 0.15 }],
          [q('[data-a="word"]'), { opacity: 1, y: 0 }, { duration: 0.5, ease: EASE_OUT, at: 0.25 }],
        ]);
        if (stopped) return;
        await wait(350);
        if (stopped) return;
      }

      // 3: the page appears through the logo.
      el.style.background = 'transparent'; // the curtain path is black too, so nothing changes on screen
      const box = svg.current!.getBoundingClientRect();
      const apothemPx = (HOLE_APOTHEM / 48) * box.width;
      const halfDiagonal = Math.hypot(window.innerWidth, window.innerHeight) / 2;
      const zoom = (halfDiagonal / apothemPx) * 1.08;
      timers.push(window.setTimeout(reveal, 620));
      await play([
        [q('[data-a="word"]'), { opacity: 0, y: -6 }, { duration: 0.35, ease: EASE_OUT, at: 0 }],
        [q('[data-a="navy"]'), { opacity: 0 }, { duration: 0.35, ease: EASE_OUT, at: 0 }],
        [q('[data-a="tile"]'), { opacity: 0, scale: 0.92 }, { duration: 0.45, ease: EASE_OUT, at: 0.05 }],
        [q('[data-a="zoom"]'), { scale: [1, zoom] }, { duration: 1.15, ease: [0.7, 0, 0.25, 1], at: 0.3 }],
        [q('[data-a="logo"]'), { opacity: 0 }, { duration: 0.5, ease: 'easeIn', at: 0.6 }],
        [el, { opacity: 0 }, { duration: 0.3, ease: 'easeOut', at: 1.2 }],
      ]);
      finish();
    }

    run();
    return () => {
      stopped = true;
      current?.stop();
      for (const t of timers) clearTimeout(t);
      for (const e of events) window.removeEventListener(e, onInteract);
    };
  }, []);

  const next = () => {
    if (slide < SLIDES.length - 1) setSlide(slide + 1);
    else {
      setSlide(-1);
      welcomeDone.current?.();
    }
  };

  // Each page holds for five seconds, then moves on by itself.
  useEffect(() => {
    if (slide < 0) return;
    const t = window.setTimeout(() => {
      if (slide < SLIDES.length - 1) setSlide(slide + 1);
      else {
        setSlide(-1);
        welcomeDone.current?.();
      }
    }, SLIDE_MS);
    return () => clearTimeout(t);
  }, [slide]);

  if (!active) return null;

  return (
    <div ref={root} className="intro" aria-hidden={slide < 0}>
      <AnimatePresence mode="wait">
        {slide >= 0 && (
          <WelcomeSlide key={slide} big={SLIDES[slide].big} small={SLIDES[slide].small} onNext={next} />
        )}
      </AnimatePresence>
      <svg ref={svg} className="intro-mark" viewBox="0 0 48 48" overflow="visible">
        <g data-a="zoom" style={{ transformOrigin: 'center' }}>
          <path d={CURTAIN} fill="#000" fillRule="evenodd" />
          <g data-a="logo" style={{ transformOrigin: 'center', opacity: 0 }}>
            <rect data-a="tile" width="48" height="48" rx="11" fill={BRAND.yellow} style={{ transformOrigin: 'center', opacity: 0 }} />
            <g transform={MARK_TRANSFORM}>
              <g data-a="stroke" fill="none" stroke={BRAND.yellow} strokeWidth="0.9" strokeLinejoin="round">
                {MARK_PATHS.map((d) => (
                  <path key={d} d={d} pathLength={1} strokeDasharray="1" strokeDashoffset="1" />
                ))}
              </g>
              <g data-a="yellow" fill={BRAND.yellow} style={{ opacity: 0 }}>
                {MARK_PATHS.map((d) => (
                  <path key={d} d={d} />
                ))}
              </g>
              <g data-a="navy" fill={BRAND.navy} style={{ opacity: 0 }}>
                {MARK_PATHS.map((d) => (
                  <path key={d} d={d} />
                ))}
              </g>
            </g>
          </g>
        </g>
      </svg>
      <p data-a="word" className="intro-word">
        {WORD.map((c, i) => (
          <span key={i} data-a="char" className="inline-block" style={{ opacity: 0 }}>
            {c}
          </span>
        ))}
      </p>
    </div>
  );
}

/**
 * One page of the welcome: big white SF Pro text, centred. Words rise in out of a soft blur,
 * hold, then the whole line lifts away. The parent moves on every few seconds; a tap moves on now.
 */
function WelcomeSlide({ big, small, onNext }: { big: string; small: string; onNext: () => void }) {
  const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const words = big.split(' ');
  const spring = { type: 'spring' as const, bounce: 0, duration: 0.9 };

  return (
    <motion.section
      aria-live="polite"
      className="welcome"
      initial={{ opacity: 1 }}
      animate={{ opacity: 1 }}
      exit={
        reduced
          ? { opacity: 0, transition: { duration: 0.3 } }
          : { opacity: 0, y: -24, filter: 'blur(10px)', transition: { duration: 0.6, ease: EASE_IN_OUT } }
      }
      onClick={onNext}
    >
      <div className="welcome-inner">
        <h1 className="welcome-big">
          {words.map((w, i) => (
            <motion.span
              key={i}
              className="inline-block"
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: '0.35em', filter: 'blur(12px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={reduced ? { duration: 0.4 } : { ...spring, delay: 0.15 + i * 0.08 }}
            >
              {w}
              {i < words.length - 1 ? '\u00a0' : ''}
            </motion.span>
          ))}
        </h1>
        {small && (
          <motion.p
            className="welcome-small"
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 14, filter: 'blur(8px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={reduced ? { duration: 0.4 } : { ...spring, delay: 0.35 + words.length * 0.08 }}
          >
            {small}
          </motion.p>
        )}
      </div>
    </motion.section>
  );
}
