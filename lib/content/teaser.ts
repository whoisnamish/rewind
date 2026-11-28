import type { Case } from '@/lib/schema/case';

/** What a case card needs to draw its visual: the opening figure and the checkpoint dates. First checkpoint only, so nothing is spoiled. */
export type CaseTeaser = {
  date: string;
  headline: string;
  stat?: { value: string; label: string };
  timeline: { id: string; date: string; decision: boolean }[];
  decisions: number;
};

export function teaserOf(c: Case): CaseTeaser {
  const first = c.checkpoints[0];
  const e = first.evidence.find((x) => x.stat) ?? first.evidence[0];
  return {
    date: e.date,
    headline: e.headline,
    stat: e.stat,
    timeline: c.checkpoints.map((cp) => ({ id: cp.id, date: cp.date, decision: !!cp.decisionId })),
    decisions: c.decisions.length,
  };
}
