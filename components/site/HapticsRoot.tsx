'use client';

import { useEffect } from 'react';
import { haptic } from '@/lib/haptics';

/** A light tap on every pressable button or link, on phones. Bigger moments fire their own haptics. */
export function HapticsRoot() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = e.target instanceof Element ? e.target.closest('.pressable, [role="radio"], [role="tab"]') : null;
      if (el && !el.hasAttribute('data-no-haptic')) haptic('tap');
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, []);
  return null;
}
