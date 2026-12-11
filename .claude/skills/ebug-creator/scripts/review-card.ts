import {filingCheckSummary} from './filing-checks.ts';
import {directAttachment} from './human-delivery.ts';
import {diagnosticSummary} from './pdr-diagnostics.ts';
import fs from 'node:fs';
import path from 'node:path';
import {RunFiles} from './run-files.ts';
import type { Issue } from './batch.ts';

const esc=(s:unknown)=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
function section(body:string,name:string):string {
  const heading=new RegExp('^'+name+':\\s*$', 'm').exec(body);
  if(!heading)return '';
  const text=body.slice(heading.index+heading[0].length).trimStart().split(/\n\s*\n/)[0].trim();
  const zh=text.match(/(?:摘要：|摘要:)\s*([^\n]+)/);
  return zh?.[1]??text.split('\n').filter(l=>!/^\{.*\}$/.test(l.trim())&&l.trim()!=='<Codex Reviewed>').join(' ');
}
export function reviewCard(i:Issue,gaps:string[],base:string,assetLinks:Record<string,string>={},io=new RunFiles()):string {
  const summary=['qa-v2','qa-v3'].includes(i.descriptionLayout??'')&&i.source!=='rd-pm'?i.description.replace(/\r\n/g,'\n').split(/^Summary:\n/m)[1]?.split('\n\n')[0].split('\n'):undefined;
  const actual=summary?.[0]?.replace(/^(實際：|Actual:)\s*/,'')||section(i.description??'','Result'),expected=summary?.[1]?.replace(/^(預期：|Expected:)\s*/,'')||section(i.description??'','Expect Result');
  const a=i.severityAssessment;
  const previews:Record<string,string[]>={spec:[],actual:[],highlight:[]};
  const recordings:string[]=[],archived:string[]=[],bundles:string[]=[];
  // A broken derivative must never hide the only available source image.
  const markedOriginals=new Set(i.attachments.filter(f=>{
    const mark=f.specAnnotation;
    if(!mark||f.group!=='spec'||f.visuallyChecked!==true||! /\.(png|jpe?g|webp|gif)$/i.test(f.path))return false;
    try{return fs.statSync(path.resolve(base,f.path)).size>0&&io.hash(path.resolve(base,mark.originalPath))===mark.originalSha256;}
    catch{return false;}
  }).map(f=>path.resolve(base,f.specAnnotation!.originalPath)));
  const files=[...i.attachments].sort((a,b)=>Number(Boolean(b.guide))-Number(Boolean(a.guide))||Number(Boolean(b.specAnnotation))-Number(Boolean(a.specAnnotation))).map(f=>{
    try {
      const bytes=io.read(path.resolve(base,f.path)),ext=path.extname(f.path).toLowerCase();
      const mime=({'.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.gif':'image/gif','.mkv':'video/x-matroska','.mp4':'video/mp4','.webm':'video/webm'} as Record<string,string>)[ext];
      const data=assetLinks[path.resolve(base,f.path)]??`data:${mime??'application/octet-stream'};base64,${bytes.toString('base64')}`;
      const name=path.basename(f.path);
      if(mime?.startsWith('image/')&&previews[f.group]&&!f.archivedIn) {
        const caption=f.specAnnotation?`Spec 標示圖 · ${f.specAnnotation.requirementIds.join('、')}：${f.specAnnotation.caption}`:name;
        const figure=`<figure><button type="button" class="evidence-image" data-zoom aria-label="放大 ${esc(name)}"><img loading="lazy" src="${data}" alt="${esc(caption)}"></button><figcaption>${esc(caption)}</figcaption></figure>`;
        previews[f.group].push(markedOriginals.has(path.resolve(base,f.path))?`<details><summary>查看 Spec 完整原圖</summary>${figure}</details>`:figure);
      }
      if(f.recording&&!f.archivedIn){
        const videoId=`video-${i.id}-${recordings.length}`;
        recordings.push(`<section><h3>${f.guide?'操作導覽版｜等待加速、步驟標示':'重現影片｜原始檔單獨交付'}</h3><video id="${esc(videoId)}" controls preload="none" style="width:100%;max-height:420px" src="${data}"></video><p><a download="${esc(name)}" data-video-download="${esc(videoId)}">${f.guide?'下載導覽影片':'下載原始影片'} ${esc(name)}</a> · ${bytes.length.toLocaleString('en-US')} bytes；${f.guide?'衍生導覽版，完整原片另行保留':'未裁切／轉碼'}</p><p>${esc(f.recording.limitations.join('；'))}</p><ol>${f.recording.index.map(x=>`<li><button type="button" data-video-target="${esc(videoId)}" data-video-seconds="${x.seconds}">約 ${Math.floor(Math.round(x.seconds)/60).toString().padStart(2,'0')}:${(Math.round(x.seconds)%60).toString().padStart(2,'0')}</button> ${esc(x.label)}</li>`).join('')}</ol><p role="status" data-video-status="${esc(videoId)}"></p></section>`);
        return '';
      }
      if(f.embeddedIn)return `<li><strong>${esc(name)}</strong> · 已完整內含於 ${esc(path.basename(f.embeddedIn.path))}；不用另外上傳原檔</li>`;
      const entry=`<li>${f.archivedIn&&f.group==='fixture'?`<strong>${esc(name)}</strong>`:`<a download="${esc(name)}" href="${data}">${esc(name)}</a>`} · ${esc(f.group)} · ${bytes.length.toLocaleString('en-US')} bytes${f.archivedIn?`<p>ZIP 成員：${esc(path.basename(f.archivedIn.path))} / ${esc(f.archivedIn.member)}；不用另外上傳原檔</p>`:''}<details><summary>完整性與來源</summary><p>SHA256 ${io.hash(path.resolve(base,f.path))}</p><p>${esc(f.sourceRefs.join('; '))}</p></details>${f.archivedIn&&f.group!=='fixture'&&mime?.startsWith('image/')?`<details><summary>查看封存原圖／歷史畫面</summary><button type="button" data-zoom class="evidence-image"><img src="${data}" alt="${esc(name)}"></button></details>`:''}</li>`;
      if(f.archivedIn){archived.push(entry);return '';}
      if(/\.zip$/i.test(f.path)){bundles.push(entry);return '';}
      return entry;
    }catch{return `<li class="gap">缺少附件：${esc(f.path)}</li>`;}
  }).join('');
  const levels:Record<string,string>={S1:'Critical',S2:'Major',S3:'Minor',S4:a?.category==='ui-ux'?'Suggestion':'Trivial'};
  const state=i.disposition==='known'?'已發單／已知問題':gaps.length?`有 ${gaps.length} 項阻擋`:'本地檢查通過';
  return `<article id="${esc(i.id)}" data-disposition="${esc(i.disposition)}" data-eligible="${!gaps.length}" data-gap="${['draft','hold'].includes(i.disposition)&&Boolean(gaps.length)}" class="issue-card">
  <div class="card-meta">${esc(i.id)} · ${esc(i.source)} · ${esc(i.disposition)}${i.knownBugCode?` · ${esc(i.knownBugCode)}`:''}</div>
  <h2>${esc(actual||i.title||i.id)}</h2>
  <div class="chips"><span>${esc(state)}</span><span>證據：${esc(a?.evidence.status==='sufficient'?'足夠':a?.evidence.status==='insufficient'?'不足':'未評估')}</span><span>重播：${esc(({verified:'已驗證',unverified:'未驗證',blocked:'受阻','not-applicable':'不適用'} as Record<string,string>)[i.reproduction?.status]??'未確認')}</span><span>附件 ${i.attachments.filter(directAttachment).length} 件${archived.length?`；ZIP 成員 ${archived.length} 件`:''}</span><span>核准狀態：以對話紀錄為準</span></div>
  <section class="readiness ${gaps.length&&i.disposition!=='known'?'blocked':''}"><strong>${esc(state)}</strong>${i.disposition==='known'?'<p>此問題已登錄，供核對內容與附件；不會選入新建批次。</p>':gaps.length?`<ul>${gaps.map(g=>`<li class="gap">${esc(g)}</li>`).join('')}</ul><p>下一步：補齊以上缺口後重新產生審核頁。</p>`:'<p>仍需人工核對真實證據；本地通過不代表已核准或已送出。</p>'}</section>
  <dl class="summary-grid"><div><dt>實際結果</dt><dd>${esc(actual||'請展開正式全文核對')}</dd></div><div><dt>預期結果</dt><dd>${esc(expected||'請展開正式全文核對')}</dd></div></dl>
  ${i.source!=='rd-pm'?`<section><h3>發單前檢查</h3><pre>${esc(filingCheckSummary(i.filingChecks))}</pre></section>`:''}
  ${i.figmaComparison?`<section><h3>Figma 實測／設計對照</h3><pre>${esc(JSON.stringify({category:i.figmaComparison.category,notApplicable:i.figmaComparison.notApplicable??null,build:i.figmaComparison.receipt?.plan?.fullBuild,figma:i.figmaComparison.receipt?.plan?.expected?.figmaUrl,baseline:i.figmaComparison.receipt?.plan?.baselineLabel,actualPixelsPerUnit:i.figmaComparison.receipt?.plan?.actual?.pixelsPerUnit,figmaPixelsPerUnit:i.figmaComparison.receipt?.plan?.expected?.pixelsPerUnit,displayScale:i.figmaComparison.receipt?.plan?.displayScale,measurements:i.figmaComparison.receipt?.values,visualReview:i.figmaComparison.receipt?.review?.verdict??'pending'},null,2))}</pre></section>`:''}

  <section class="grading"><h3>Severity 判級</h3>${a?.userDecision?`<p><strong>人工裁定：${esc(a.userDecision.level)}</strong>；${esc(a.userDecision.reason)}（原自動評估與 criterion 保留）</p>`:''}<p><strong>${esc(a?.category==='functional'?'功能性':a?.category==='ui-ux'?'UI/UX':'未分類')} · ${esc(a?.level??'未判級')} ${esc(levels[a?.level??'']??'')}</strong> → ${esc(a?.remote.field??'遠端欄位未確認')}：${esc(a?.remote.label??i.severity??'未確認')}（value ${esc(a?.remote.value??'未知')}）</p><p><strong>判級理由：</strong>${esc(a?.rationale??'尚未提供；不可從標題推論影響')}</p><details><summary>判級證據、限制與映射依據</summary><pre>${esc(JSON.stringify(a??{},null,2))}</pre></details></section>
  ${i.masterRouting?`<p><strong>測試來源：</strong>${esc(i.masterRouting.sourceSR)}／${esc(i.masterRouting.sourceTR)} → <strong>Master 發單：</strong>${esc(i.masterRouting.masterSR)}／${esc(i.masterRouting.masterTR)}</p>`:''}
  <p class="target-line"><strong>目標：</strong>${esc(i.target?.project)} · TR ${esc(i.target?.trCode)} · <strong>測試執行檔：</strong>${esc(i.fullBuild)} · <strong>遠端 Build No：</strong>${esc(i.target?.buildNo)}</p>
  <section><h3>證據對照 <small>點圖放大；縮圖不裁切</small></h3><div class="evidence-grid">${(['spec','actual','highlight'] as const).filter(k=>k!=='actual'||previews.actual.length||!archived.length).map(k=>`<section><h4>${{spec:'Spec｜預期依據',actual:'Actual｜實際畫面',highlight:'Highlight｜差異標示'}[k]}</h4>${previews[k].join('')||'<p class="muted">本單未提供此類圖片，請核對來源模式及附件要求。</p>'}</section>`).join('')}</div></section>
  ${i.target?.product==='PowerDirector'&&i.source!=='rd-pm'?`<section><h3>PDR 診斷附件與缺件原因</h3><pre>${esc(diagnosticSummary(i.pdrDiagnostics))}</pre></section>`:''}
  ${recordings.join('')}
  ${i.sourcePolicy==='source-zip-v1'&&i.sourceBundle?`<section class="source-package"><h3>${i.sourceBundle.singleFileException?'Source 單檔交付（具名例外）':'Source ZIP 預檢'}</h3><p>來源總量：${esc(i.sourceBundle.sourceBytes)} bytes；交付成品：${esc(i.sourceBundle.deliveredBytes)} bytes。來源與 ZIP 成品須低於 100,000,000 bytes（100 MB，本地包裝門檻）。</p><p>來源成員 ${esc(i.sourceBundle.members?.length)} 件；含空檔 ${esc(i.sourceBundle.members?.filter(m=>m.bytes===0).length)} 件。${i.sourceBundle.singleFileException?'單檔例外及理由保留於核准內容。':'另附解壓說明與 SHA256SUMS；來源成員不重複上傳。'}</p><p>遠端容量與送出前查重：待執行收據核對；本地包裝檢查不等於伺服器已接受或可立即送出。</p><details><summary>Source 預期容器與成員 hash</summary><pre>${esc(JSON.stringify({containerSha256:i.sourceBundle.sha256,members:i.sourceBundle.members?.map(m=>({member:m.member,bytes:m.bytes,sha256:m.sha256}))},null,2))}</pre></details></section>`:''}
  ${bundles.length?`<section><h3>重現與參考資料</h3><p>完整解壓重現 ZIP 至同一資料夾後開啟專案；保留素材名稱與相對路徑。參考 ZIP 保留原圖及歷史證據。ZIP 成員完整性請核對本地檢查結果。</p><ul class="attachment-list">${bundles.join('')}</ul></section>`:''}
  <details class="exact-text"><summary>正式發單文字（將原樣貼入 eBug）</summary><h3>Short Description</h3><pre>${esc(i.title)}</pre><h3>Description（原始換行保留）</h3><pre>${esc(i.description)}</pre></details>
  <details><summary>目標、分類及來源詳情</summary><p>${esc(i.reason)}</p><pre>${esc(JSON.stringify({target:i.target,fullBuild:i.fullBuild,owner:i.owner,problemType:i.problemType,...(i.liveFields?{liveFields:i.liveFields}:{}),bugSource:i.bugSource,reproduce:i.reproduce,previousBuild:i.previousBuild,findingIds:i.findingIds},null,2))}</pre></details>
  <details><summary>重現憑證、來源與查重</summary><pre>${esc(JSON.stringify({reproduction:i.reproduction,dedupe:i.dedupe,expectedSourceRefs:i.expectedSourceRefs,verificationContract:i.verificationContract},null,2))}</pre></details>
  <details><summary>全部附件與完整性（${i.attachments.filter(directAttachment).length} 件；必要重播檔案 ${i.requiredFixturePaths.length} 件）</summary><ul class="attachment-list">${files}</ul></details>
  ${archived.length?`<details><summary>ZIP 成員與本地原檔（${archived.length} 件；已封裝，不重複上傳）</summary><ul>${archived.join('')}</ul></details>`:''}
  <p class="muted">如需核准、暫緩或修改，請在對話中指定問題 ID：${esc(i.id)}；修改後須重建審核並重新確認。</p></article>`;
}

export const reviewStyles=`.card-meta,.muted,small{color:#526174}.card-meta{font-size:13px}.chips{display:flex;flex-wrap:wrap;gap:8px;margin:16px 0}.chips span{padding:5px 9px;background:#edf2f7;border-radius:5px;font-size:13px}.readiness{padding:12px 16px;border-left:4px solid #23714c;background:#eef8f2}.readiness.blocked{border-color:#a32715;background:#fff3ee}.readiness p{margin:6px 0}.summary-grid{display:grid;grid-template-columns:1fr 1fr;gap:16px}.summary-grid div,.grading{padding:16px;background:#f3f6f9;border-radius:6px}dt{font-weight:700;margin-bottom:8px}dd{margin:0;line-height:1.7}.target-line{line-height:1.7}.evidence-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px}.evidence-grid section{min-width:0}.evidence-grid h4{margin:8px 0}.evidence-image{display:block;width:100%;padding:0;margin:0;border:1px solid #c8d3df;border-radius:5px;background:#f3f5f8;cursor:zoom-in}.evidence-image img{display:block;width:100%;height:150px;object-fit:contain}.evidence-grid figure{margin:12px 0}.evidence-grid figcaption{font-size:12px;line-height:1.5}details{margin:14px 0}summary{cursor:pointer;font-weight:600;padding:8px 0}details p{overflow-wrap:anywhere}.attachment-list>li{padding:10px 0}button:focus-visible,select:focus-visible,input:focus-visible,summary:focus-visible{outline:3px solid #147a99;outline-offset:3px}dialog{max-width:95vw;max-height:95vh;border:0;border-radius:8px;padding:16px}dialog::backdrop{background:#101826dd}dialog img{display:block;max-width:88vw;max-height:78vh;object-fit:contain}dialog p{overflow-wrap:anywhere}@media(max-width:720px){.summary-grid,.evidence-grid{grid-template-columns:1fr}.evidence-image img{height:220px}article{padding:16px!important}}`;
