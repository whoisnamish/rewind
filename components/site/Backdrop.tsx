'use client';

import { useEffect, useRef } from 'react';

/**
 * The site-wide living background: a faint grid that drifts slowly, a few soft
 * pools of colour, and a spotlight that brightens the grid under the pointer.
 * Everything animates transform/opacity or a CSS variable only, sits behind the
 * content, and goes still under prefers-reduced-motion (see globals.css).
 */
export function Backdrop() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!window.matchMedia('(pointer: fine)').matches) return; // no spotlight on touch
    let frame = 0;
    let x = 0;
    let y = 0;
    const onMove = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        el.style.setProperty('--mx', `${x}px`);
        el.style.setProperty('--my', `${y}px`);
        el.style.setProperty('--spot', '1');
      });
    };
    const onLeave = () => el.style.setProperty('--spot', '0');
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <div ref={ref} className="backdrop" aria-hidden="true">
      <div className="backdrop-glow backdrop-glow-1" />
      <div className="backdrop-glow backdrop-glow-2" />
      <div className="backdrop-glow backdrop-glow-3" />
      <div className="backdrop-grid" />
      <div className="backdrop-grid backdrop-grid-spot" />
    </div>
  );
}
