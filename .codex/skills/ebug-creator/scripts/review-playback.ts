/** External .assets stay separate; bounded verified Blob URLs are runtime seek fallback only. */
export const reviewPlaybackSource=String.raw`
const mediaReads=new WeakMap(),mediaRequests=new WeakMap(),mediaObjectUrls=new Set(),mediaControllers=new Set(),mediaEventCancels=new Set(),mediaCacheResets=new Map();let mediaDisposed=false;
window.addEventListener('pagehide',event=>{if(event.persisted)return;mediaDisposed=true;for(const c of mediaControllers)c.abort();for(const cancel of [...mediaEventCancels])cancel();for(const reset of [...mediaCacheResets.values()])reset();for(const u of mediaObjectUrls)URL.revokeObjectURL(u);mediaObjectUrls.clear()});
function mediaEvent(v,event,start){return new Promise((resolve,reject)=>{const cleanup=()=>{clearTimeout(timer);mediaEventCancels.delete(failed);v.removeEventListener(event,done);v.removeEventListener('error',failed)};const done=()=>{cleanup();mediaDisposed?reject(Error('Media page disposed')):resolve()};const failed=()=>{cleanup();reject(Error('Media unavailable'))};const timer=setTimeout(failed,20000);mediaEventCancels.add(failed);v.addEventListener(event,done,{once:true});v.addEventListener('error',failed,{once:true});try{if(mediaDisposed)throw Error('Media page disposed');start()}catch(e){cleanup();reject(e)}})}
async function mediaReady(v){if(v.readyState===0)await mediaEvent(v,'loadedmetadata',()=>v.load())}
function mediaCanSeek(v,t){for(let n=0;n<v.seekable.length;n++)if(v.seekable.start(n)<=t&&v.seekable.end(n)>=t)return true;return false}
async function mediaExternalRead(v,s){
 if(!mediaReads.has(v))mediaReads.set(v,(async()=>{
  const source=new URL(v.currentSrc||v.src,location.href),match=source.pathname.match(/\.assets\/([a-f0-9]{64})\.(?:mp4|webm|mkv)$/i);
  if(!['https:','http:'].includes(source.protocol)||source.origin!==location.origin||!match||source.search||source.hash)throw Error('External source is not a bound same-origin asset');
  const limit=64*1024*1024;s.textContent='正在完整讀取外置影片以啟用定位（上限 64 MiB），原檔與下載連結保持不變。';
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),60000);let response,objectUrl;mediaControllers.add(controller);
  try{
   response=await fetch(source.href,{credentials:'same-origin',redirect:'error',signal:controller.signal});
   if(response.status!==200||!response.body)throw Error('External media download failed');
   const declared=response.headers.get('content-length');if(declared!==null&&(!/^\d+$/.test(declared)||Number(declared)>limit))throw Error('External media exceeds limit');
   const reader=response.body.getReader(),chunks=[];let size=0;
   try{for(;;){const part=await reader.read();if(part.done)break;size+=part.value.byteLength;if(size>limit)throw Error('External media exceeds limit');chunks.push(part.value)}}catch(e){await reader.cancel().catch(()=>{});throw e}finally{reader.releaseLock()}
   if(!size||(declared!==null&&Number(declared)!==size))throw Error('External media length mismatch');
   const bytes=new Uint8Array(size);let offset=0;for(const c of chunks){bytes.set(c,offset);offset+=c.byteLength}
   const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))).map(n=>n.toString(16).padStart(2,'0')).join('');if(digest!==match[1].toLowerCase())throw Error('External media hash mismatch');
   const type=source.pathname.endsWith('.webm')?'video/webm':source.pathname.endsWith('.mkv')?'video/x-matroska':'video/mp4';
   if(mediaDisposed||controller.signal.aborted)throw Error('Media read cancelled');objectUrl=URL.createObjectURL(new Blob([bytes],{type}));mediaObjectUrls.add(objectUrl);
   await mediaEvent(v,'loadedmetadata',()=>{v.src=objectUrl;v.load()});
   const reset=()=>{v.removeEventListener('error',reset);if(mediaCacheResets.get(v)===reset){mediaCacheResets.delete(v);mediaReads.delete(v)}if(mediaObjectUrls.delete(objectUrl))URL.revokeObjectURL(objectUrl);if(!mediaDisposed&&v.src===objectUrl){v.src=source.href;delete v.dataset.mediaDelivery;delete v.dataset.mediaBytes;v.dataset.mediaFailure='decode';s.textContent='影片解碼失敗，已回收暫存並還原外置原檔；可重試時間索引，或下載原檔。'}};
   mediaCacheResets.set(v,reset);v.addEventListener('error',reset);v.dataset.mediaDelivery='external-verified-runtime-cache';v.dataset.mediaBytes=String(size);return objectUrl;
  }catch(e){controller.abort();if(objectUrl&&mediaObjectUrls.delete(objectUrl))URL.revokeObjectURL(objectUrl);if(!mediaDisposed&&objectUrl&&v.src===objectUrl){v.src=source.href;delete v.dataset.mediaDelivery;delete v.dataset.mediaBytes}throw e}finally{clearTimeout(timer);mediaControllers.delete(controller)}
 })().catch(e=>{mediaReads.delete(v);throw e}));
 return mediaReads.get(v);
}
document.querySelectorAll('[data-video-target]').forEach(b=>b.onclick=async()=>{
 const v=document.getElementById(b.dataset.videoTarget),s=document.querySelector('[data-video-status="'+b.dataset.videoTarget+'"]'),request=(mediaRequests.get(v)||0)+1;mediaRequests.set(v,request);
 try{
  if(mediaDisposed)return;delete v.dataset.mediaFailure;await mediaReady(v);if(mediaDisposed||mediaRequests.get(v)!==request)return;
  const target=Number(b.dataset.videoSeconds);if(!Number.isFinite(target)||target<0||target>=v.duration)throw Error('Invalid media target');
  if(target>0&&!mediaCanSeek(v,target))await mediaExternalRead(v,s);
  if(mediaDisposed||mediaRequests.get(v)!==request)return;
  if(Math.abs(v.currentTime-target)>.05)await mediaEvent(v,'seeked',()=>{v.currentTime=target});
  if(mediaDisposed||mediaRequests.get(v)!==request)return;
  if(Math.abs(v.currentTime-target)>.25)throw Error('Media position mismatch');
  await v.play();s.textContent=v.dataset.mediaDelivery?'已從外置原檔完成大小及 SHA256 核對，時間索引已就緒。':'';
 }catch(e){if(mediaRequests.get(v)===request){if(v.dataset.mediaFailure==='decode')s.textContent='影片解碼失敗，已回收暫存並還原外置原檔；可重試時間索引，或下載原檔。';else if(e&&e.name==='NotAllowedError')s.textContent=v.dataset.mediaDelivery?'瀏覽器拒絕自動播放，已保留完成大小及 SHA256 核對的暫存；請再點時間索引以播放，或下載原檔。':'瀏覽器拒絕自動播放；請再點時間索引以播放，或下載原檔。';else s.textContent='此環境無法完成影片定位／播放，或檔案超過 64 MiB／完整性核對失敗；請下載原始影片，依時間索引定位。';}}
});`;
