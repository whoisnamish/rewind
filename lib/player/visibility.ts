import type { Case, Evidence, Stakeholder } from '@/lib/schema/case';
import { dateToTime } from '@/lib/schema/integrity';

/**
 * What the player is allowed to see at a given checkpoint. These are the runtime
 * twin of the validator's no-lookahead rule: even if a case file were wrong,
 * the UI only ever shows what was public by the checkpoint date.
 */

export interface VisibleEvidence extends Evidence {
  checkpointIndex: number;
}

export function evidenceUpTo(c: Case, index: number): VisibleEvidence[] {
  const limit = dateToTime(c.checkpoints[index].date);
  return c.checkpoints
    .slice(0, index + 1)
    .flatMap((cp, i) => cp.evidence.map((e) => ({ ...e, checkpointIndex: i })))
    .filter((e) => dateToTime(e.date) <= limit);
}

export interface StakeholderView extends Stakeholder {
  latestChange?: { date: string; change: string; isNew: boolean };
  isNew: boolean;
}

export function stakeholdersAt(c: Case, index: number): StakeholderView[] {
  const cp = c.checkpoints[index];
  const limit = dateToTime(cp.date);
  const prevLimit = index > 0 ? dateToTime(c.checkpoints[index - 1].date) : -Infinity;
  const updates = c.checkpoints.slice(0, index + 1).flatMap((x) => x.stakeholderUpdates);
  return c.stakeholders
    .filter((s) => dateToTime(s.since) <= limit)
    .map((s) => {
      const mine = updates.filter((u) => u.stakeholderId === s.id && dateToTime(u.date) <= limit).sort((a, b) => dateToTime(a.date) - dateToTime(b.date));
      const last = mine.at(-1);
      return {
        ...s,
        isNew: dateToTime(s.since) > prevLimit && index > 0,
        latestChange: last ? { date: last.date, change: last.change, isNew: dateToTime(last.date) > prevLimit } : undefined,
      };
    });
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** Fixed, locale-independent formatting so server and client always render the same text. */
export function formatDate(d: string, style: 'long' | 'short' | 'month' = 'long'): string {
  const [y, m, day] = d.split('-').map(Number);
  if (style === 'month' || !day) return `${(style === 'short' ? SHORT : MONTHS)[m - 1]} ${y}`;
  return style === 'short' ? `${SHORT[m - 1]} ${day}, ${y}` : `${MONTHS[m - 1]} ${day}, ${y}`;
}

/** Sentence-case a label for display: 'intermediate' -> 'Intermediate'. */
export function cap(s: string): string {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
}
