// Shared by the spec agent v2 pages (scripts/lib/page-shared.ts puts it at the top of each page's script).
// Times: every page shows Taipei time and says so (user, 2026-11-06), whatever the viewer's or the data's zone. Input is
// an ISO time or the pages' older `YYYY-MM-DD HH:mm UTC`.
const cbDate = s => { if (!s) return null; const d = new Date(/ UTC$/.test(s) ? String(s).replace(' UTC', 'Z').replace(' ', 'T') : s); return isNaN(d) ? null : d; };
const cbParts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Taipei', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
const cbWhen = s => { const d = cbDate(s); if (!d) return String(s ?? ''); const p = Object.fromEntries(cbParts.formatToParts(d).map(x => [x.type, x.value])); return `${p.month}-${p.day} ${p.hour}:${p.minute}`; };
const cbZone = lang => lang === 'zh' ? '台北時間' : 'Taipei time';
const cbWhenZ = (s, lang) => s ? `${cbWhen(s)} ${cbZone(lang)}` : '';
const cbSpan = (a, b, lang) => `${cbWhen(a)} → ${cbWhen(b)} ${cbZone(lang)}`;
const cbEsc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const cbHm = ms => `${Math.floor(ms / 3600000)}h ${String(Math.round(ms / 60000) % 60).padStart(2, '0')}m`;
const cbTok = n => n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : n >= 1e3 ? `${Math.round(n / 1e3)}k` : String(n);
const cbPct = v => v < 9.95 ? `${v.toFixed(1)}%` : `${Math.round(v)}%`;
// Usage figures in a 6.25× Team seat only (user, 2026-12-10; replaces 2026-12-08's small figure for a smaller account
// beside it): every usage strip, table and note gives its estimates and account figures as a share of a 6.25× seat, the
// seat the team works on, and no other size is shown. The values handed in are in the stored unit (plan-% × the
// reading's proMultiplier, what the calibration and usage.jsonl hold), so each is divided by CB_SEAT before it is shown.
const CB_SEAT = 6.25;
// The usage strip: time, tokens, the two estimates, then the account's shared total, muted.
// o: { wall, test, idle, gaps, tokens, tokensTitle, wt, est5, estW, noTokens, acct5, acctW, approx, out5, outW, outLabel }
function cbUsageTiles(o, lang) {
  const zh = lang === 'zh', tx = (en, z) => zh ? z : en;
  const pctA = v => v == null ? '—' : `${o.approx ? '≈' : ''}${cbPct(v / CB_SEAT)}`;
  const est = (label, v, approx, title) => {
    const none = v == null ? `<span class="uv unone" style="font-size:var(--fs-md, 15px)">${o.noTokens ? tx('no token data yet', '尚無 token 資料') : '—'}</span>` : '';
    const share = v != null ? v / CB_SEAT : null;
    return `<div class="ut" title="${cbEsc(title)}"><span class="ul">${label}</span>${none || `<span class="uv est">${approx ? '~' : ''}${cbPct(share)}</span>`}`
      + (v != null ? `<span class="us">${tx(`of a ${CB_SEAT}× seat`, `${CB_SEAT}× 席位`)}${o.codex ? tx(' · Claude only', ' · 僅 Claude') : ''}</span><span class="um"><span style="width:${Math.min(100, share)}%"></span></span>` : '') + '</div>';
  };
  const on = o.wall ? Math.min(100, o.test / o.wall * 100) : 0;
  const claudeTiles = `${est(tx('5-hour estimate', '5 小時估計'), o.est5, false, tx('Weighted tokens × the calibrated rate', '加權 token × 校準後的比率'))}
    ${est(tx('Weekly estimate (rough)', '每週估計（粗估）'), o.estW, true, tx('5-hour estimate × the weekly ÷ 5-hour ratio', '5 小時估計 × 每週 ÷ 5 小時比'))}
    <div class="ut acct" title="${cbEsc(tx('Snapshot increments while this was active, including other users of the account', '這段期間帳號用量快照的增加量，包含帳號的其他使用者'))}"><span class="ul">${tx('Account total (shared)', '帳號合計（共用）')}</span>
      <span class="uv">${o.acct5 == null && o.acctW == null ? tx('no readings', '無讀數') : `${pctA(o.acct5)} / ${pctA(o.acctW)}`}</span><span class="us">${o.acct5 == null && o.acctW == null ? '' : tx(`5-hour / weekly of a ${CB_SEAT}× seat`, `${CB_SEAT}× 席位的 5 小時 / 每週`)}${o.out5 != null || o.outW != null ? `${o.acct5 == null && o.acctW == null ? '' : ' · '}${cbEsc(o.outLabel)}: ${pctA(o.out5)} / ${pctA(o.outW)}` : ''}</span></div>`;
  // A run made with Codex: its share of the Codex plan (plan-page.tpl isCodex; the values are the plan's own %, never
  // divided by CB_SEAT), with what little of the Claude seat it used said underneath.
  const cp = o.codex && o.codex.plan;
  const cest = (label, v, approx, none, claude) => `<div class="ut"><span class="ul">${label}</span>${v == null ? `<span class="uv unone" style="font-size:var(--fs-md, 15px)">—</span><span class="us">${none}</span>` : `<span class="uv est">${approx ? '~' : ''}${cbPct(v)}</span><span class="us">${tx('of the Codex plan', 'Codex 方案')}</span><span class="um"><span style="width:${Math.min(100, v)}%"></span></span>`}${claude != null ? `<span class="us">Claude ${approx ? '~' : ''}${cbPct(claude / CB_SEAT)} ${tx(`of a ${CB_SEAT}× seat`, `（${CB_SEAT}× 席位）`)}</span>` : ''}</div>`;
  const codexTiles = !cp ? '' : cest(tx('5-hour estimate', '5 小時估計'), cp.h5, false, tx('this Codex plan has no 5-hour limit', '此 Codex 方案沒有 5 小時上限'), o.est5) + cest(tx('Weekly estimate (rough)', '每週估計（粗估）'), cp.week, true, tx('no weekly reading in the Codex logs', 'Codex 紀錄中沒有每週讀數'), o.estW)
    + `<div class="ut acct" title="${cbEsc(tx("The Codex account's own limit readings at this run's first and last response, anyone else on the account included", '此執行第一則與最後一則回應時 Codex 帳號自己的上限讀數，包含帳號上的其他人'))}"><span class="ul">${tx('Account total (shared)', '帳號合計（共用）')}</span><span class="uv">${cp.acct.h5 == null && cp.acct.week == null ? tx('no readings', '無讀數') : `${cp.acct.h5 == null ? '—' : '+' + cbPct(cp.acct.h5)} / ${cp.acct.week == null ? '—' : '+' + cbPct(cp.acct.week)}`}</span><span class="us">${tx('5-hour / weekly of the Codex plan', 'Codex 方案的 5 小時 / 每週')}${cp.acct.note.length ? ` · ${cbEsc(cp.acct.note.join(', '))}` : ''}</span></div>`;
  return `<div class="ustrip">
    <div class="ut"><span class="ul">${tx('Test time', '測試時間')}</span><span class="uv">${cbHm(o.test)}</span>
      <span class="us">${tx(`of ${cbHm(o.wall)} wall`, `總時長 ${cbHm(o.wall)}`)}${o.idle ? tx(` · ${cbHm(o.idle)} idle`, ` · 閒置 ${cbHm(o.idle)}`) : ''}${o.gaps ? tx(` (${o.gaps} gap${o.gaps > 1 ? 's' : ''})`, `（${o.gaps} 段）`) : ''}</span>
      <span class="um" title="${cbEsc(tx('Test time against idle time', '測試時間與閒置時間'))}"><span style="width:${on}%"></span><span class="idle" style="width:${100 - on}%"></span></span></div>
    <div class="ut" title="${cbEsc(o.tokensTitle ?? '')}"><span class="ul">${o.codex ? tx('AI tokens', 'AI token') : tx('Claude tokens', 'Claude token')}</span><span class="uv">${cbTok(o.tokens + (o.codex ? o.codex.tokens : 0))}</span>${o.codex ? `<span class="us">Codex ${cbTok(o.codex.tokens)} · ${tx(`${cbTok(o.codex.wt)} weighted`, `加權 ${cbTok(o.codex.wt)}`)}</span><span class="us">Claude ${cbTok(o.tokens)} · ${tx(`${cbTok(o.wt ?? 0)} weighted`, `加權 ${cbTok(o.wt ?? 0)}`)}</span>` : o.wt != null ? `<span class="us">${tx(`${cbTok(o.wt)} weighted`, `加權 ${cbTok(o.wt)}`)}</span>` : ''}</div>
    ${cp ? codexTiles : claudeTiles}
  </div>`;
}
