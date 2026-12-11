import {createHash} from 'node:crypto';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
const html=fs.readFileSync(path.join(root,'Quick-Guide.html'),'utf8');

test('all guide sections stay inside the bounded main container and before the footer',()=>{
 let mainDepth=0,sections=0;
 for(const m of html.matchAll(/<\/?(?:main|section|footer)\b[^>]*>/g)){
  if(/^<main\b/.test(m[0]))mainDepth++;
  if(/^<\/main/.test(m[0]))mainDepth--;
  if(/^<section\b/.test(m[0])){assert.equal(mainDepth,1,m[0]);sections++;}
  if(/^<footer\b/.test(m[0]))assert.equal(sections,(html.match(/<section\b/g)??[]).length);
 }
 assert.equal(mainDepth,0);assert.ok(sections>5);
});
test('offline guide anchors, local resources and documented command entrypoints are portable',()=>{
 const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(ids.length,new Set(ids).size);
 for(const m of html.matchAll(/\bhref="([^"]+)"/g)){
  const link=m[1];if(link.startsWith('#'))assert.ok(ids.includes(link.slice(1)),link);
  else {assert.ok(!/^(?:[a-z]+:|\/|\\)/i.test(link),link);const target=path.resolve(root,link);assert.ok(target.startsWith(root));assert.ok(fs.statSync(target).isFile(),link);}
 }
 for(const m of html.matchAll(/node --import tsx (scripts\/[^ ]+\.ts)/g))assert.ok(fs.statSync(path.join(root,m[1])).isFile());
 assert.doesNotMatch(html,/<script\b|<(?:link|iframe)\b[^>]*(?:src|href)=|@import|url\(\s*["']?https?:/i);
 assert.ok(html.includes('lang="zh-Hant"'));assert.ok(html.includes('charset="utf-8"'));assert.ok(html.includes('@media(max-width:760px)'));assert.ok(html.includes('@media print'));
 assert.match(html,/<svg[^>]*role="img"[^>]*aria-labelledby="flowTitle flowDesc"/);assert.match(html,/<title id="flowTitle">/);assert.match(html,/<desc id="flowDesc">/);
});
test('guide explains QA gates, RD exception, derivative limits and offline boundaries',()=>{
 for(const text of ['[AIAgent]','[AIFound]','功能性、UI/UX','遠端欄位映射','Description 的 UTF-8','起始附件','RD 原文轉送不要求 QA 重播','不含音訊','MKV','操作與畫面轉換維持 1x','可選的交付方案','MasterSR','不盲目重送','瀏覽器視覺驗收仍待確認','auditMs','throughWritebackMs','不是每張 eBug 都必須附八份'])assert.ok(html.includes(text),text);
 assert.match(html,/不需載入 create-ebug、ebug-writing 或 create-to-pm/);
 assert.doesNotMatch(html,/(?:\.\.\/(?:create-ebug|ebug-writing|create-to-pm)\/)/);
});

test('comparison figure has portable PNG, full-size access and text equivalents',()=>{
 const image=fs.readFileSync(path.join(root,'assets/ebug-workflow-comparison.png'));assert.equal(image.subarray(0,8).toString('hex'),'89504e470d0a1a0a');assert.ok(image.readUInt32BE(16)>=1200);assert.ok(image.readUInt32BE(20)>=800);
 const sources=[...html.matchAll(/<img\b[^>]*src="([^"]+)"[^>]*alt="([^"]+)"/g)];assert.equal(sources.length,2);
 for(const m of sources){assert.equal(m[1],'assets/ebug-workflow-comparison.png');assert.ok(m[2].length>10);assert.ok(fs.statSync(path.join(root,m[1])).isFile());}
 assert.match(html,/href="assets\/ebug-workflow-comparison.png" target="_blank" rel="noopener"/);assert.match(html,/<details class="zoom-panel">/);assert.match(html,/\.zoom-scroll img\{max-width:none/);assert.match(html,/tabindex="0" role="region"/);
 for(const text of ['展開文字對照與規則來源','可選：標示圖優先','單指令離線驗收','不表示所有 Agent 已切換新版','圖片隨包存放'])assert.ok(html.includes(text),text);
});

test('comparison bytes match reviewed identity and every image source remains local',()=>{
 const meta=JSON.parse(fs.readFileSync(path.join(root,'assets/ebug-workflow-comparison.meta.json'),'utf8'));
 const image=fs.readFileSync(path.join(root,'assets',meta.image));assert.equal(image.length,meta.bytes);assert.equal(createHash('sha256').update(image).digest('hex'),meta.sha256);assert.equal(image.readUInt32BE(16),meta.width);assert.equal(image.readUInt32BE(20),meta.height);assert.equal(meta.browserVisualAcceptance,'pending');
 for(const ref of meta.ruleRefs)assert.ok(fs.statSync(path.resolve(root,'assets',ref)).isFile());
 const tags=[...html.matchAll(/<img\b[^>]*>/g)];assert.equal(tags.length,2);
 for(const [tag] of tags){assert.doesNotMatch(tag,/\b(?:srcset|onerror|onload)\s*=/i);const src=tag.match(/\bsrc="([^"]+)"/);assert.ok(src);assert.equal(src[1],'assets/ebug-workflow-comparison.png');assert.match(tag,/\balt="[^"]+"/);}
});

test('guide describes conversational consent instead of decision-file interaction',()=>{
 assert.ok(html.includes('看完唯讀頁，在對話中確認'));assert.ok(html.includes('內部追溯'));assert.doesNotMatch(html,/篩選・批次選取・匯出決策|恢復決策檔/);
});


test('AI installation prompt matches its local canonical instructions and remains permission-bounded',()=>{
 const md=fs.readFileSync(path.join(root,'references/ai-installation.md'),'utf8');const canonical=md.match(/```text\r?\n([\s\S]*?)\r?\n```/)![1].replace(/\r\n/g,'\n');
 const pre=html.match(/<pre id="ai-install-prompt">([\s\S]*?)<\/pre>/)![1];const decoded=pre.replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#x27;/g,"'").replace(/&amp;/g,'&').replace(/\r\n/g,'\n');
 assert.equal(decoded,canonical);assert.match(html,/href="#ai-install"/);assert.match(html,/href="references\/ai-installation\.md"/);
 for(const term of ['ebug-creator 與 spec-agent-recording-guard','既有同名內容先備份','不覆寫接收專案','同一技能父目錄','分別建立所需 skill','技能清單確認','不讀取或建立 token','不發布網站','不啟動 PDR 或錄影'])assert.ok(canonical.includes(term),term);
 assert.match(md,/歷史八個 skill 錄影配套/);assert.match(md,/\.agents\/skills/);assert.match(md,/\.codex\/skills/);
 assert.doesNotMatch(canonical,/--force|Remove-Item|rm -rf/);
});
