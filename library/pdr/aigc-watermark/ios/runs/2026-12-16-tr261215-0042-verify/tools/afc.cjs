// Photos baseline / newest camera-roll files on the QA iPhone over AFC (KP-225), copied from the 2026-12-10 recheck
// with the module path taken from $HOME. Used by verify DRI261900P0005 (Photos unchanged without Save).
// node afc.cjs <udid> newest <n> | list <dir> | pull <remote> <local>
const m = require(require('os').homedir() + '/.appium/node_modules/appium-xcuitest-driver/node_modules/appium-ios-device');
const fs = require('fs');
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
        const info = await afc.getFileInfo(`/DCIM/${d}/${f}`);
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
