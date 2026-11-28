/**
 * Share links carry only three numbers, no personal data:
 *   /share/<caseId>/<code> where code = "q72-o45-b18" (quality, outcome, brier x100).
 * Readable on purpose: anyone can see exactly what's being shared.
 */
export interface SharedResult {
  quality: number;
  outcome: number;
  brier: number;
}

export function encodeShare(r: SharedResult): string {
  const b = Math.round(Math.min(1, Math.max(0, r.brier)) * 100);
  return `q${clampInt(r.quality)}-o${clampInt(r.outcome)}-b${b}`;
}

export function decodeShare(code: string): SharedResult | null {
  const m = /^q(\d{1,3})-o(\d{1,3})-b(\d{1,3})$/.exec(code);
  if (!m) return null;
  const [q, o, b] = m.slice(1).map(Number);
  if (q > 100 || o > 100 || b > 100) return null;
  return { quality: q, outcome: o, brier: b / 100 };
}

function clampInt(n: number): number {
  return Math.round(Math.min(100, Math.max(0, n)));
}
