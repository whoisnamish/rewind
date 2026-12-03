'use client';

import { useEffect } from 'react';
import { hideGuide, seenGuide, showGuide, type GuideAt } from '@/lib/guide';

/**
 * Shows the guide cursor when this renders (or when its text changes).
 * `once` makes it show only once per tab session for that key.
 */
export function Guide({
  target,
  text,
  delay = 700,
  duration,
  at,
  once,
}: {
  target: string;
  text: string | undefined;
  delay?: number;
  duration?: number;
  at?: GuideAt;
  once?: string;
}) {
  useEffect(() => {
    if (!text) return;
    let shownId = 0;
    const t = window.setTimeout(() => {
      if (!document.querySelector(target)) return;
      if (once && seenGuide(once)) return;
      shownId = showGuide({ target, text, duration, at });
    }, delay);
    return () => {
      clearTimeout(t);
      // Leaving the screen that asked for it takes the hint with it.
      if (shownId) hideGuide(shownId);
    };
  }, [target, text, delay, duration, at, once]);
  return null;
}
