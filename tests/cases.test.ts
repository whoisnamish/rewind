import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { Case } from '@/lib/schema/case';
import { checkCaseIntegrity } from '@/lib/schema/integrity';
import { cases } from '@/lib/content/cases';

const dir = path.join(process.cwd(), 'content/cases');
const files = fs.readdirSync(dir).filter((f) => f.endsWith('.json'));
const load = (f: string) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));

describe('every case file', () => {
  it('is registered in the case library', () => {
    expect(cases.map((c) => `${c.id}.json`).sort()).toEqual([...files].sort());
  });

  for (const file of files) {
    describe(file, () => {
      const raw = load(file);
      it('matches the schema', () => {
        const parsed = Case.safeParse(raw);
        if (!parsed.success) throw new Error(parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('\n'));
      });
      it('passes every integrity rule, including no-lookahead', () => {
        expect(checkCaseIntegrity(Case.parse(raw))).toEqual([]);
      });
      it('has at least one red herring and a source on every card', () => {
        const c = Case.parse(raw);
        const cards = c.checkpoints.flatMap((cp) => cp.evidence);
        expect(cards.some((e) => e.redHerring)).toBe(true);
        expect(cards.every((e) => e.sources.length > 0)).toBe(true);
      });
    });
  }
});

// The dedicated future-information test: deliberately break a real case and make sure
// the validator notices. If someone weakens the checker, these tests fail.
describe('no-lookahead rule catches leaks', () => {
  const base = () => Case.parse(load(files[0]));

  it('flags evidence dated after its checkpoint', () => {
    const c = base();
    c.checkpoints[0].evidence[0].date = '2099-01-01';
    expect(checkCaseIntegrity(c).some((e) => e.startsWith('LOOKAHEAD: evidence'))).toBe(true);
  });

  it('flags a card citing a document published after its checkpoint', () => {
    const c = base();
    const late = c.sources.reduce((a, b) => (a.date > b.date ? a : b));
    c.checkpoints[0].evidence[0].sources = [late.id];
    expect(checkCaseIntegrity(c).some((e) => e.includes('cites'))).toBe(true);
  });

  it('flags a stakeholder update from the future', () => {
    const c = base();
    c.checkpoints[0].stakeholderUpdates.push({ stakeholderId: c.stakeholders[0].id, date: '2099-01-01', change: 'Time travel' });
    expect(checkCaseIntegrity(c).some((e) => e.startsWith('LOOKAHEAD: stakeholder update'))).toBe(true);
  });

  it('flags key evidence that only appears at a later checkpoint', () => {
    const c = base();
    const later = c.checkpoints.at(-1)!.evidence[0].id;
    c.decisions[0].keyEvidence.push(later);
    expect(checkCaseIntegrity(c).some((e) => e.includes('key evidence'))).toBe(true);
  });

  it('flags a decision that asks about a stakeholder not yet in the story', () => {
    const c = base();
    const lastJoiner = c.stakeholders.reduce((a, b) => (a.since > b.since ? a : b));
    const d = c.decisions[0];
    d.incentives.push({ stakeholderId: lastJoiner.id, byOption: Object.fromEntries(d.options.map((o) => [o.id, 'neutral'])) });
    expect(checkCaseIntegrity(c).some((e) => e.includes("isn't in the story"))).toBe(true);
  });

  it('flags checkpoints out of order', () => {
    const c = base();
    c.checkpoints[1].date = '1990-01-01';
    expect(checkCaseIntegrity(c).some((e) => e.includes('out of date order'))).toBe(true);
  });
});

describe('schema rejects incomplete cases', () => {
  it('rejects a decision with no model so-what', () => {
    const raw = load(files[0]);
    delete raw.decisions[0].modelSoWhat;
    expect(Case.safeParse(raw).success).toBe(false);
  });
  it('rejects an evidence card with no source', () => {
    const raw = load(files[0]);
    raw.checkpoints[0].evidence[0].sources = [];
    expect(Case.safeParse(raw).success).toBe(false);
  });
  it('rejects missing metadata', () => {
    const raw = load(files[0]);
    delete raw.meta.region;
    expect(Case.safeParse(raw).success).toBe(false);
  });
  it('rejects a decision with no answer key', () => {
    const raw = load(files[0]);
    raw.decisions[0].incentives = [];
    expect(Case.safeParse(raw).success).toBe(false);
  });
  it('rejects a decision with two "actual" options', () => {
    const raw = load(files[0]);
    raw.decisions[0].options.forEach((o: { actual?: boolean }) => (o.actual = true));
    expect(Case.safeParse(raw).success).toBe(false);
  });
});

describe('case id list', () => {
  it('matches the registry', async () => {
    const { CASE_IDS } = await import('@/lib/content/ids');
    const { cases } = await import('@/lib/content/cases');
    expect([...CASE_IDS].sort()).toEqual(cases.map((c) => c.id).sort());
  });
});
