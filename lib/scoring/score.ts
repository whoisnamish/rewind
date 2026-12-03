import type { Case, Decision } from '@/lib/schema/case';
import { CONFIDENCE, EVIDENCE, SO_WHAT, THRESHOLDS, WEIGHTS } from './weights';
import type { CalibrationSummary, CaseScore, DecisionAnswer, DecisionScore, Quadrant, SoWhatCheck } from './types';

/**
 * Pure scoring functions. No React, no storage, no randomness: the same inputs always
 * give the same scores, which is what makes them testable and explainable.
 */

const clamp = (n: number, lo = 0, hi = 100) => Math.min(hi, Math.max(lo, n));
const round = (n: number) => Math.round(n);

function redHerringIds(c: Case): Set<string> {
  return new Set(c.checkpoints.flatMap((cp) => cp.evidence.filter((e) => e.redHerring).map((e) => e.id)));
}

/**
 * EVIDENCE SCORE (0-100)
 * precision = share of your picks that are key evidence
 * recall    = share of the key evidence you found (capped at how many you're allowed to pick)
 * score     = 100 * (0.6 * precision + 0.4 * recall) - 25 per red herring picked
 */
export function evidenceScore(picked: string[], keyEvidence: string[], redHerrings: Set<string>): number {
  const unique = [...new Set(picked)];
  if (unique.length === 0) return 0;
  const key = new Set(keyEvidence);
  const hits = unique.filter((id) => key.has(id)).length;
  const precision = hits / unique.length;
  const recall = hits / Math.min(key.size, EVIDENCE.maxPicks);
  const herrings = unique.filter((id) => redHerrings.has(id)).length;
  return round(clamp(100 * (EVIDENCE.precisionWeight * precision + EVIDENCE.recallWeight * recall) - EVIDENCE.redHerringPenalty * herrings));
}

/**
 * INCENTIVE SCORE (0-100): share of stakeholder-by-option tags that match the answer key.
 * A tag matches if it equals the key or is in the key's "also accept" list.
 * Only options the player was asked about count (the player tags their chosen option for each person);
 * within those, an untagged person counts as a miss.
 */
export function incentiveScore(tags: DecisionAnswer['tags'], decision: Decision): number {
  let total = 0;
  let correct = 0;
  const asked = decision.options.filter((o) => Object.values(tags).some((byOption) => byOption?.[o.id]));
  for (const inc of decision.incentives) {
    for (const option of asked) {
      total++;
      const given = tags[inc.stakeholderId]?.[option.id];
      if (!given) continue;
      const accepted = [inc.byOption[option.id], ...(inc.alsoAccept?.[option.id] ?? [])];
      if (accepted.includes(given)) correct++;
    }
  }
  return total === 0 ? 0 : round((100 * correct) / total);
}

/**
 * COHERENCE SCORE (0-100): does your option follow from the evidence you said drove it?
 * Each picked card that supports your option counts +1, each that contradicts it counts -1,
 * divided by the number of picks. Negative results floor at 0.
 */
export function coherenceScore(picked: string[], decision: Decision, optionId: string): number {
  const unique = [...new Set(picked)];
  const option = decision.options.find((o) => o.id === optionId);
  if (!option || unique.length === 0) return 0;
  const supports = unique.filter((id) => option.supports.includes(id)).length;
  const contradicts = unique.filter((id) => option.contradicts.includes(id)).length;
  return round(clamp((100 * (supports - contradicts)) / unique.length));
}

export function scoreDecision(c: Case, answer: DecisionAnswer): DecisionScore {
  const decision = c.decisions.find((d) => d.id === answer.decisionId);
  if (!decision) throw new Error(`Unknown decision ${answer.decisionId}`);
  const herrings = redHerringIds(c);
  const evidence = evidenceScore(answer.evidenceIds, decision.keyEvidence, herrings);
  const incentives = incentiveScore(answer.tags, decision);
  const coherence = coherenceScore(answer.evidenceIds, decision, answer.optionId);
  const quality = round(WEIGHTS.evidence * evidence + WEIGHTS.incentives * incentives + WEIGHTS.coherence * coherence);
  const option = decision.options.find((o) => o.id === answer.optionId);
  return {
    decisionId: decision.id,
    evidence,
    incentives,
    coherence,
    quality,
    outcome: option?.outcomeScore ?? 0,
    redHerringsPicked: answer.evidenceIds.filter((id) => herrings.has(id)).length,
    keyHits: answer.evidenceIds.filter((id) => decision.keyEvidence.includes(id)).length,
  };
}

/** Bonus from ticking the "so what" self-check boxes, averaged over decisions. */
export function soWhatBonus(checks: SoWhatCheck[]): number {
  if (checks.length === 0) return 0;
  const ticks = checks.reduce((n, c) => n + Number(c.answersObjective) + Number(c.specific) + Number(c.actionable), 0);
  // Average ticks per decision (0-3) times points per tick: max 3 x 2 = 6 points.
  return round(Math.min(SO_WHAT.maxBonus, (SO_WHAT.pointsPerTick * ticks) / checks.length));
}

/**
 * BRIER SCORE: mean of (confidence - result)^2, where result is the hindsight outcome score / 100.
 * 0 is perfect; 0.25 is what you'd get by always saying 50% on a coin flip.
 */
export function brierScore(points: { confidence: number; result: number }[]): number {
  if (points.length === 0) return 0;
  const sum = points.reduce((s, p) => s + (p.confidence - p.result) ** 2, 0);
  return Math.round((sum / points.length) * 1000) / 1000;
}

export function clampConfidence(c: number): number {
  return Math.min(CONFIDENCE.max, Math.max(CONFIDENCE.min, c));
}

export function calibrationSummary(points: { confidence: number; result: number }[]): CalibrationSummary {
  const n = points.length;
  if (n === 0) return { meanConfidence: 0, meanResult: 0, gap: 0, label: 'well calibrated', n: 0 };
  const meanConfidence = points.reduce((s, p) => s + p.confidence, 0) / n;
  const meanResult = points.reduce((s, p) => s + p.result, 0) / n;
  const gap = meanConfidence - meanResult;
  const label = Math.abs(gap) <= THRESHOLDS.calibratedWithin ? 'well calibrated' : gap > 0 ? 'overconfident' : 'underconfident';
  return { meanConfidence, meanResult, gap, label, n };
}

/** The outcome-bias 2x2. */
export function quadrant(decisionQuality: number, outcomeMatch: number): Quadrant {
  const good = decisionQuality >= THRESHOLDS.goodDecision;
  const lucky = outcomeMatch >= THRESHOLDS.goodOutcome;
  if (good && lucky) return 'deserved-success';
  if (good && !lucky) return 'bad-luck';
  if (!good && lucky) return 'dumb-luck';
  return 'poetic-justice';
}

export function scoreCase(c: Case, answers: DecisionAnswer[], checks: SoWhatCheck[] = []): CaseScore {
  const decisions = answers.map((a) => scoreDecision(c, a));
  const n = Math.max(decisions.length, 1);
  const base = decisions.reduce((s, d) => s + d.quality, 0) / n;
  const bonus = soWhatBonus(checks);
  const decisionQuality = round(clamp(base + bonus));
  const outcomeMatch = round(decisions.reduce((s, d) => s + d.outcome, 0) / n);
  const points = answers.map((a, i) => ({ confidence: clampConfidence(a.confidence), result: decisions[i].outcome / 100 }));
  return {
    decisionQuality,
    soWhatBonus: bonus,
    outcomeMatch,
    brier: brierScore(points),
    calibration: calibrationSummary(points),
    quadrant: quadrant(decisionQuality, outcomeMatch),
    decisions,
  };
}
