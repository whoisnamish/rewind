'use client';

import { Switch } from '@/components/liquid-glass/controls/Switch';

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
    <span className="shrink-0" title={on ? 'Leave spotlight (Esc)' : 'Spotlight: full screen, no distractions'}>
      <Switch size="sm" label="Spotlight" color="#ffd23f" checked={on} onChange={() => onToggle()} />
    </span>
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
    <span className="shrink-0">
      <Switch
        size="sm"
        label="Haptics"
        color="#ffd23f"
        checked={on}
        onChange={(next) => {
          setHapticsEnabled(next);
          setOnState(next);
          if (next) haptic('select');
        }}
      />
    </span>
  );
}
