import type { Case } from './case';

/**
 * Rules the schema alone can't express because they compare fields across the file.
 * The most important one is the NO-LOOKAHEAD RULE: nothing dated after a checkpoint
 * (an evidence card, a stakeholder update, or the document it cites) may appear at
 * or before that checkpoint.
 */

/** Month-precision dates count as the LAST day of the month, so they can never appear early. */
export function dateToTime(d: string): number {
  if (/^\d{4}-\d{2}-\d{2}$/.test(d)) return Date.parse(`${d}T00:00:00Z`);
  const [y, m] = d.split('-').map(Number);
  return Date.UTC(y, m, 0);
}

export function checkCaseIntegrity(c: Case): string[] {
  const errors: string[] = [];
  const sources = new Map(c.sources.map((s) => [s.id, s]));
  const stakeholders = new Map(c.stakeholders.map((s) => [s.id, s]));
  const evidenceCheckpoint = new Map<string, number>();
  const ids = new Set<string>();

  const dupe = (kind: string, id: string) => {
    const key = `${kind}:${id}`;
    if (ids.has(key)) errors.push(`Duplicate ${kind} id "${id}"`);
    ids.add(key);
  };
  c.sources.forEach((s) => dupe('source', s.id));
  c.stakeholders.forEach((s) => dupe('stakeholder', s.id));
  c.checkpoints.forEach((cp) => dupe('checkpoint', cp.id));
  c.decisions.forEach((d) => dupe('decision', d.id));

  const citeCheck = (where: string, ids: string[] | undefined, limit: number) => {
    for (const id of ids ?? []) {
      const s = sources.get(id);
      if (!s) errors.push(`${where}: unknown source "${id}"`);
      else if (dateToTime(s.date) > limit)
        errors.push(`LOOKAHEAD: ${where} cites "${id}" published ${s.date}, after the checkpoint`);
    }
  };

  if (dateToTime(c.brief.date) > dateToTime(c.checkpoints[0].date))
    errors.push('Brief is dated after the first checkpoint');
  for (const v of c.videos ?? []) {
    if (v.placement !== 'start') continue;
    if (!v.recorded) errors.push(`Start video "${v.youtubeId}" needs a "recorded" date`);
    else if (dateToTime(v.recorded) > dateToTime(c.brief.date)) errors.push(`LOOKAHEAD: start video "${v.youtubeId}" was recorded after the brief`);
  }

  let previous = -Infinity;
  c.checkpoints.forEach((cp, i) => {
    const t = dateToTime(cp.date);
    if (t < previous) errors.push(`Checkpoint "${cp.id}" is out of date order`);
    previous = t;
    for (const e of cp.evidence) {
      dupe('evidence', e.id);
      evidenceCheckpoint.set(e.id, i);
      if (dateToTime(e.date) > t)
        errors.push(`LOOKAHEAD: evidence "${e.id}" (${e.date}) appears at checkpoint "${cp.id}" (${cp.date})`);
      citeCheck(`evidence "${e.id}"`, e.sources, t);
    }
    for (const u of cp.stakeholderUpdates) {
      if (!stakeholders.has(u.stakeholderId)) errors.push(`Update at "${cp.id}": unknown stakeholder "${u.stakeholderId}"`);
      if (dateToTime(u.date) > t)
        errors.push(`LOOKAHEAD: stakeholder update for "${u.stakeholderId}" (${u.date}) appears at "${cp.id}" (${cp.date})`);
      citeCheck(`update for "${u.stakeholderId}"`, u.sources, t);
    }
    (cp.story ?? []).forEach((para, j) => citeCheck(`story paragraph ${j + 1} at "${cp.id}"`, para.sources, t));
    if (cp.decisionId && !c.decisions.some((d) => d.id === cp.decisionId))
      errors.push(`Checkpoint "${cp.id}" points to unknown decision "${cp.decisionId}"`);
  });

  for (const s of c.stakeholders) {
    // A stakeholder card is first shown at the first checkpoint on or after its "since" date.
    const firstVisible = c.checkpoints.findIndex((cp) => dateToTime(cp.date) >= dateToTime(s.since));
    if (firstVisible < 0) errors.push(`Stakeholder "${s.id}" never becomes visible`);
    else citeCheck(`stakeholder "${s.id}"`, s.sources, dateToTime(c.checkpoints[firstVisible].date));
  }

  for (const d of c.decisions) {
    const cpIndex = c.checkpoints.findIndex((cp) => cp.id === d.checkpointId);
    if (cpIndex < 0) {
      errors.push(`Decision "${d.id}": unknown checkpoint "${d.checkpointId}"`);
      continue;
    }
    const cp = c.checkpoints[cpIndex];
    if (cp.decisionId !== d.id) errors.push(`Decision "${d.id}" and checkpoint "${cp.id}" don't point at each other`);
    const visible = (id: string) => evidenceCheckpoint.has(id) && evidenceCheckpoint.get(id)! <= cpIndex;
    for (const k of d.keyEvidence) {
      if (!visible(k)) errors.push(`LOOKAHEAD: decision "${d.id}" key evidence "${k}" is not visible yet (or doesn't exist)`);
    }
    const optionIds = new Set(d.options.map((o) => o.id));
    for (const o of d.options) {
      dupe('option', o.id);
      for (const k of [...o.supports, ...o.contradicts])
        if (!visible(k)) errors.push(`Option "${o.id}": coherence map uses "${k}", which is not visible yet`);
      if (o.supports.length === 0) errors.push(`Option "${o.id}": coherence map needs at least one supporting card`);
    }
    for (const inc of d.incentives) {
      const s = stakeholders.get(inc.stakeholderId);
      if (!s) {
        errors.push(`Decision "${d.id}": unknown stakeholder "${inc.stakeholderId}"`);
        continue;
      }
      if (dateToTime(s.since) > dateToTime(cp.date))
        errors.push(`LOOKAHEAD: decision "${d.id}" asks about "${s.id}", who isn't in the story until ${s.since}`);
      for (const o of d.options) if (!inc.byOption[o.id]) errors.push(`Decision "${d.id}": no incentive key for "${s.id}" on "${o.id}"`);
      for (const key of [...Object.keys(inc.byOption), ...Object.keys(inc.alsoAccept ?? {})])
        if (!optionIds.has(key)) errors.push(`Decision "${d.id}": incentive key for unknown option "${key}"`);
    }
  }

  const checkpointsWithDecision = c.checkpoints.filter((cp) => cp.decisionId).length;
  if (checkpointsWithDecision !== c.decisions.length) errors.push('Every decision needs exactly one checkpoint');

  for (const r of c.rewind.decisionsRevealed) {
    if (!c.decisions.some((d) => d.id === r.decisionId)) errors.push(`Rewind: unknown decision "${r.decisionId}"`);
    citeCheck(`rewind for "${r.decisionId}"`, r.sources, Infinity);
  }
  if (c.rewind.decisionsRevealed.length !== c.decisions.length) errors.push('Rewind must reveal every decision');
  c.rewind.timeline.forEach((t, i) => citeCheck(`rewind timeline item ${i + 1}`, t.sources, Infinity));
  for (const m of c.rewind.missedSignals)
    if (m.evidenceId && !evidenceCheckpoint.has(m.evidenceId)) errors.push(`Missed signal: unknown evidence "${m.evidenceId}"`);

  c.rewind.timeline.forEach((t) => {
    if (dateToTime(t.date) <= dateToTime(c.checkpoints[0].date))
      errors.push(`Rewind item "${t.title}" is dated before the case starts`);
  });

  return errors;
}
