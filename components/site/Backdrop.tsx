'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';

/**
 * The site-wide background: slow pools of colour plus real figures from the
 * cases drifting at the edges. How visible the figures are depends on the page:
 * strongest on the home page, faint where you need to read or decide.
 * Only transform and opacity animate, and everything goes still under
 * prefers-reduced-motion (see globals.css).
 */

/** left %, top %, tilt, drift and duration. Mostly near the edges so text stays clear. */
const SPOTS = [
  { x: 9, y: 22, r: -6, dx: 26, dy: -46, dur: 17 },
  { x: 86, y: 18, r: 8, dx: -30, dy: -38, dur: 21, box: true },
  { x: 11, y: 58, r: 4, dx: 34, dy: -52, dur: 19, box: true },
  { x: 88, y: 50, r: -5, dx: -24, dy: -44, dur: 15 },
  { x: 16, y: 86, r: 7, dx: 28, dy: -36, dur: 23 },
  { x: 80, y: 84, r: -8, dx: -34, dy: -48, dur: 18, box: true },
  { x: 26, y: 38, r: -3, dx: 22, dy: -30, dur: 25, wide: true },
  { x: 72, y: 34, r: 5, dx: -20, dy: -34, dur: 20, wide: true },
  { x: 7, y: 40, r: 9, dx: 30, dy: -40, dur: 22 },
  { x: 91, y: 72, r: -4, dx: -26, dy: -42, dur: 16, box: true },
  { x: 34, y: 92, r: 3, dx: 18, dy: -34, dur: 24, wide: true },
  { x: 62, y: 8, r: -7, dx: -22, dy: 30, dur: 19, wide: true },
];

function levelFor(path: string) {
  if (path === '/') return 1;
  if (path === '/cases' || path === '/record') return 0.55;
  if (path.startsWith('/cases/') || path.startsWith('/share/')) return 0; // reading and deciding: nothing behind the text
  return 0.3; // methodology, about, disclaimer
}

export function Backdrop({ figures }: { figures: string[] }) {
  const pathname = usePathname();
  const ref = useRef<HTMLDivElement>(null);

  // On the home page the figures fade back as you scroll past the hero.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (pathname !== '/') {
      el.style.removeProperty('--fig-scroll');
      return;
    }
    let frame = 0;
    const update = () => {
      frame = 0;
      const t = Math.min(1, window.scrollY / window.innerHeight);
      el.style.setProperty('--fig-scroll', String(1 - t * 0.55));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
    };
  }, [pathname]);

  return (
    <div className="backdrop" aria-hidden="true">
      <div className="backdrop-glow backdrop-glow-1" />
      <div className="backdrop-glow backdrop-glow-2" />
      <div className="backdrop-glow backdrop-glow-3" />
      <div ref={ref} className="figures hidden md:block" style={{ ['--fig' as string]: levelFor(pathname) }}>
        {SPOTS.map((p, i) => {
          const f = figures[i]; // never repeat a figure; spare spots stay empty
          if (!f) return null;
          return (
            <span key={i} className={`absolute ${p.wide ? 'hidden xl:block' : ''}`} style={{ left: `${p.x}%`, top: `${p.y}%` }}>
              <span
                className={`figure tabular block font-mono text-[clamp(1.35rem,2.4vw,2.25rem)] font-semibold whitespace-nowrap text-label-3/50 ${p.box ? 'rounded-lg border-2 border-label-3/30 px-2.5 py-1' : ''}`}
                style={{ ['--r' as string]: `${p.r}deg`, ['--dx' as string]: `${p.dx}px`, ['--dy' as string]: `${p.dy}px`, ['--dur' as string]: `${p.dur}s`, ['--d' as string]: i * 2.3 }}
              >
                {f}
              </span>
            </span>
          );
        })}
      </div>
    </div>
  );
}
