/** Checks the generated card grammar without executing HTML. */
export function readableCardGaps(html:string,description:string,technicalLimitationsSeparate=false,walkthrough=false):string[]{
 const gaps:string[]=[],body=description.replace(/\r\n/g,'\n');
 // HTML and Description may retain CRLF source text. Normalize comparison
 // views consistently; byte/hash validation still uses the original files.
 html=html.replace(/\r\n/g,'\n');
 const esc=(s:string)=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
 const section=(name:string,next:string)=>{const heading=new RegExp('^'+name+':\n','m').exec(body);if(!heading)return undefined;const start=heading.index+heading[0].length,end=body.indexOf('\n\n'+next+':\n',start);return end<0?undefined:body.slice(start,end);};
 const cards=html.match(/<section class="card">[\s\S]*?<\/section>/g)??[];
 const headings=['這是什麼問題','怎麼看到問題','看圖對照','這次確認到哪裡'];
 if(walkthrough)headings.splice(1,1);
 if(cards.length!==headings.length||headings.some((h,n)=>!cards[n]?.startsWith('<section class="card"><h2>'+h+'</h2>')))return ['Readable card sections missing/reordered'];
 if(!html.includes('.card{')||!html.includes('.comparison{display:grid')||!html.includes('@media(max-width:700px)'))gaps.push('Readable card responsive styles missing');
 const environment=section('Environment',/^(Summary|Environment):$/m.exec(body)?.[1]==='Summary'?'Reproducibility / Scope':'Summary'),summary=section('Summary','Preconditions')?.split('\n'),preconditions=section('Preconditions','Repro Steps'),steps=section('Repro Steps','Result'),scope=section('Reproducibility / Scope','Attachments');
 const cardEnvironment=cards[0]?.match(/<p class="environment">測試環境：([\s\S]*?)<\/p>/)?.[1];
 // A trailing CR in the supplied value can pair with the template's LF.
 // Ignore only terminal line breaks in this readability view, never facts or
 // authoritative bytes. Original file hashes remain independently checked.
 const environmentView=(value:string)=>value.replace(/[\r\n]+$/,'');
 if(environment===undefined||cardEnvironment===undefined||environmentView(esc(environment))!==environmentView(cardEnvironment))gaps.push('Readable card environment differs from Description');
 const actual=summary?.[0]?.replace(/^(實際：|Actual:)/,''),expected=summary?.[1]?.replace(/^(預期：|Expected:)/,'');
 if(actual===undefined||expected===undefined||!cards[0]?.includes('<strong>目前看到的情況</strong>'+esc(actual)+'</p>')||!cards[0]?.includes('<strong>應該出現的情況</strong>'+esc(expected)+'</p>'))gaps.push('Readable card summary differs from Description');
 if(!walkthrough&&(preconditions===undefined||!cards[1]?.includes('<p class="hint">先準備好：'+esc(preconditions)+'</p>')))gaps.push('Readable card preparation differs from Description');
 const ordered=steps?.split('\n').map(line=>line.match(/^\d+\. (.*)$/)?.[1]);
 if(!walkthrough&&(!ordered?.length||ordered.some(s=>s===undefined)||!cards[1]?.includes('<ol class="steps">'+ordered.map(s=>'<li>'+esc(s!)+'</li>').join('')+'</ol>')))gaps.push('Readable card steps differ from Description');
 const visibleScope=cards.at(-1)!.match(/<h2>這次確認到哪裡<\/h2><p>([\s\S]*?)<\/p>/)?.[1];
 const limits=[...cards.at(-1)!.matchAll(/<li>([\s\S]*?)<\/li>/g)].map(m=>m[1]);
 if(scope===undefined||visibleScope===undefined||visibleScope+(!technicalLimitationsSeparate&&limits.length?'\n限制：'+limits.join('；'):'')!==esc(scope))gaps.push('Readable card scope/limitations differ from Description');
 return gaps;
}
