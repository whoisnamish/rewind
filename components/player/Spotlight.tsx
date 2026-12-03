'use client';

import { useEffect, useState } from 'react';
import { haptic, hapticsEnabled, setHapticsEnabled } from '@/lib/haptics';

/**
 * Spotlight mode: the case goes full screen, the site header, footer and floating figures go away,
 * and the room dims so only the case is lit. Esc (or the button) leaves.
 * Where full screen isn't allowed (iPhone Safari), it still hides the chrome and dims the page.
 */
export function useSpotlight() {
  const [on, setOn] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (on) root.dataset.spotlight = 'on';
    else delete root.dataset.spotlight;
    return () => {
      delete root.dataset.spotlight;
    };
  }, [on]);

  // Leaving full screen with Esc or the browser's own control also leaves spotlight.
  useEffect(() => {
    const onChange = () => {
      if (!document.fullscreenElement) setOn(false);
    };
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  // Without real full screen, Esc still needs to work.
  useEffect(() => {
    if (!on) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !document.fullscreenElement) setOn(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [on]);

  const toggle = async () => {
    haptic('select');
    if (on) {
      if (document.fullscreenElement) await document.exitFullscreen().catch(() => {});
      setOn(false);
      return;
    }
    setOn(true);
    await document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }).catch(() => {});
  };

  return { on, toggle };
}

export function SpotlightButton({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={on}
      title={on ? 'Leave spotlight (Esc)' : 'Spotlight: full screen, no distractions'}
      className="pressable t-caption inline-flex min-h-8 shrink-0 items-center gap-1.5 rounded-full bg-surface-2 px-3 font-semibold"
    >
      <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        {on ? <path d="M6 2v4H2M10 2v4h4M6 14v-4H2M10 14v-4h4" /> : <path d="M2 6V2h4M14 6V2h-4M2 10v4h4M14 10v4h-4" />}
      </svg>
      {on ? 'Exit spotlight' : 'Spotlight'}
    </button>
  );
}

/** A small switch for haptics, shown only on touch devices. */
export function HapticsSwitch() {
  const [show, setShow] = useState(false);
  const [on, setOnState] = useState(true);
  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect -- read device and saved choice after mount */
    setShow(window.matchMedia('(pointer: coarse)').matches);
    setOnState(hapticsEnabled());
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);
  if (!show) return null;
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={() => {
        setHapticsEnabled(!on);
        setOnState(!on);
        if (!on) haptic('select');
      }}
      className="pressable t-caption inline-flex min-h-8 shrink-0 items-center rounded-full bg-surface-2 px-3 font-semibold"
    >
      Haptics {on ? 'on' : 'off'}
    </button>
  );
}
