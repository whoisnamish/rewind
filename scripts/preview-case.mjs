// Early case checker + readable preview. Usage: node scripts/preview-case.mjs blockbuster
// Becomes the full Zod-based validator once the Next.js app is scaffolded.
import fs from 'node:fs';

const id = process.argv[2];
const c = JSON.parse(fs.readFileSync(`content/cases/${id}.json`, 'utf8'));
const errors = [];

// Partial dates ("2008-03") are treated as the LAST day of the month, so they can never sneak in early.
const toTime = (d) => {
  if (/^\d{4}-\d{2}-\d{2}$/.test(d)) return Date.parse(d + 'T00:00:00Z');
  if (/^\d{4}-\d{2}$/.test(d)) { const [y, m] = d.split('-').map(Number); return Date.UTC(y, m, 0); }
  throw new Error(`Bad date: ${d}`);
};
const src = Object.fromEntries(c.sources.map((s) => [s.id, s]));
const sh = Object.fromEntries(c.stakeholders.map((s) => [s.id, s]));
const evidenceAt = new Map(); // evidence id -> checkpoint index

// --- Checks ---
if (c.brief.text.split(/\s+/).length > 120) errors.push('Brief is over 120 words');
let prev = 0;
c.checkpoints.forEach((cp, i) => {
  const cpT = toTime(cp.date);
  if (cpT < prev) errors.push(`${cp.id}: checkpoints out of order`);
  prev = cpT;
  if (cp.evidence.length < 3 || cp.evidence.length > 6) errors.push(`${cp.id}: needs 3-6 evidence cards`);
  for (const e of cp.evidence) {
    evidenceAt.set(e.id, i);
    if (toTime(e.date) > cpT) errors.push(`LEAK ${e.id} (${e.date}) shown at ${cp.id} (${cp.date})`);
    if (!e.sources?.length) errors.push(`${e.id}: no source`);
    for (const s of e.sources ?? []) {
      if (!src[s]) errors.push(`${e.id}: unknown source ${s}`);
      else if (toTime(src[s].date) > cpT) errors.push(`LEAK source ${s} (${src[s].date}) cited at ${cp.id}`);
    }
  }
  for (const u of cp.stakeholderUpdates) {
    if (toTime(u.date) > cpT) errors.push(`LEAK stakeholder update ${u.stakeholderId} at ${cp.id}`);
    for (const s of u.sources ?? []) if (src[s] && toTime(src[s].date) > cpT) errors.push(`LEAK source ${s} in update at ${cp.id}`);
  }
});
for (const s of c.stakeholders) {
  const introCp = c.checkpoints.find((cp) => toTime(cp.date) >= toTime(s.since));
  if (!introCp) errors.push(`stakeholder ${s.id} never appears`);
}
for (const d of c.decisions) {
  const cpIdx = c.checkpoints.findIndex((cp) => cp.id === d.checkpointId);
  if (cpIdx < 0) errors.push(`${d.id}: unknown checkpoint`);
  if (!d.keyEvidence?.length) errors.push(`${d.id}: missing key evidence`);
  if (!d.incentives?.length) errors.push(`${d.id}: missing incentive key`);
  if (!d.modelSoWhat) errors.push(`${d.id}: missing model so-what`);
  if (d.modelSoWhat.length > 200) errors.push(`${d.id}: so-what over 200 chars`);
  if (d.options.length < 3 || d.options.length > 4) errors.push(`${d.id}: needs 3-4 options`);
  if (d.options.filter((o) => o.actual).length !== 1) errors.push(`${d.id}: exactly one option must be the real one`);
  const visible = (eid) => evidenceAt.has(eid) && evidenceAt.get(eid) <= cpIdx;
  for (const k of d.keyEvidence) if (!visible(k)) errors.push(`${d.id}: key evidence ${k} not visible yet`);
  for (const o of d.options) {
    if (typeof o.outcomeScore !== 'number') errors.push(`${o.id}: no outcome score`);
    for (const k of [...o.supports, ...o.contradicts]) if (!visible(k)) errors.push(`${o.id}: coherence uses ${k}, not visible yet`);
  }
  for (const inc of d.incentives) {
    const s = sh[inc.stakeholderId];
    if (!s) { errors.push(`${d.id}: unknown stakeholder ${inc.stakeholderId}`); continue; }
    if (toTime(s.since) > toTime(c.checkpoints[cpIdx].date)) errors.push(`${d.id}: stakeholder ${s.id} not introduced yet`);
    for (const o of d.options) if (!inc.byOption[o.id]) errors.push(`${d.id}: ${s.id} has no key for ${o.id}`);
  }
}

// --- Preview markdown ---
const fmt = (d) => d;
let md = `# ${c.meta.title}\n\n*${c.meta.company} · ${c.meta.industry} · ${c.meta.era} · ${c.meta.region} · ${c.meta.difficulty} · ~${c.meta.estimatedMinutes} min*\n\n> ${c.meta.hook}\n\n`;
md += `## Brief (${c.brief.date})\n\n${c.brief.text}\n\n**Objective:** ${c.brief.objective}\n\n`;
md += `## Stakeholders\n\n| Who | Role | What they want | Pay | Appears |\n|---|---|---|---|---|\n`;
for (const s of c.stakeholders) md += `| ${s.name} | ${s.role} | ${s.wants} | ${s.pay ?? ''} | ${s.since} |\n`;
c.checkpoints.forEach((cp, i) => {
  md += `\n---\n\n## Checkpoint ${i + 1} of ${c.checkpoints.length}: ${cp.title} (${fmt(cp.date)})\n\n${cp.summary}\n\n`;
  for (const e of cp.evidence) {
    md += `- **${e.headline}** · *${e.kind} · ${e.date}*${e.estimate ? ' · **estimate**' : ''}${e.redHerring ? ' · 🔴 *red herring (hidden from player)*' : ''}\n  ${e.body}${e.stat ? `  \n  Stat: **${e.stat.value}** ${e.stat.label}` : ''}  \n  Source: ${e.sources.map((s) => `[${src[s].title}](${src[s].url})`).join('; ')}\n`;
    if (e.redHerring) md += `  *Why it misleads:* ${e.whyItMisleads}\n`;
  }
  for (const u of cp.stakeholderUpdates) md += `- 👤 **${sh[u.stakeholderId].name}** (${u.date}): ${u.change}\n`;
  const d = c.decisions.find((x) => x.id === cp.decisionId);
  if (d) {
    md += `\n### ⚖️ Decision: ${d.question}\n\n`;
    for (const o of d.options) md += `- **${o.label}**: ${o.detail}  \n  *(author only)* outcome score ${o.outcomeScore}${o.actual ? ' · ✅ what actually happened' : ''} · supports: ${o.supports.join(', ')} · contradicts: ${o.contradicts.join(', ')}\n`;
    md += `\n*Key evidence (author only):* ${d.keyEvidence.join(', ')}\n\n*Incentive key (author only):*\n\n| Stakeholder | ${d.options.map((o) => o.label).join(' | ')} |\n|---|${d.options.map(() => '---').join('|')}|\n`;
    for (const inc of d.incentives) md += `| ${sh[inc.stakeholderId].name} | ${d.options.map((o) => inc.byOption[o.id] + (inc.alsoAccept?.[o.id] ? ` (or ${inc.alsoAccept[o.id].join('/')})` : '')).join(' | ')} |\n`;
    for (const inc of d.incentives.filter((x) => x.note)) md += `\n> ${sh[inc.stakeholderId].name}: ${inc.note}\n`;
    md += `\n*Model "so what":* "${d.modelSoWhat}"\n`;
  }
});
md += `\n---\n\n## ⏪ The Rewind\n\n`;
for (const r of c.rewind.decisionsRevealed) {
  const d = c.decisions.find((x) => x.id === r.decisionId);
  md += `### At decision ${d.id.slice(1)}: they chose "${d.options.find((o) => o.actual).label}"\n\n${r.whatHappened}\n\n**The incentives:** ${r.incentives}\n\n`;
}
md += `### What happened next\n\n`;
for (const t of c.rewind.timeline) md += `- **${t.date} · ${t.title}.** ${t.body} *(${t.sources.map((s) => `[${src[s].publisher}](${src[s].url})`).join(', ')})*\n`;
md += `\n### Missed signals\n\n${c.rewind.missedSignals.map((m) => `- ${m.text}`).join('\n')}\n\n### Lesson\n\n> ${c.rewind.lesson}\n\n## Sources\n\n`;
for (const s of c.sources) md += `- ${s.title}. ${s.publisher}, ${s.date}. ${s.type}. ${s.url}\n`;

fs.mkdirSync('docs/case-previews', { recursive: true });
fs.writeFileSync(`docs/case-previews/${id}.md`, md);
const ev = c.checkpoints.reduce((n, cp) => n + cp.evidence.length, 0);
console.log(`${c.meta.title}: ${c.checkpoints.length} checkpoints, ${ev} evidence cards, ${c.decisions.length} decisions, ${c.sources.length} sources`);
if (errors.length) { console.error('ERRORS:\n' + errors.map((e) => ' - ' + e).join('\n')); process.exit(1); }
console.log('All checks passed, including the no-lookahead rule.');
