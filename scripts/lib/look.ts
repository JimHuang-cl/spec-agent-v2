// `look NAME [NAME…] [--crop Y1-Y2] [--h PX]` (device.ts and device-android.ts): one small JPEG for the agent to read in
// place of several full-size screenshots. The named screenshots (<run dir>/screenshots/NAME.png, already taken with
// `shot`) are cropped to the rows Y1–Y2 when given (screenshot pixels, the same for every tile), scaled to PX high
// (default 900) and laid side by side, left to right in the order named, into <run dir>/screenshots/look/<names>.jpg.
// The PNGs stay the evidence; the look copy is only for reading.
//
// Needs ffmpeg (already needed for drag recordings); with one name and no ffmpeg it falls back to macOS sips.
import { execFileSync } from 'node:child_process';
import { closeSync, existsSync, mkdirSync, openSync, readSync } from 'node:fs';
import { join } from 'node:path';

export function look(runDir: string, args: string[]): string {
  const names: string[] = []; let crop: [number, number] | null = null; let h = 900;
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '--crop') { const m = /^(\d+)-(\d+)$/.exec(args[++i] ?? ''); if (!m || +m[2] <= +m[1]) throw new Error('look: --crop Y1-Y2 with Y2 > Y1'); crop = [+m[1], +m[2]]; }
    else if (a === '--h') { h = Math.max(200, Math.min(1568, Number(args[++i]) || 900)); }
    else names.push(a.replace(/\.png$/, ''));
  }
  if (!names.length) throw new Error('look: name at least one screenshot (taken with shot NAME)');
  const dir = join(runDir, 'screenshots');
  const srcs = names.map(n => { const p = join(dir, `${n}.png`); if (!existsSync(p)) throw new Error(`look: no screenshot ${p}`); return p; });
  const outDir = join(dir, 'look'); mkdirSync(outDir, { recursive: true });
  const base = names.join('+').replace(/[^\w.+-]/g, '_').slice(0, 120);
  const out = join(outDir, `${base}${crop ? `_${crop[0]}-${crop[1]}` : ''}.jpg`);
  // A crop keeps the scale of a whole tile (PX for the full height), so cutting rows saves tokens instead of enlarging them.
  const th = crop ? Math.max(40, Math.round(h * (crop[1] - crop[0]) / pngHeight(srcs[0]))) : h;
  const tile = (i: number) => `[${i}:v]${crop ? `crop=iw:${crop[1] - crop[0]}:0:${crop[0]},` : ''}scale=-2:${th}[v${i}]`;
  const filter = srcs.length === 1 ? tile(0).replace(/\[v0\]$/, '')
    : `${srcs.map((_, i) => tile(i)).join(';')};${srcs.map((_, i) => `[v${i}]`).join('')}hstack=inputs=${srcs.length}`;
  try {
    execFileSync('ffmpeg', ['-v', 'error', '-y', ...srcs.flatMap(s => ['-i', s]), '-filter_complex', filter, '-frames:v', '1', '-q:v', '4', out], { stdio: ['ignore', 'ignore', 'pipe'] });
  } catch (e: any) {
    if (srcs.length > 1 || crop || e?.code !== 'ENOENT') throw new Error(`look: ffmpeg failed: ${String(e?.stderr ?? e?.message ?? e).slice(0, 300)}`);
    execFileSync('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '70', '--resampleHeight', String(th), srcs[0], '--out', out], { stdio: 'ignore' });
  }
  return out;
}

// A PNG's height from its IHDR chunk (bytes 20–23), without an image library.
function pngHeight(p: string): number {
  const b = Buffer.alloc(24); const fd = openSync(p, 'r'); try { readSync(fd, b, 0, 24, 0); } finally { closeSync(fd); }
  const v = b.readUInt32BE(20); if (!v) throw new Error(`look: ${p} is not a PNG`); return v;
}
