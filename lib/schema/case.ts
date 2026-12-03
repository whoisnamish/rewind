import { z } from 'zod';

/**
 * The single source of truth for what a case file must contain.
 * Every case in /content/cases is parsed with this schema at build time and in CI.
 * Author-only fields (answer keys, red-herring flags, outcome scores) live in the same
 * file but are never shown in the player until the rewind.
 */

/** "2005-04-01" or "2008-03" (month precision, treated as the last day of the month). */
export const DateString = z
  .string()
  .regex(/^\d{4}-\d{2}(-\d{2})?$/, 'Use YYYY-MM-DD or YYYY-MM');

const Id = z.string().regex(/^[a-z0-9-]+$/, 'Use lowercase letters, numbers and dashes');

export const Source = z.object({
  id: Id,
  title: z.string().min(3),
  publisher: z.string().min(2),
  date: DateString,
  type: z.enum(['primary', 'secondary']),
  url: z.string().url().optional(),
});

export const Stat = z.object({ value: z.string().min(1), label: z.string().min(1) });

export const Evidence = z
  .object({
    id: Id,
    date: DateString,
    kind: z.enum(['financial', 'competitor', 'market', 'event']),
    headline: z.string().min(3).max(90),
    body: z.string().min(10).max(420),
    stat: Stat.optional(),
    estimate: z.boolean().optional(),
    sources: z.array(Id).min(1, 'Every evidence card needs at least one source'),
    redHerring: z.boolean().optional(),
    whyItMisleads: z.string().optional(),
  })
  .refine((e) => !e.redHerring || !!e.whyItMisleads, {
    message: 'Red herrings must explain why they mislead',
  });

export const Stakeholder = z.object({
  id: Id,
  name: z.string().min(2),
  role: z.string().min(2),
  group: z.enum(['executive', 'board', 'shareholder', 'lender', 'employees', 'supplier', 'customers', 'regulator', 'disruptor', 'partner', 'other']),
  wants: z.string().min(5),
  pay: z.string().optional(),
  sources: z.array(Id).min(1),
  /** First date this stakeholder is publicly part of the story. */
  since: DateString,
});

export const StakeholderUpdate = z.object({
  stakeholderId: Id,
  date: DateString,
  change: z.string().min(5),
  sources: z.array(Id).optional(),
});

export const Checkpoint = z.object({
  id: Id,
  date: DateString,
  title: z.string().min(2).max(60),
  summary: z.string().min(5),
  evidence: z.array(Evidence).min(3).max(6),
  stakeholderUpdates: z.array(StakeholderUpdate),
  decisionId: Id.optional(),
  /** Hand-written chapter that tells this checkpoint's facts as a story. Each paragraph cites its sources. */
  story: z.array(z.object({ text: z.string().min(20), sources: z.array(Id).min(1) })).optional(),
});

export const Tag = z.enum(['benefits', 'neutral', 'loses']);
export type Tag = z.infer<typeof Tag>;

export const Option = z.object({
  id: Id,
  label: z.string().min(2).max(40),
  detail: z.string().min(10),
  /** Evidence that makes this option a sensible choice (coherence map). */
  supports: z.array(Id),
  /** Evidence that argues against this option. */
  contradicts: z.array(Id),
  /** 0-100: how well this call held up in hindsight, in the author's reading. */
  outcomeScore: z.number().int().min(0).max(100),
  actual: z.boolean().optional(),
});

export const IncentiveKey = z.object({
  stakeholderId: Id,
  byOption: z.record(z.string(), Tag),
  alsoAccept: z.record(z.string(), z.array(Tag)).optional(),
  note: z.string().optional(),
});

export const Decision = z
  .object({
    id: Id,
    checkpointId: Id,
    question: z.string().min(10),
    options: z.array(Option).min(3).max(4),
    keyEvidence: z.array(Id).min(2),
    incentives: z.array(IncentiveKey).min(2).max(6),
    modelSoWhat: z.string().min(10).max(200),
  })
  .refine((d) => d.options.filter((o) => o.actual).length === 1, {
    message: 'Exactly one option must be marked as what actually happened',
  });

export const Rewind = z.object({
  decisionsRevealed: z.array(
    z.object({ decisionId: Id, whatHappened: z.string().min(10), incentives: z.string().min(10), sources: z.array(Id).min(1) }),
  ),
  timeline: z.array(
    z.object({ date: DateString, title: z.string(), body: z.string(), stat: Stat.optional(), sources: z.array(Id).min(1) }),
  ).min(2),
  missedSignals: z.array(z.object({ evidenceId: Id.optional(), text: z.string().min(10) })).min(1),
  lesson: z.string().min(10).max(320),
});

/**
 * A YouTube video. 'end' videos show after the rewind. 'start' videos show on the brief, so they must be
 * footage from before the case starts (`recorded` on or before the brief date): no spoilers.
 */
export const Video = z.object({
  placement: z.enum(['start', 'end']).default('end'),
  /** When the footage itself is from, if different from the upload date. */
  recorded: DateString.optional(),
  youtubeId: z.string().regex(/^[\w-]{11}$/, 'A YouTube id is 11 letters, digits, - or _'),
  title: z.string().min(1),
  channel: z.string().min(1),
  date: DateString,
  why: z.string().min(1),
});

export const Case = z.object({
  schemaVersion: z.literal(1),
  id: Id,
  category: z.enum(['disruption', 'advisors-dilemma']),
  meta: z.object({
    title: z.string().min(2).max(50),
    company: z.string().min(2),
    industry: z.string().min(2),
    era: z.string().min(4),
    region: z.string().min(2),
    difficulty: z.enum(['introductory', 'intermediate', 'advanced']),
    estimatedMinutes: z.number().int().min(15).max(25),
    hook: z.string().min(10).max(220),
  }),
  brief: z.object({
    date: DateString,
    text: z.string().refine((t) => t.trim().split(/\s+/).length <= 120, 'Brief must be 120 words or fewer'),
    askedBy: z.string().min(2),
    objective: z.string().min(10),
  }),
  stakeholders: z.array(Stakeholder).min(4),
  checkpoints: z.array(Checkpoint).min(4).max(7),
  decisions: z.array(Decision).min(2).max(3),
  rewind: Rewind,
  sources: z.array(Source).min(3),
  videos: z.array(Video).max(4).optional(),
});

export type Case = z.infer<typeof Case>;
export type Evidence = z.infer<typeof Evidence>;
export type Checkpoint = z.infer<typeof Checkpoint>;
export type Decision = z.infer<typeof Decision>;
export type Option = z.infer<typeof Option>;
export type Stakeholder = z.infer<typeof Stakeholder>;
export type Source = z.infer<typeof Source>;
