/**
 * The guide cursor: a green pointer that glides to one thing on the page and types a short hint.
 *
 * Any client component can call `showGuide({ target, text })`. components/site/GuideCursor.tsx
 * draws it and is mounted once in app/layout.tsx. Or render `<Guide>` (components/site/Guide.tsx)
 * to show one when a component appears.
 */

export type GuideAt = 'end' | 'center' | 'start';

export interface GuideRequest {
  /** The element to point at, or a CSS selector for it. */
  target: Element | string;
  text: string;
  /** How long it stays after landing, in ms. Default 5000. */
  duration?: number;
  /** Which part of the target the tip lands on. Default 'end' (the end of its text). */
  at?: GuideAt;
}

export interface ActiveGuide extends Required<Omit<GuideRequest, 'target'>> {
  id: number;
  el: Element;
}

type Listener = (g: ActiveGuide | null) => void;

let current: ActiveGuide | null = null;
let nextId = 1;
const listeners = new Set<Listener>();

function emit() {
  for (const l of listeners) l(current);
}

/** Returns the guide's id, or 0 if the target wasn't found. */
export function showGuide(req: GuideRequest): number {
  if (typeof document === 'undefined') return 0;
  const el = typeof req.target === 'string' ? document.querySelector(req.target) : req.target;
  if (!el || !req.text) return 0;
  current = { id: nextId++, el, text: req.text, duration: req.duration ?? 5000, at: req.at ?? 'end' };
  emit();
  return current.id;
}

export function hideGuide(id?: number) {
  if (!current || (id !== undefined && current.id !== id)) return;
  current = null;
  emit();
}

export function subscribeGuide(fn: Listener): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** Show a hint only once per browser tab session, keyed by `key`. */
export function seenGuide(key: string): boolean {
  try {
    const k = `rewind:guide:${key}`;
    if (sessionStorage.getItem(k)) return true;
    sessionStorage.setItem(k, '1');
  } catch {
    // Storage blocked: just show it.
  }
  return false;
}
