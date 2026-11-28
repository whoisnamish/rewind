/**
 * Every number that shapes a score lives here, so the Methodology page and the
 * scoring code can never drift apart (the page imports these same constants).
 */
export const WEIGHTS = {
  /** Share of decision quality from picking the evidence that mattered. */
  evidence: 0.4,
  /** Share from reading stakeholder incentives correctly. */
  incentives: 0.3,
  /** Share from choosing an option that follows from the evidence you picked. */
  coherence: 0.3,
} as const;

export const EVIDENCE = {
  /** Within the evidence score: how much is precision (were your picks key?) vs recall (did you find the key ones?). */
  precisionWeight: 0.6,
  recallWeight: 0.4,
  /** Points deducted (out of 100) per red herring selected. */
  redHerringPenalty: 25,
  minPicks: 2,
  maxPicks: 3,
} as const;

export const SO_WHAT = {
  /** Bonus points added to decision quality, per ticked self-check box, averaged over decisions. Capped at 100 overall. */
  pointsPerTick: 2,
  maxBonus: 6,
  maxLength: 200,
} as const;

export const CONFIDENCE = { min: 0.5, max: 0.95, step: 0.05 } as const;

export const THRESHOLDS = {
  /** Decision quality at or above this counts as a "good decision" in the 2x2. */
  goodDecision: 60,
  /** Outcome match at or above this counts as a "good outcome" in the 2x2. */
  goodOutcome: 50,
  /** Calibration gap (in points) within which you count as well calibrated. */
  calibratedWithin: 0.1,
} as const;
