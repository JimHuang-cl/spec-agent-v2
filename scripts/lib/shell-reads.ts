// Which parts of a shell command act on what they name, and which only read it (2026-12-14).
// A session counts toward a run through the run folders its own tool calls name (token-usage.ts ownWords). A session
// that only looked into a run while it was going (a token check: `ls`, `head`, `grep` on its folder and a scratch
// script reading its ledger) counted toward it as if it had worked on it, and every check made the run look dearer.
// workingText(command) keeps the text of the simple commands that may act (run a repo script, write a file, move,
// commit…) with the variables they use, and drops the ones that only read. When unsure it keeps the text: a command
// it cannot place counts, as before.

const READERS = new Set(['cat', 'ls', 'head', 'tail', 'wc', 'grep', 'egrep', 'fgrep', 'rg', 'awk', 'jq', 'sort', 'uniq',
  'cut', 'tr', 'stat', 'du', 'df', 'file', 'diff', 'cmp', 'echo', 'printf', 'cd', 'pwd', 'test', '[', '[[', 'true',
  'false', 'column', 'less', 'more', 'md5', 'shasum', 'basename', 'dirname', 'realpath', 'readlink', 'tree', 'xxd',
  'od', 'strings', 'zcat', 'date', 'nl', 'comm', 'paste', 'fold', 'rev', 'tac', 'which', 'type', 'sleep', 'ps', 'pgrep']);
const GIT_READS = new Set(['log', 'show', 'status', 'diff', 'ls-files', 'rev-parse', 'blame', 'grep', 'shortlog', 'describe']);
// repo scripts that only read the library
const SCRIPT_READS = new Set(['token-usage', 'token-ledger']);
const KEYWORDS = new Set(['do', 'then', 'else', 'elif', 'time', '!', 'export', 'local', 'env', 'command']);
// where writing is scratch, not work on a run
const SCRATCH = /^(?:\/dev\/null|&\d|\/tmp\/|\/private\/tmp\/|\$TMPDIR|.*\/scratchpad\/)/;

/** The command split into simple commands outside quotes, each with the heredoc bodies it reads. */
function simpleCommands(command: string): string[] {
  // pull heredoc bodies out first and hang each on the line that opened it
  const lines = command.split('\n'), kept: string[] = [];
  for (let i = 0; i < lines.length; i++) {
    let line = lines[i];
    const tags = [...line.matchAll(/<<-?\s*['"]?([A-Za-z_][A-Za-z0-9_]*)['"]?/g)].map(m => m[1]);
    const bodies: string[] = [];
    for (const tag of tags) {
      const body: string[] = [];
      while (++i < lines.length && lines[i].trim() !== tag) body.push(lines[i]);
      bodies.push(body.join('\n'));
    }
    // a body stays with its command: keep it quoted so the splitter below does not cut it
    if (bodies.length) line += ' ' + bodies.map(b => `'${b.replace(/'/g, '')}'`).join(' ');
    kept.push(line);
  }
  const out: string[] = []; let cur = '', q = '';
  const text = kept.join('\n');
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) { cur += ch; if (ch === q) q = ''; else if (ch === '\\' && q === '"') cur += text[++i] ?? ''; continue; }
    if (ch === "'" || ch === '"') { q = ch; cur += ch; continue; }
    if (ch === '\\') { cur += ch + (text[++i] ?? ''); continue; }
    if (';|&\n()`{}'.includes(ch) || (ch === '$' && text[i + 1] === '(')) {
      // `2>&1`, `&>` and `>&2` are redirections, not separators
      if (ch === '&' && (text[i - 1] === '>' || text[i + 1] === '>')) { cur += ch; continue; }
      if (cur.trim()) out.push(cur.trim()); cur = ''; continue;
    }
    cur += ch;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

/** Words of a simple command, quotes removed. */
function words(cmd: string): string[] {
  const out: string[] = []; let cur = '', q = '', any = false;
  for (let i = 0; i < cmd.length; i++) {
    const ch = cmd[i];
    if (q) { if (ch === q) q = ''; else cur += ch; continue; }
    if (ch === "'" || ch === '"') { q = ch; any = true; continue; }
    if (/\s/.test(ch)) { if (cur || any) out.push(cur); cur = ''; any = false; continue; }
    cur += ch;
  }
  if (cur || any) out.push(cur);
  return out;
}

const ASSIGN = /^[A-Za-z_][A-Za-z0-9_]*=/;

/** Whether a simple command only reads (no write outside scratch, a reading program). */
function reads(ws: string[]): boolean {
  // redirections: writing anywhere but scratch is work
  const rest: string[] = [];
  for (let i = 0; i < ws.length; i++) {
    const m = ws[i].match(/^(\d*|&)(>>?|>\|)(.*)$/);
    if (m) { const target = m[3] || ws[++i] || ''; if (!SCRATCH.test(target)) return false; continue; }
    if (/^\d*<$/.test(ws[i])) { i++; continue; }
    if (/^\d*</.test(ws[i])) continue;
    rest.push(ws[i]);
  }
  while (rest.length && (KEYWORDS.has(rest[0]) || ASSIGN.test(rest[0]))) rest.shift();
  if (!rest.length) return true;
  const [prog, ...args] = rest, name = prog.split('/').at(-1)!;
  if (name === 'for' || name === 'while' || name === 'if' || name === 'done' || name === 'fi' || name === 'esac') return true;
  if (name === 'sed') return !args.some(a => /^-[a-zA-Z]*i/.test(a) || a.startsWith('--in-place'));
  if (name === 'find') return !args.some(a => ['-delete', '-exec', '-execdir', '-ok', '-okdir', '-fprint', '-fprintf', '-fls'].includes(a));
  if (name === 'tee') return args.filter(a => !a.startsWith('-')).every(a => SCRATCH.test(a));
  if (name === 'xargs') { const i = args.findIndex(a => !a.startsWith('-')); return i < 0 || reads(args.slice(i)); }
  if (name === 'git') { const sub = args.find(a => !a.startsWith('-')); return !!sub && GIT_READS.has(sub); }
  if (name === 'node') {
    const file = args.find(a => !a.startsWith('-'));
    if (!file || args.some(a => a === '-e' || a === '--eval' || a === '-p')) return false;
    const script = file.match(/(?:^|\/)scripts\/([a-z0-9-]+)\.ts$/);
    if (script) return SCRIPT_READS.has(script[1]) && !args.includes('--apply');
    return SCRATCH.test(file);   // a scratch script of the session's own reads; the run's tools live in scripts/
  }
  return READERS.has(name);
}

/** The parts of a shell command that may act on what they name: the simple commands that do not only read, with the
 *  values of the shell variables they use. A command that only reads, or only sets a variable, gives nothing. */
export function workingText(command: string): string {
  const vars = new Map<string, string>(), out: string[] = [];
  const expand = (s: string) => s.replace(/\$\{?([A-Za-z_][A-Za-z0-9_]*)\}?/g, (all, v) => vars.get(v) ?? all);
  for (const cmd of simpleCommands(command)) {
    const ws = words(cmd);
    let k = 0; while (k < ws.length && (ws[k] === 'export' || ws[k] === 'local')) k++;
    // a line that only sets variables (`R=library/…/runs/…`) names nothing yet: what uses them decides
    if (k < ws.length && ws.slice(k).every(w => ASSIGN.test(w))) {
      for (const w of ws.slice(k)) { const i = w.indexOf('='); vars.set(w.slice(0, i), expand(w.slice(i + 1))); }
      continue;
    }
    if (!reads(ws)) out.push(expand(cmd));
  }
  return out.join('\n');
}
