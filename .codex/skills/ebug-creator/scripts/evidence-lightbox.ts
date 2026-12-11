import {createHash} from 'node:crypto';
/** Fixed, data-free UI script. No network, storage, decisions or publication. */
export const lightboxScript=`(()=>{
const box=document.getElementById('evidence-lightbox'),image=box.querySelector('img'),caption=box.querySelector('[data-caption]'),toggle=box.querySelector('[data-size]');let opener=null,overflow='';
document.querySelectorAll('[data-evidence-zoom]').forEach(button=>button.addEventListener('click',()=>{
const source=button.querySelector('img');if(!source||!source.src.startsWith('data:image/'))return;
opener=button;overflow=document.body.style.overflow;image.src=source.src;image.alt=source.alt;caption.textContent=source.alt;box.classList.remove('native');toggle.textContent='原尺寸';box.showModal();document.body.style.overflow='hidden';
}));
box.querySelector('[data-close]').addEventListener('click',()=>box.close());
box.addEventListener('click',event=>{if(event.target===box)box.close();});
toggle.addEventListener('click',()=>{const native=box.classList.toggle('native');toggle.textContent=native?'適合視窗':'原尺寸';});
box.addEventListener('close',()=>{image.removeAttribute('src');caption.textContent='';box.classList.remove('native');document.body.style.overflow=overflow;if(opener&&opener.isConnected)opener.focus();opener=null;});
})();`;
export const lightboxHash=createHash('sha256').update(lightboxScript).digest('base64');
export const legacyLightboxStyles='.evidence-zoom{border:0;background:transparent;padding:0;width:100%;cursor:zoom-in}.evidence-zoom img{max-height:460px;object-fit:contain}.evidence-zoom:focus-visible{outline:3px solid #1764bd}.lightbox{width:94vw;max-width:1600px;max-height:94vh;padding:12px;border:0;border-radius:12px}.lightbox::backdrop{background:rgba(0,0,0,.8)}.lightbox-bar{display:flex;gap:12px;align-items:center;flex-wrap:wrap}.lightbox-bar p{flex:1}.lightbox-bar button{font:inherit;padding:8px 14px}.lightbox-view{overflow:auto;max-height:78vh;text-align:center;touch-action:pan-x pan-y pinch-zoom}.lightbox-view img{max-width:100%;max-height:75vh;height:auto}.lightbox.native img{max-width:none;max-height:none}@media print{dialog,.evidence-zoom::after{display:none}}';
export const lightboxStyles=legacyLightboxStyles.replace('.lightbox{','.lightbox{box-sizing:border-box;');
export const lightboxMarkup='<dialog id="evidence-lightbox" class="lightbox" aria-label="證據圖片放大"><div class="lightbox-bar"><p data-caption></p><button type="button" data-size>原尺寸</button><button type="button" data-close aria-label="關閉放大圖片">關閉 ×</button></div><div class="lightbox-view"><img alt=""></div></dialog>';

// V2 adds geometry-only red overlays; original image bytes stay unchanged.
export const annotatedLightboxStyles=lightboxStyles+'.evidence-frame,.lightbox-frame{position:relative;display:inline-block;max-width:100%;vertical-align:top}.evidence-frame img,.lightbox-frame img{display:block}.issue-box{position:absolute;box-sizing:border-box;border:3px solid #ff2828;pointer-events:none}.lightbox.native .lightbox-frame{max-width:none}.box-layer{position:absolute;inset:0;pointer-events:none}';
export const legacyAnnotatedLightboxStyles=annotatedLightboxStyles.replace('box-sizing:border-box;width:94vw','width:94vw');
export const annotatedLightboxMarkup=lightboxMarkup.replace('<div class="lightbox-view"><img alt=""></div>','<div class="lightbox-view"><div class="lightbox-frame"><img alt=""><div class="box-layer" data-box-layer></div></div></div>');
export const annotatedLightboxScript=lightboxScript.replace("toggle=box.querySelector('[data-size]');","toggle=box.querySelector('[data-size]'),layer=box.querySelector('[data-box-layer]');").replace("opener=button;overflow=", "layer.replaceChildren();let boxes;try{boxes=JSON.parse(button.dataset.boxes||'[]');}catch{return;}if(!Array.isArray(boxes)||boxes.length>20)return;for(const b of boxes){if(!b||!['left','top','width','height'].every(k=>Number.isFinite(b[k])&&b[k]>=0&&b[k]<=100)||b.width<=0||b.height<=0||b.left+b.width>100.000001||b.top+b.height>100.000001)return;const mark=document.createElement('span');mark.className='issue-box';for(const k of ['left','top','width','height'])mark.style[k]=b[k]+'%';layer.append(mark);}opener=button;overflow=").replace("image.removeAttribute('src');", "image.removeAttribute('src');layer.replaceChildren();");
export const annotatedLightboxHash=createHash('sha256').update(annotatedLightboxScript).digest('base64');
export const comparisonLightboxScript=annotatedLightboxScript.replace("layer.replaceChildren();let boxes;", "if(!/^[1-9][0-9]{0,3}$/.test(button.dataset.figureNumber||''))return;layer.replaceChildren();let boxes;").replace("mark.className='issue-box';", "mark.className='issue-box';mark.setAttribute('data-number',button.dataset.figureNumber);");
export const comparisonLightboxHash=createHash('sha256').update(comparisonLightboxScript).digest('base64');
