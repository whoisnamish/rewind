/**
 * Small haptic taps on phones. Free and local: no library.
 *
 * Android and most mobile browsers: the Vibration API.
 * iPhone (Safari 18+): no Vibration API, but toggling a native `<input type="checkbox" switch>`
 * plays the system tick, so we click a hidden one.
 * Desktop: nothing happens. People can turn haptics off (stored in this browser).
 */

export type Haptic = 'tap' | 'select' | 'success' | 'warning';

const PATTERNS: Record<Haptic, number | number[]> = {
  tap: 8,
  select: 12,
  success: [14, 50, 24],
  warning: [30, 60, 30],
};

const KEY = 'rewind:haptics';
let iosLabel: HTMLLabelElement | null = null;

export function hapticsEnabled(): boolean {
  try {
    return localStorage.getItem(KEY) !== 'off';
  } catch {
    return true;
  }
}

export function setHapticsEnabled(on: boolean) {
  try {
    localStorage.setItem(KEY, on ? 'on' : 'off');
  } catch {
    // Storage blocked: the choice lasts for this page only.
  }
}

function iosTick() {
  if (!iosLabel) {
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.setAttribute('switch', '');
    input.id = 'haptic-switch';
    iosLabel = document.createElement('label');
    iosLabel.htmlFor = input.id;
    for (const el of [input, iosLabel]) {
      el.setAttribute('aria-hidden', 'true');
      el.tabIndex = -1;
      el.style.cssText = 'position:fixed;width:1px;height:1px;opacity:0;pointer-events:none;left:-99px';
    }
    document.body.append(input, iosLabel);
  }
  iosLabel.click();
}

/** Fire a haptic. Only works inside a tap or click, which is when browsers allow it. */
export function haptic(kind: Haptic = 'tap') {
  if (typeof window === 'undefined' || !hapticsEnabled()) return;
  if (!window.matchMedia('(pointer: coarse)').matches) return;
  if (typeof navigator.vibrate === 'function') {
    navigator.vibrate(PATTERNS[kind]);
    return;
  }
  iosTick();
  // A second tick reads as a "success" double-tap.
  if (kind === 'success' || kind === 'warning') window.setTimeout(iosTick, 90);
}
