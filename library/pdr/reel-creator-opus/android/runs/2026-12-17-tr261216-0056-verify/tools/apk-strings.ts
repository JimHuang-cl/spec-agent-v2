// APK string pre-check for TR261216-0056 (2026-12-16): read named string / plurals resources from two Android builds
// with `aapt2 dump resources` and print, per language, the text the app shows in each build (its own qualifier, else
// the parent locale es-rMX → es, else the English default), keeping styled-string spans (e.g. font;color=#F44056) that
// scripts/mui-strings.ts drops. Used to write ../apk-precheck.md without a phone.
//
// Usage:
//   node tools/apk-strings.ts --old <old.apk> --new <new.apk> --names a,b,c [--langs DEU,ESM,...] [--json out.json]
//   node tools/apk-strings.ts --old <old.apk> --new <new.apk> --grep <regex> [--langs ...]   (find resources by text)
// Languages are the product's MUI tags (library/pdr/product.json › mui.languages, `android` = APK qualifier).
// Dumps are cached next to the APK's name in $TMPDIR (aapt2 takes ~10 s per APK).
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { basename, join, resolve } from 'node:path';

const args = process.argv.slice(2);
const opt = (n: string) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : undefined; };
const root = resolve(import.meta.dirname, '../../../../../../..');
const prod = JSON.parse(readFileSync(join(root, 'library/pdr/product.json'), 'utf8'));
const allLangs: { tag: string; android: string }[] = [{ tag: 'ENU', android: '' }, ...prod.mui.languages.filter((l: any) => l.tag !== 'ENU').map((l: any) => ({ tag: l.tag, android: l.android }))];
const langs = opt('--langs') ? allLangs.filter(l => opt('--langs')!.split(',').includes(l.tag)) : allLangs;

const sdk = join(homedir(), 'Library/Android/sdk/build-tools');
const bt = readdirSync(sdk).filter(v => existsSync(join(sdk, v, 'aapt2'))).sort((a, b) => a.localeCompare(b, undefined, { numeric: true })).pop()!;
function dump(apk: string): string {
  const cache = join(tmpdir(), 'apkdump-' + basename(apk).replace(/\W+/g, '_') + '.txt');
  if (existsSync(cache)) return readFileSync(cache, 'utf8');
  const d = execFileSync(join(sdk, bt, 'aapt2'), ['dump', 'resources', apk], { maxBuffer: 1 << 30, encoding: 'utf8' });
  writeFileSync(cache, d); return d;
}
type Val = { text: string; spans?: string };
function parse(d: string): Map<string, Record<string, Val>> {
  const m = new Map<string, Record<string, Val>>();
  let cur: Record<string, Val> | null = null, open: { q: string; parts: string[] } | null = null, plural: string | null = null;
  for (const line of d.split('\n')) {
    if (open) {
      const end = line.match(/^\s*(.*?)"(?:\s+(\S.*))?\s*$/);
      if (end) { open.parts.push(end[1]); cur![open.q] = { text: open.parts.join('\n'), spans: end[2] }; open = null; }
      else open.parts.push(line.replace(/^\s+/, ''));
      continue;
    }
    const r = line.match(/^\s+resource 0x[0-9a-f]+ (string|plurals)\/(\S+)/);
    if (r) { cur = {}; m.set(r[2], cur); plural = null; continue; }
    if (/^\s+resource /.test(line) || /^\s*type /.test(line)) { cur = null; continue; }
    if (!cur) continue;
    const p = line.match(/^\s+\(([^)]*)\) \(plurals\)/);
    if (p) { plural = p[1]; cur[plural] = { text: '' }; continue; }
    const pi = plural !== null && line.match(/^\s+(zero|one|two|few|many|other)="(.*)"\s*$/);
    if (pi) { cur[plural!].text += (cur[plural!].text ? ' | ' : '') + `${pi[1]}=${pi[2]}`; continue; }
    const v = line.match(/^\s+\(([^)]*)\) (?:\(styled string\) )?(?:\[[^\]]*\] )?"(.*)"(?:\s+(\S.*))?\s*$/);
    if (v) { plural = null; cur[v[1]] = { text: v[2], spans: v[3] }; continue; }
    const o = line.match(/^\s+\(([^)]*)\) (?:\(styled string\) )?(?:\[[^\]]*\] )?"(.*)$/);
    if (o) { plural = null; open = { q: o[1], parts: [o[2]] }; }
  }
  return m;
}
const shown = (v: Record<string, Val> | undefined, q: string): [Val | undefined, string] => {
  if (!v) return [undefined, '-'];
  if (v[q]) return [v[q], q || 'en'];
  const parent = q.split('-r')[0];
  if (parent !== q && v[parent]) return [v[parent], parent];
  return [v[''], 'en(default)'];
};
const builds = { old: opt('--old')!, new: opt('--new')! };
const maps = Object.fromEntries(Object.entries(builds).map(([k, a]) => [k, parse(dump(a))])) as Record<string, Map<string, Record<string, Val>>>;
const fmt = (x: Val | undefined, src: string, q: string) => !x ? '(no resource)' : JSON.stringify(x.text) + (x.spans ? ` [${x.spans}]` : '') + (src !== (q || 'en') ? ` <${src}>` : '');

if (opt('--grep')) {
  const re = new RegExp(opt('--grep')!, 'u');
  for (const [k, m] of Object.entries(maps)) for (const [name, v] of m) for (const l of langs) {
    const x = v[l.android]; if (x && re.test(x.text)) console.log(`${k}\t${name}\t${l.tag}\t${JSON.stringify(x.text)}${x.spans ? ' [' + x.spans + ']' : ''}`);
  }
} else {
  const out: any = {};
  for (const name of opt('--names')!.split(',')) {
    console.log(`\n## ${name}`); out[name] = {};
    for (const l of langs) {
      const [o, os] = shown(maps.old.get(name), l.android), [n, ns] = shown(maps.new.get(name), l.android);
      const same = JSON.stringify(o) === JSON.stringify(n);
      out[name][l.tag] = { old: o, oldFrom: os, new: n, newFrom: ns, changed: !same };
      console.log(`${l.tag.padEnd(4)} ${same ? '=' : '*'} 101: ${fmt(o, os, l.android)}`);
      if (!same) console.log(`          151: ${fmt(n, ns, l.android)}`);
    }
  }
  if (opt('--json')) writeFileSync(opt('--json')!, JSON.stringify(out, null, 1));
}
