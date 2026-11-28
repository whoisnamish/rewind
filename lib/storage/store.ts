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
  return !!x && typeof x === 'object' && (x as StoreData).version === 1 && typeof (x as StoreData).progress === 'object' && Array.isArray((x as StoreData).results);
}

export function load(): StoreData {
  if (typeof window === 'undefined' || !storageAvailable()) return memory;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return empty();
    const parsed = JSON.parse(raw);
    return isStoreData(parsed) ? parsed : empty();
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
