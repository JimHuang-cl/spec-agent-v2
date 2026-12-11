import {appendFileSync} from 'node:fs';
import path from 'node:path';
import {randomUUID} from 'node:crypto';
export function recordMetrics(root:string,stage:string,start:number,counters:Record<string,number|string|boolean|null>={}) {
 const i=process.argv.indexOf('--run-id');
 appendFileSync(path.join(root,'review-metrics.jsonl'),JSON.stringify({schema_version:'completeness_trial_metrics/v1',run_id:i>=0?process.argv[i+1]:randomUUID(),stage,recorded_at:new Date().toISOString(),elapsed_ms:Math.round((performance.now()-start)*100)/100,counters,token_usage:null,token_usage_note:'No authoritative per-stage token telemetry available.'})+'\n');
}
export function dedupeImages(html:string) {
 const assets:Record<string,string>={},ids=new Map<string,string>();let placements=0;
 const content=html.replace(/(<img\b[^>]*?)\bsrc="(data:image\/(?:png|jpeg|webp);base64,[^"]+)"/g,(_,prefix,uri)=>{
  placements++;let id=ids.get(uri);if(!id){id='asset-'+ids.size;ids.set(uri,id);assets[id]=uri;}return prefix+'data-image-key="'+id+'"';
 });
 if(!placements)return {html,placements,unique:0};
 const registry=`<script type="application/json" id="image-assets">${JSON.stringify(assets)}</script>`;
 const loader="const embeddedImageAssets=JSON.parse(document.getElementById('image-assets').textContent);document.querySelectorAll('img[data-image-key]').forEach(img=>{img.src=embeddedImageAssets[img.dataset.imageKey]});";
 return {html:content.replace('<script>',registry+'<script>'+loader),placements,unique:ids.size};
}
