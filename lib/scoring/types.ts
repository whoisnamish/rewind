import type { Tag } from '@/lib/schema/case';

/** Everything the player recorded at one decision point. */
export interface DecisionAnswer {
  decisionId: string;
  optionId: string;
  /** 2-3 evidence card ids the player says drove the choice. */
  evidenceIds: string[];
  /** stakeholderId -> optionId -> tag */
  tags: Record<string, Record<string, Tag>>;
  /** 0.50 to 0.95 */
  confidence: number;
  soWhat: string;
  lockedAt: string;
}

/** Ticks from the "so what" self-check: answers objective, specific, actionable. */
export interface SoWhatCheck {
  answersObjective: boolean;
  specific: boolean;
  actionable: boolean;
}

export interface DecisionScore {
  decisionId: string;
  evidence: number;
  incentives: number;
  coherence: number;
  quality: number;
  outcome: number;
  redHerringsPicked: number;
  keyHits: number;
}

export interface CaseScore {
  decisionQuality: number;
  soWhatBonus: number;
  outcomeMatch: number;
  brier: number;
  calibration: CalibrationSummary;
  quadrant: Quadrant;
  decisions: DecisionScore[];
}

export type Quadrant = 'deserved-success' | 'bad-luck' | 'dumb-luck' | 'poetic-justice';

export interface CalibrationSummary {
  /** Average stated confidence, 0-1. */
  meanConfidence: number;
  /** Average hindsight result of the calls, 0-1. */
  meanResult: number;
  /** meanConfidence - meanResult. Positive = overconfident. */
  gap: number;
  label: 'overconfident' | 'underconfident' | 'well calibrated';
  n: number;
}
