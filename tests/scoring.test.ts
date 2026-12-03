import { describe, expect, it } from 'vitest';
import {
  brierScore,
  calibrationSummary,
  coherenceScore,
  evidenceScore,
  incentiveScore,
  quadrant,
  scoreCase,
  scoreDecision,
  soWhatBonus,
} from '@/lib/scoring/score';
import type { Case, Decision } from '@/lib/schema/case';
import type { DecisionAnswer } from '@/lib/scoring/types';
import { cases } from '@/lib/content/cases';

// A tiny hand-made decision so every expected number can be checked by hand.
const decision: Decision = {
  id: 'd1',
  checkpointId: 'cp1',
  question: 'What should the company do next?',
  options: [
    { id: 'a', label: 'Invest', detail: 'Invest in the new thing.', supports: ['k1', 'k2'], contradicts: ['k3'], outcomeScore: 80, actual: true },
    { id: 'b', label: 'Harvest', detail: 'Harvest the old thing.', supports: ['k3'], contradicts: ['k1', 'k2'], outcomeScore: 20 },
    { id: 'c', label: 'Wait', detail: 'Wait and see for a year.', supports: ['n1'], contradicts: [], outcomeScore: 40 },
  ],
  keyEvidence: ['k1', 'k2', 'k3'],
  incentives: [
    { stakeholderId: 'ceo', byOption: { a: 'benefits', b: 'loses', c: 'neutral' }, alsoAccept: { c: ['loses'] } },
    { stakeholderId: 'bank', byOption: { a: 'loses', b: 'benefits', c: 'neutral' } },
  ],
  modelSoWhat: 'Invest now because the evidence says so.',
};
const herrings = new Set(['rh1', 'rh2']);

describe('evidenceScore', () => {
  it('is 0 when no evidence is selected', () => {
    expect(evidenceScore([], decision.keyEvidence, herrings)).toBe(0);
  });
  it('is 100 when every pick is key and all key cards are found', () => {
    expect(evidenceScore(['k1', 'k2', 'k3'], decision.keyEvidence, herrings)).toBe(100);
  });
  it('gives partial credit: 2 key picks out of 3 key cards', () => {
    // precision 1, recall 2/3 -> 100 * (0.6 + 0.4 * 0.667) = 87
    expect(evidenceScore(['k1', 'k2'], decision.keyEvidence, herrings)).toBe(87);
  });
  it('penalises red herrings', () => {
    // precision 1/2, recall 1/3 -> 43.3, minus 25 -> 18
    expect(evidenceScore(['k1', 'rh1'], decision.keyEvidence, herrings)).toBe(18);
  });
  it('floors at 0 when all picks are red herrings', () => {
    expect(evidenceScore(['rh1', 'rh2'], decision.keyEvidence, herrings)).toBe(0);
  });
  it('ignores duplicate picks', () => {
    expect(evidenceScore(['k1', 'k1', 'k2'], decision.keyEvidence, herrings)).toBe(87);
  });
  it('caps recall at the 3-pick limit when a decision has 4 key cards', () => {
    expect(evidenceScore(['k1', 'k2', 'k3'], ['k1', 'k2', 'k3', 'k4'], herrings)).toBe(100);
  });
});

describe('incentiveScore', () => {
  it('is 100 when every tag matches the key', () => {
    const tags = { ceo: { a: 'benefits', b: 'loses', c: 'neutral' }, bank: { a: 'loses', b: 'benefits', c: 'neutral' } } as const;
    expect(incentiveScore(tags, decision)).toBe(100);
  });
  it('accepts "also accept" answers', () => {
    const tags = { ceo: { a: 'benefits', b: 'loses', c: 'loses' }, bank: { a: 'loses', b: 'benefits', c: 'neutral' } } as const;
    expect(incentiveScore(tags, decision)).toBe(100);
  });
  it('only scores the options the player was asked about', () => {
    expect(incentiveScore({ ceo: { a: 'benefits' }, bank: { a: 'loses' } }, decision)).toBe(100); // 2 of 2
  });
  it('counts an untagged person on an asked option as a miss', () => {
    expect(incentiveScore({ ceo: { a: 'benefits' } }, decision)).toBe(50); // 1 of 2
  });
  it('is 0 with no tags at all', () => {
    expect(incentiveScore({}, decision)).toBe(0);
  });
});

describe('coherenceScore', () => {
  it('is 100 when every pick supports the chosen option', () => {
    expect(coherenceScore(['k1', 'k2'], decision, 'a')).toBe(100);
  });
  it('nets supporting against contradicting picks', () => {
    // a: k1 +1, k3 -1, n1 0 -> 0
    expect(coherenceScore(['k1', 'k3', 'n1'], decision, 'a')).toBe(0);
  });
  it('floors at 0 when picks argue against the choice', () => {
    expect(coherenceScore(['k1', 'k2'], decision, 'b')).toBe(0);
  });
  it('is 0 with no evidence or an unknown option', () => {
    expect(coherenceScore([], decision, 'a')).toBe(0);
    expect(coherenceScore(['k1'], decision, 'zzz')).toBe(0);
  });
});

describe('brierScore and calibration', () => {
  it('is 0 for perfect confidence', () => {
    expect(brierScore([{ confidence: 0.9, result: 0.9 }])).toBe(0);
  });
  it('punishes 95% confidence on a bad call more than 50%', () => {
    const bold = brierScore([{ confidence: 0.95, result: 0.2 }]);
    const humble = brierScore([{ confidence: 0.5, result: 0.2 }]);
    expect(bold).toBeCloseTo(0.5625, 3);
    expect(humble).toBeCloseTo(0.09, 3);
    expect(bold).toBeGreaterThan(humble);
  });
  it('rewards 95% confidence on a great call over 50%', () => {
    expect(brierScore([{ confidence: 0.95, result: 1 }])).toBeLessThan(brierScore([{ confidence: 0.5, result: 1 }]));
  });
  it('is 0 with no calls', () => {
    expect(brierScore([])).toBe(0);
  });
  it('labels over- and under-confidence', () => {
    expect(calibrationSummary([{ confidence: 0.9, result: 0.3 }]).label).toBe('overconfident');
    expect(calibrationSummary([{ confidence: 0.5, result: 0.9 }]).label).toBe('underconfident');
    expect(calibrationSummary([{ confidence: 0.7, result: 0.75 }]).label).toBe('well calibrated');
    expect(calibrationSummary([]).n).toBe(0);
  });
});

describe('quadrant (outcome bias 2x2)', () => {
  it('places each combination', () => {
    expect(quadrant(80, 80)).toBe('deserved-success');
    expect(quadrant(80, 20)).toBe('bad-luck');
    expect(quadrant(30, 80)).toBe('dumb-luck');
    expect(quadrant(30, 20)).toBe('poetic-justice');
  });
  it('uses inclusive thresholds', () => {
    expect(quadrant(60, 50)).toBe('deserved-success');
    expect(quadrant(59, 49)).toBe('poetic-justice');
  });
});

describe('soWhatBonus', () => {
  it('is 0 with nothing ticked or no checks', () => {
    expect(soWhatBonus([])).toBe(0);
    expect(soWhatBonus([{ answersObjective: false, specific: false, actionable: false }])).toBe(0);
  });
  it('maxes at 6 points', () => {
    expect(soWhatBonus([{ answersObjective: true, specific: true, actionable: true }])).toBe(6);
  });
  it('averages across decisions', () => {
    expect(
      soWhatBonus([
        { answersObjective: true, specific: true, actionable: true },
        { answersObjective: false, specific: false, actionable: false },
      ]),
    ).toBe(3);
  });
});

describe('scoring a real case end to end', () => {
  const c = cases.find((x) => x.id === 'blockbuster') as Case;

  function perfectAnswer(d: Decision, optionId: string): DecisionAnswer {
    const tags: DecisionAnswer['tags'] = {};
    for (const inc of d.incentives) tags[inc.stakeholderId] = { ...inc.byOption };
    const option = d.options.find((o) => o.id === optionId)!;
    // Pick key evidence that also supports the option, so coherence is high.
    const picks = d.keyEvidence.filter((k) => option.supports.includes(k)).slice(0, 3);
    return { decisionId: d.id, optionId, evidenceIds: picks.length >= 2 ? picks : d.keyEvidence.slice(0, 3), tags, confidence: 0.8, soWhat: 'x', lockedAt: '' };
  }

  it('separates decision quality from outcome', () => {
    // Choose what the company actually did every time, with sound reasoning.
    const answers = c.decisions.map((d) => perfectAnswer(d, d.options.find((o) => o.actual)!.id));
    const s = scoreCase(c, answers);
    expect(s.decisions).toHaveLength(c.decisions.length);
    expect(s.decisionQuality).toBeGreaterThan(0);
    expect(s.outcomeMatch).toBeGreaterThanOrEqual(0);
    expect(s.outcomeMatch).toBeLessThanOrEqual(100);
  });

  it('gives a careless answer a low decision quality', () => {
    const d = c.decisions[0];
    const herring = c.checkpoints.flatMap((cp) => cp.evidence).find((e) => e.redHerring)!;
    const sloppy: DecisionAnswer = { decisionId: d.id, optionId: d.options[0].id, evidenceIds: [herring.id], tags: {}, confidence: 0.95, soWhat: '', lockedAt: '' };
    expect(scoreDecision(c, sloppy).quality).toBeLessThan(20);
  });

  it('rejects unknown decisions', () => {
    expect(() => scoreDecision(c, { decisionId: 'nope', optionId: 'x', evidenceIds: [], tags: {}, confidence: 0.5, soWhat: '', lockedAt: '' })).toThrow();
  });
});
