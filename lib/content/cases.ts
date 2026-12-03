import { Case } from '@/lib/schema/case';
import blockbuster from '@/content/cases/blockbuster.json';
import fujifilm from '@/content/cases/fujifilm.json';
import mckinsey from '@/content/cases/mckinsey-purdue.json';
import dentsu from '@/content/cases/dentsu-tokyo2020.json';
import aol from '@/content/cases/aol-time-warner.json';

/**
 * The case registry. To add a case: drop a JSON file in /content/cases and add it here.
 * Order here is the order shown in the library.
 * Parsing happens at build time, so a malformed case fails the build, not the user.
 */
const raw: unknown[] = [blockbuster, fujifilm, mckinsey, dentsu, aol];

export const cases: Case[] = raw.map((c) => Case.parse(c));

export function getCase(id: string): Case | undefined {
  return cases.find((c) => c.id === id);
}

import { teaserOf, type CaseTeaser } from './teaser';
export { teaserOf, type CaseTeaser };

export type CaseSummary = Pick<Case, 'id' | 'category' | 'meta'> & {
  checkpoints: number;
  decisions: number;
  teaser: CaseTeaser;
};

export function caseSummaries(): CaseSummary[] {
  return cases.map((c) => ({
    id: c.id,
    category: c.category,
    meta: c.meta,
    checkpoints: c.checkpoints.length,
    decisions: c.decisions.length,
    teaser: teaserOf(c),
  }));
}
