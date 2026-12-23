// afc.cjs — lists and pulls files from the QA iPhone camera roll over AFC (KP-225); copied from R2 (2026-12-09-r2-full/tools).
// Usage: node tools/afc.cjs <udid> list <dir> | pull <remote> <local> | newest <n>   (R3 C2PA rows: every saved file)
const m = require('/Users/ethanhsu/.appium/node_modules/appium-xcuitest-driver/node_modules/appium-ios-device');
const fs = require('fs'); const path = require('path');
(async () => {
  const [udid, cmd, a, b] = process.argv.slice(2);
  const afc = await m.services.startAfcService(udid);
  try {
    if (cmd === 'list') { console.log((await afc.listDirectory(a)).join('\n')); }
    else if (cmd === 'newest') {
      const n = +a || 5; const dirs = (await afc.listDirectory('/DCIM')).filter(d => /APPLE$/.test(d)).sort();
      const out = [];
      for (const d of dirs.slice(-2)) for (const f of await afc.listDirectory('/DCIM/' + d)) {
        if (f.startsWith('.')) continue;
        const info = await afc.getFileInfo(`/DCIM/${d}/${f}`); if (process.env.DBG) { console.log(info); process.exit(0); }
        out.push({ p: `/DCIM/${d}/${f}`, t: info.mtimeMs, size: info.size });
      }
      out.sort((x, y) => x.t - y.t);
      for (const o of out.slice(-n)) console.log(o.p, new Date(o.t).toString().slice(0,24), o.size);
    } else if (cmd === 'pull') {
      const rs = await afc.createReadStream(a, { autoDestroy: true });
      await new Promise((res, rej) => { const w = fs.createWriteStream(b); rs.pipe(w); w.on('finish', res); rs.on('error', rej); });
      console.log('pulled', a, '->', b, fs.statSync(b).size);
    }
  } finally { afc.close(); }
})().catch(e => { console.error(e); process.exit(1); });
