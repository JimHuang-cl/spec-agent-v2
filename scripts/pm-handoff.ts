/** Turn the local readiness renderer's final HTML into a portable PM copy. */
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const [input, output, feature, review] = process.argv.slice(2);
if (!input || !output || !/^[\w.-]+\/[\w.-]+$/.test(feature ?? '') || !/^[\w.-]+$/.test(review ?? '') || resolve(input) === resolve(output))
  throw Error('Usage: node scripts/pm-handoff.ts <final-report.html> <new-file.html> <product/feature> <platform-review-id>');
const source = readFileSync(input, 'utf8');
const template = (name: string) => readFileSync(new URL(name, import.meta.url), 'utf8');
function required(text: string, pattern: RegExp) {
  const value = pattern.exec(text)?.[1];
  if (!value) throw Error('Unexpected readiness HTML. Missing ' + pattern);
  return value;
}
const escape = (s: string) => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const ids = new Set<string>();
const counts: Record<string,number> = {P1:0,P2:0,P3:0};
const links: string[] = [];
const cards: string[] = [];
for (const match of source.matchAll(/<article class="card question-card" [^>]*>[\s\S]*?<\/article>/g)) {
  let card = match[0];
  if (/data-status="(?:resolved|obsolete)"/.test(card)) continue;
  const id = required(card, / id="([\w.-]+)"/);
  const priority = required(card, /data-priority="(P[123])"/);
  if (ids.has(id) || card.includes('class="pm-response-box"')) throw Error('Duplicate or already interactive card ' + id);
  ids.add(id);
  counts[priority]++;
  links.push(`<li><a href="#${id}">${priority} · ${required(card, /<h2>([\s\S]*?)<\/h2>/)}</a></li>`);
  const pages = new Set<number>(), refs = new Set<string>();
  for (const [,doc,page,label] of card.matchAll(/<figcaption>([^<]+?) 第 (\d+) 頁 · ([^<]+)<\/figcaption>/g)) {
    if (/word|docx/i.test(doc)) refs.add('p.' + page + ' ' + label.replace(/^(?:AI Spec )?p\.\d+\s*/i,''));
    else if (/powerpoint|ppt|投影片/i.test(doc)) pages.add(Number(page));
    else throw Error('Check source type for ' + id + ': ' + doc);
  }
  const slides = [...pages].sort((a,b)=>a-b);
  if (!card.includes('class="references"')) {
    if (!slides.length && !refs.size) throw Error('Missing source references for ' + id);
    const lines = [slides.length ? '<strong>投影片</strong> '+slides.join('、')+' 頁' : '',
      refs.size ? '<strong>AI Spec</strong> '+[...refs].join('、') : ''].filter(Boolean);
    const references = `<p class="references" data-slide-pages="${JSON.stringify(slides)}" data-ai-spec-references="${escape(JSON.stringify([...refs]))}">${lines.join('<br>')}</p>`;
    card = card.replace('<details class="suggest">', () => references+'<details class="suggest">');
  }
  if (!card.includes('data-ai-spec-references=') || !card.includes('data-slide-pages=')) throw Error('Incomplete references for '+id);
  card = card.replace(/data-owner="[^"]+"/,'data-owner="product"')
    .replace(/(<div class="meta">(?:<span[^>]*>[^<]*<\/span>){3})<span>[^<]*<\/span>/,'$1<span>PM 確認</span>')
    .replace(/<div class="reply-actions">[\s\S]*?<\/div>/,'');
  cards.push(card.replace('</article>',`<div class="pm-response-box"><label for="reply-${id}">PM 回覆<span class="sr-only"> ${id}</span></label><textarea class="pm-response" id="reply-${id}" rows="3"></textarea><label class="rd-assistance"><input type="checkbox" class="pm-needs-rd">須要RD協助<span class="sr-only"> ${id}</span></label></div></article>`));
}
if (!cards.length || source.split('<article ').length-1 !== cards.length + (source.match(/<article [^>]*data-status="(?:resolved|obsolete)"/g)??[]).length)
  throw Error('Expected a final readiness report with open question cards.');
const slots:Record<string,string> = {
  TITLE:required(source, /<header><p>(.*?)<\/p>/), FEATURE:feature, SLUG:feature.split('/')[1], REVIEW:review,
  N:String(cards.length), P1:String(counts.P1), P2:String(counts.P2), P3:String(counts.P3),
  LIST:links.join(''), CARDS:cards.join(''),
  LOG:required(source, /(<details class="execution">[\s\S]*?<\/details>)<\/div><div class="lightbox"/),
  ASSETS:source.match(/id="image-assets">([\s\S]*?)<\/script>/)?.[1] ?? '{}',
  SHARED:template('page-shared.css.tpl'),
  HOVER:template('hover-menu.js.tpl')
};
const html = template('pm-handoff.html.tpl').replace(/\{\{([A-Z0-9]+)\}\}/g, (_,key:string)=>slots[key]);
writeFileSync(output,html,{flag:'wx'});
console.log('PM handoff',output,counts);
