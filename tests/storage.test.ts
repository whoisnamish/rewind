// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { encodeShare, decodeShare } from '@/lib/scoring/share';

describe('storage', () => {
  beforeEach(() => {
    vi.resetModules();
    window.localStorage.clear();
  });

  it('saves and resumes progress', async () => {
    const s = await import('@/lib/storage/store');
    s.saveProgress({ caseId: 'x', spoiler: 'no', startedAt: 't', reached: 2, answers: [], finished: false, soWhatChecks: {} });
    expect(s.getProgress('x')?.reached).toBe(2);
  });

  it('survives corrupted data', async () => {
    window.localStorage.setItem('rewind:v1', '{not json');
    const s = await import('@/lib/storage/store');
    expect(s.load().results).toEqual([]);
  });

  it('drops malformed entries instead of crashing', async () => {
    window.localStorage.setItem(
      'rewind:v1',
      JSON.stringify({
        version: 1,
        progress: {
          a: null,
          b: { caseId: 'b' },
          c: { caseId: 'c', spoiler: 'no', startedAt: 't', reached: -3, answers: [], finished: false, soWhatChecks: {} },
          d: { caseId: 'd', spoiler: 'no', startedAt: 't', reached: 1, answers: [null, { decisionId: 'x' }], finished: 'yes', soWhatChecks: null },
        },
        results: [null, 5, { caseId: 'd' }],
      }),
    );
    const s = await import('@/lib/storage/store');
    const data = s.load();
    expect(Object.keys(data.progress)).toEqual(['d']);
    expect(data.progress.d.answers).toEqual([]);
    expect(data.progress.d.finished).toBe(false);
    expect(data.progress.d.soWhatChecks).toEqual({});
    expect(data.results).toEqual([]);
  });

  it('keeps working in memory when localStorage throws', async () => {
    const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    const s = await import('@/lib/storage/store');
    expect(s.storageAvailable()).toBe(false);
    s.saveProgress({ caseId: 'y', spoiler: 'yes', startedAt: 't', reached: 1, answers: [], finished: false, soWhatChecks: {} });
    expect(s.getProgress('y')?.reached).toBe(1);
    spy.mockRestore();
  });

  it('resets everything', async () => {
    const s = await import('@/lib/storage/store');
    s.upsertResult({ attemptId: 'a1', caseId: 'x', spoiler: 'no', completedAt: 't', decisionQuality: 70, outcomeMatch: 40, brier: 0.1, calls: [] });
    s.upsertResult({ attemptId: 'a1', caseId: 'x', spoiler: 'no', completedAt: 't', decisionQuality: 76, outcomeMatch: 40, brier: 0.1, calls: [] });
    expect(s.load().results).toHaveLength(1);
    expect(s.bestQuality('x')).toBe(76);
    s.resetAll();
    expect(s.load().results).toEqual([]);
  });
});

describe('share codes', () => {
  it('round-trips', () => {
    const code = encodeShare({ quality: 72, outcome: 45, brier: 0.183 });
    expect(code).toBe('q72-o45-b18');
    expect(decodeShare(code)).toEqual({ quality: 72, outcome: 45, brier: 0.18 });
  });
  it('rejects junk and out-of-range values', () => {
    expect(decodeShare('hello')).toBeNull();
    expect(decodeShare('q101-o5-b5')).toBeNull();
  });
});
