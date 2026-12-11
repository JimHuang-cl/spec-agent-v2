/** Scoped validator for generated evidence galleries; not a general browser parser. */
export function galleryMarkupAllowed(html:string,strictVisibility=false,expectedZoomCount?:number):boolean {
 const markup=html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'<script></script>').replace(/<style\b[^>]*>([\s\S]*?)<\/style>/gi,(_m,css:string)=>/\burl\s*\(|@import/i.test(css)?'<unsupported-css>':'<style></style>');
 if(/<!--|<!\[CDATA\[/i.test(markup))return false;
 const allowed=new Set('span html head body meta title style h1 h2 h3 h4 main section div p strong ol li ul a details summary figure figcaption button img dialog script br code'.split(' ')),voids=new Set(['meta','img','br']);
 const decode=(s:string)=>s.replace(/&#(x[0-9a-f]+|\d+);?/gi,(_m,n:string)=>{const c=n[0].toLowerCase()==='x'?parseInt(n.slice(1),16):Number(n);return c>=0&&c<=0x10ffff?String.fromCodePoint(c):'\ufffd';}).replace(/&(colon|tab|newline|amp);/gi,(_m,n:string)=>({colon:':',tab:'\t',newline:'\n',amp:'&'}[n.toLowerCase()]!));
 const ids=new Set<string>(),stack:{tag:string;classes:string[]}[]=[],controls=new Map<string,number>();
 for(const match of markup.matchAll(/<\/?([a-z][\w-]*)\b[^>]*>/gi)){
  const tag=match[1].toLowerCase();if(!allowed.has(tag))return false;
  if(/^<\//.test(match[0])){if(strictVisibility&&stack.pop()?.tag!==tag)return false;continue;}
  const names=new Set<string>(),attrs:Record<string,string>={};
  for(const a of match[0].matchAll(/\s([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)){
   const name=a[1].toLowerCase(),value=decode(a[2]??a[3]??a[4]??'');
   if(strictVisibility&&(['hidden','inert','popover'].includes(name)||name==='style'&&!(tag==='span'&&/\bclass="issue-box"/.test(match[0])&&/^(?:left|top|width|height):[0-9.]+%;(?:left|top|width|height):[0-9.]+%;(?:left|top|width|height):[0-9.]+%;(?:left|top|width|height):[0-9.]+%$/.test(value))))return false;
   if(names.has(name)||name.startsWith('on'))return false;names.add(name);attrs[name]=value;
   if(['src','href'].includes(name)&&!value.startsWith('#')&&!/^data:(image\/(png|jpeg|webp|gif);base64,|text\/markdown;charset=utf-8;base64,)/i.test(value))return false;
   if(['srcset','action','formaction','background','ping'].includes(name))return false;
   if(name==='style'&&/\burl\s*\(|@import/i.test(value))return false;
  }
  if(attrs.id!==undefined){if(!attrs.id.trim()||ids.has(attrs.id))return false;ids.add(attrs.id);}
  if(tag==='meta'&&attrs['http-equiv']!==undefined)controls.set('csp',(controls.get('csp')??0)+1);
  if(tag==='meta'&&attrs['http-equiv']!==undefined&&attrs['http-equiv'].trim().toLowerCase()!=='content-security-policy')return false;
  for(const name of ['data-evidence-zoom','data-close','data-size','data-caption','data-box-layer'])if(names.has(name))controls.set(name,(controls.get(name)??0)+1);
  if(strictVisibility){const parent=stack.at(-1);if(tag==='html'&&stack.length||['head','body'].includes(tag)&&parent?.tag!=='html'||['html','head','body','main'].includes(tag)&&attrs.class)return false;const classes=(attrs.class??'').split(/\s+/);if(tag==='main'&&!['html','body'].includes(parent?.tag??''))return false;if(tag==='section'&&classes.includes('card')&&parent?.tag!=='main')return false;if(classes.includes('gallery')&&!(parent?.tag==='main'||parent?.tag==='section'&&parent.classes.includes('card')))return false;if(tag==='dialog'&&attrs.id==='evidence-lightbox'&&!['html','body'].includes(parent?.tag??''))return false;if(!voids.has(tag))stack.push({tag,classes});}
 }
 if(strictVisibility&&stack.length)return false;
 if((controls.get('csp')??0)>1)return false;
 if(expectedZoomCount!==undefined&&((controls.get('data-evidence-zoom')??0)!==expectedZoomCount||controls.get('csp')!==1||['data-close','data-size','data-caption','data-box-layer'].some(k=>controls.get(k)!==1)))return false;
 return true;
}
