import type { DecisionAnswer, SoWhatCheck } from '@/lib/scoring/types';

/**
 * Safe localStorage wrapper. Every read and write is wrapped in try/catch, because
 * localStorage can be missing (private mode, some embedded browsers), full, or hold
 * corrupted data. If it fails, the app keeps working in memory and simply doesn't save.
 */

export type SpoilerAnswer = 'yes' | 'roughly' | 'no';

export interface CaseProgress {
  caseId: string;
  spoiler: SpoilerAnswer;
  startedAt: string;
  /** Furthest checkpoint index revealed (0-based). Never goes backwards. */
  reached: number;
  answers: DecisionAnswer[];
  /** Set once every decision is locked and the rewind has been reached. */
  finished: boolean;
  soWhatChecks: Record<string, SoWhatCheck>;
  /** Unsaved work on the current decision, so a refresh mid-decision loses nothing. */
  draft?: DecisionDraft;
}

export interface DecisionDraft {
  decisionId: string;
  step: number;
  tags: DecisionAnswer['tags'];
  optionId?: string;
  evidenceIds: string[];
  confidence: number;
  soWhat: string;
}

export interface CompletedResult {
  /** Same as the attempt's startedAt, so re-scoring (e.g. so-what ticks) updates rather than duplicates. */
  attemptId: string;
  caseId: string;
  spoiler: SpoilerAnswer;
  completedAt: string;
  decisionQuality: number;
  outcomeMatch: number;
  brier: number;
  /** (confidence, result) pairs for long-run calibration. */
  calls: { confidence: number; result: number }[];
}

export interface StoreData {
  version: 1;
  progress: Record<string, CaseProgress>;
  results: CompletedResult[];
}

const KEY = 'rewind:v1';
const empty = (): StoreData => ({ version: 1, progress: {}, results: [] });

let memory: StoreData = empty();
let available: boolean | null = null;

export function storageAvailable(): boolean {
  if (available !== null) return available;
  try {
    const probe = '__rewind_probe__';
    window.localStorage.setItem(probe, '1');
    window.localStorage.removeItem(probe);
    available = true;
  } catch {
    available = false;
  }
  return available;
}

function isStoreData(x: unknown): x is StoreData {
  return !!x && typeof x === 'object' && (x as StoreData).version === 1 && !!(x as StoreData).progress && typeof (x as StoreData).progress === 'object' && Array.isArray((x as StoreData).results);
}

const obj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x);
const isAnswer = (a: unknown): a is DecisionAnswer =>
  obj(a) && typeof a.decisionId === 'string' && typeof a.optionId === 'string' && Array.isArray(a.evidenceIds) && obj(a.tags) && typeof a.confidence === 'number' && typeof a.soWhat === 'string';

/**
 * Saved data is user-editable and can be half-written by an old version, so every entry is
 * checked before the app trusts it. Broken entries are dropped instead of crashing a page.
 */
function sanitize(data: StoreData): StoreData {
  const progress: Record<string, CaseProgress> = {};
  for (const [id, p] of Object.entries(data.progress)) {
    if (!obj(p) || p.caseId !== id || !Number.isInteger(p.reached) || (p.reached as number) < 0 || !Array.isArray(p.answers)) continue;
    if (!['yes', 'roughly', 'no'].includes(p.spoiler as string)) continue;
    progress[id] = {
      ...(p as unknown as CaseProgress),
      answers: p.answers.filter(isAnswer),
      finished: p.finished === true,
      soWhatChecks: obj(p.soWhatChecks) ? (p.soWhatChecks as CaseProgress['soWhatChecks']) : {},
      startedAt: typeof p.startedAt === 'string' ? p.startedAt : new Date(0).toISOString(),
    };
  }
  const results = data.results.filter(
    (r): r is CompletedResult =>
      obj(r) && typeof r.caseId === 'string' && typeof r.attemptId === 'string' && typeof r.completedAt === 'string' &&
      [r.decisionQuality, r.outcomeMatch, r.brier].every((n) => typeof n === 'number' && Number.isFinite(n)) && Array.isArray(r.calls),
  );
  return { version: 1, progress, results };
}

export function load(): StoreData {
  if (typeof window === 'undefined' || !storageAvailable()) return memory;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return empty();
    const parsed = JSON.parse(raw);
    return isStoreData(parsed) ? sanitize(parsed) : empty();
  } catch {
    return memory;
  }
}

function save(data: StoreData): void {
  memory = data;
  if (typeof window === 'undefined' || !storageAvailable()) return emit();
  try {
    window.localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    // Quota exceeded or blocked: keep going in memory.
  }
  emit();
}

const listeners = new Set<() => void>();
function emit() {
  for (const l of listeners) l();
}
// Another tab saved: tell this tab's views so they show the same progress.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === KEY || e.key === null) emit();
  });
}

export function subscribe(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function getProgress(caseId: string): CaseProgress | undefined {
  return load().progress[caseId];
}

export function saveProgress(p: CaseProgress): void {
  const data = load();
  data.progress[p.caseId] = p;
  save(data);
}

export function clearProgress(caseId: string): void {
  const data = load();
  delete data.progress[caseId];
  save(data);
}

/** Insert or replace the result for this attempt. */
export function upsertResult(r: CompletedResult): void {
  const data = load();
  const i = data.results.findIndex((x) => x.attemptId === r.attemptId && x.caseId === r.caseId);
  if (i >= 0) data.results[i] = r;
  else data.results.push(r);
  save(data);
}

export function bestQuality(caseId: string): number | undefined {
  const scores = load().results.filter((r) => r.caseId === caseId).map((r) => r.decisionQuality);
  return scores.length ? Math.max(...scores) : undefined;
}

/** Everything saved, as a file's text, so a player can keep a copy outside the browser. */
export function exportData(): string {
  return JSON.stringify(load(), null, 2);
}

/** Load a file made by exportData. Returns false (and changes nothing) if it isn't one. */
export function importData(text: string): boolean {
  try {
    const parsed = JSON.parse(text);
    if (!isStoreData(parsed)) return false;
    save(sanitize(parsed));
    return true;
  } catch {
    return false;
  }
}

export function resetAll(): void {
  memory = empty();
  if (typeof window !== 'undefined' && storageAvailable()) {
    try {
      window.localStorage.removeItem(KEY);
    } catch {
      /* ignore */
    }
  }
  emit();
}
