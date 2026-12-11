import test from 'node:test';
import assert from 'node:assert/strict';
import {galleryMarkupAllowed} from '../scripts/html-gallery-policy.ts';
test('quoted attribute prose remains inert across quote styles',()=>{
 for(const h of ['<img alt="onClick=&quot;apply&quot;" src="data:image/png;base64,AA==">',"<button aria-label='onError=description'>text</button>",'<img alt="src=https://example.invalid" src="data:image/png;base64,AA==">'])assert.equal(galleryMarkupAllowed(h),true);
});
test('gallery rejects external resources, executable attributes and unsupported controls',()=>{
 for(const h of ["<img src='https://example.invalid'>",'<img SRC=//example.invalid/x>','<img src="file:///private.png">','<img src="relative.png">','<img src="&#x68;ttps://example.invalid">','<img src="data:image/png;base64,AA==" srcset="x 2x">','<img onerror="bad()">',"<img ONLOAD='bad()'>",'<form></form>','<iframe></iframe>','<img src="data:image/png;base64,AA==" src="https://example.invalid">','<style>@import "https://example.invalid";</style>'])assert.equal(galleryMarkupAllowed(h),false,h);
});
