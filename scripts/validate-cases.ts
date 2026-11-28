// Validates every case file: schema, cross-references and the no-lookahead rule.
// Runs in CI and before every build (see "prebuild" in package.json).
// Usage: npm run validate
import fs from 'node:fs';
import path from 'node:path';
import { Case } from '../lib/schema/case';
import { checkCaseIntegrity } from '../lib/schema/integrity';

const dir = path.join(process.cwd(), 'content/cases');
const files = fs.readdirSync(dir).filter((f) => f.endsWith('.json'));
let failed = 0;

for (const file of files) {
  const raw = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'));
  const parsed = Case.safeParse(raw);
  if (!parsed.success) {
    failed++;
    console.error(`✗ ${file}: schema errors`);
    for (const issue of parsed.error.issues) console.error(`   - ${issue.path.join('.')}: ${issue.message}`);
    continue;
  }
  const errors = checkCaseIntegrity(parsed.data);
  if (`${parsed.data.id}.json` !== file) errors.push(`File name must match case id ("${parsed.data.id}.json")`);
  if (errors.length) {
    failed++;
    console.error(`✗ ${file}`);
    for (const e of errors) console.error(`   - ${e}`);
  } else {
    const c = parsed.data;
    const cards = c.checkpoints.reduce((n, cp) => n + cp.evidence.length, 0);
    console.log(`✓ ${file}: ${c.checkpoints.length} checkpoints, ${cards} evidence cards, ${c.decisions.length} decisions, ${c.sources.length} sources`);
  }
}

if (failed) {
  console.error(`\n${failed} case file(s) failed validation.`);
  process.exit(1);
}
console.log(`\nAll ${files.length} case file(s) passed, including the no-lookahead rule.`);
