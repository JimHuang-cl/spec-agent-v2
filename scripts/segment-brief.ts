// Write the brief of one run segment: the one text its agent reads instead of the skill, run.md, the product profile,
// the whole knowledge brief and the whole run plan (2026-12-14; what it holds and how it is cut: lib/segment-brief.ts;
// the rule: spec-agent-v2/references/run.md › *What a segment does*). The orchestrator runs it before it starts each
// segment's agent; it costs no AI usage.
// Usage: node scripts/segment-brief.ts <run dir> [<segment>] [--plan <RUN-PLAN.md>] [--print]
//   <segment>  default: the segment of the first case still Not run (as `run-log.ts <run dir> next`)
//   --plan     the run plan; default: the RUN-PLAN*.md beside the run folder whose `Run folder:` line names it, else the oldest that names it
//   --print    print the brief instead of writing <run dir>/briefs/<segment>.md (local only, git-ignored: it is
//              rebuilt from committed files)
// Prints the file, its size by part and what it left out. Compare a segment run from a brief with one run the old way
// with `node scripts/run-compare.ts <run before> <run after> --segments <name>`.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, relative } from 'node:path';
import { creditWarning } from './lib/credits.ts';
import { ROOT, arg } from './lib/library.ts';
import { buildBrief } from './lib/segment-brief.ts';

const args = process.argv.slice(2), plan = arg('plan');
const pi = args.indexOf('--plan'); if (pi >= 0) args.splice(pi, 2);
const print = args.includes('--print'); if (print) args.splice(args.indexOf('--print'), 1);
const [runDir, segment] = args;
if (!runDir || args.length > 2 || args.some(a => a.startsWith('--'))) { console.error('Usage: node scripts/segment-brief.ts <run dir> [<segment>] [--plan <RUN-PLAN.md>] [--print]'); process.exit(2); }
try {
  const b = buildBrief(runDir, segment, plan);
  if (print) process.stdout.write(b.text);
  else {
    mkdirSync(dirname(b.file), { recursive: true }); writeFileSync(b.file, b.text);
    const k = (n: number) => `${(n / 4000).toFixed(1)}k`;
    console.log(`brief ${relative(ROOT, b.file)} · segment ${b.segment}: ${b.rows} rows, ${b.open} to run · ${b.text.length} characters, about ${k(b.text.length)} tokens`);
    console.log(`  ${b.parts.map(p => `${p.name} ${k(p.chars)}`).join(' · ')}`);
    console.log(`  knowledge: ${b.knowledge.full} entries in full, ${b.knowledge.titles} by title`);
    const credits = creditWarning(runDir); if (credits) console.log(`  ${credits}`);
  }
} catch (e) { console.error((e as Error).message); process.exit(1); }
