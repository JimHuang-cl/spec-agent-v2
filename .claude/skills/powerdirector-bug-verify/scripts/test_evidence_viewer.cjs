/* Synthetic DOM regression: executes the shipped viewer, no browser/network. */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
class Element {
  constructor() { this.events = {}; this.style = {setProperty(name,value){this[name]=value;}}; this.checked = true; this.hidden = false; this.classList = {add(){}, remove(){}}; }
  addEventListener(name, fn) { (this.events[name] ||= []).push(fn); }
  fire(name, event = {}) { for (const fn of this.events[name] || []) fn(event); }
  setAttribute(name,value) { this[name]=value; }
  removeAttribute() {}
  focus() {}
  setPointerCapture() {}
  replaceChildren(child) { this.child = child; }
}
function makeStage(hidden = false) {
  const stage = new Element(), img = new Element(), overlay = new Element(), rail = new Element();
  // Long labels require more height as physical font size is compensated at low zoom.
  Object.defineProperty(rail, "offsetHeight", {get(){return Math.min(parseFloat(stage.style["--callout-font-size"] || "14")*18, parseFloat(stage.style["--callout-max-height"] || "10000"));}});
  Object.assign(img, {complete:true, naturalWidth:1200, naturalHeight:800});
  overlay.hidden = hidden;
  stage.querySelector = sel => sel === 'img' ? img : (sel === '.annotations' ? overlay : (sel === '.callout-rail' ? rail : null));
  stage.cloneNode = () => { const clone=makeStage(overlay.hidden); clone.querySelector('img').naturalWidth=0; clone.querySelector('img').naturalHeight=0; return clone; };
  return stage;
}
const stage = makeStage(), toggle = new Element(), openButton = new Element(), heading = {textContent:'Synthetic test image'};
const card = {querySelector(sel) {
  return ({'.image-stage':stage, '.image-stage>img':stage.querySelector('img'), '.toggle-regions':toggle,
           '.open-image':openButton, '.annotations':stage.querySelector('.annotations'), 'h4':heading})[sel];
}};
const ids = {};
for (const name of ['image-viewer','viewer-viewport','viewer-title','viewer-percent','viewer-regions',
                    'viewer-zoom-in','viewer-zoom-out','viewer-fit','viewer-actual','viewer-close']) ids[name] = new Element();
const dialog = ids['image-viewer'], viewport = ids['viewer-viewport'];
dialog.showModal = () => { dialog.open = true; };
dialog.close = () => { dialog.open = false; dialog.fire('close'); };
Object.assign(viewport, {clientWidth:1000, clientHeight:600});
const peer = makeStage(), peerQuery = peer.querySelector;
peer.querySelector = sel => sel === '.callout-rail' ? null : peerQuery(sel);
const referencePair = {querySelectorAll:() => [stage, peer]};
const document = {createElement:() => new Element(), getElementById:id => ids[id], querySelectorAll:sel => sel === '.image-card' ? [card] : sel === '.reference-pair' ? [referencePair] : [stage, peer], activeElement:{isConnected:true, focus(){}}, documentElement:new Element()};
let wide = true;
const windowEvents = {};
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../assets/evidence-viewer.js'), 'utf8'), {document, window:{addEventListener(name,callback){windowEvents[name]=callback;},matchMedia:()=>({matches:wide}),CSS:{supports:()=>true}}});
assert.equal(peer.style['--callout-height'],stage.style['--callout-height'],'desktop reference peer reserves the same annotation space');
wide=false; windowEvents.resize();
assert.equal(peer.style['--callout-height'],'0px','mobile single-column peer has no inherited annotation gap');
wide=true; windowEvents.resize();
assert.equal(peer.style['--callout-height'],stage.style['--callout-height'],'desktop alignment is restored after a mobile roundtrip');
openButton.fire('click');
assert.equal(dialog.open, true);
assert.equal(ids['viewer-title'].textContent, heading.textContent, 'new h4 card label is shown when opening the viewer');
const fit = ids['viewer-percent'].textContent;
const fitStage = viewport.child;
const fitScale = Number(fitStage.style.transform.match(/scale\(([^)]+)\)/)[1]);
assert.ok((800+parseFloat(fitStage.style['--callout-height']))*fitScale <= viewport.clientHeight-24+1, 'fit must contain image and long external labels');
const railTarget = {closest: sel => sel === '.callout-rail' ? {} : null};
viewport.fire('wheel', {target:railTarget,deltaY:-1,preventDefault(){throw Error('label scroll must not zoom image');}});
assert.equal(ids['viewer-percent'].textContent,fit);
viewport.fire('pointerdown', {target:railTarget,isPrimary:true,button:0,pointerId:9,clientX:0,clientY:0,preventDefault(){throw Error('label selection must not drag image');}});
ids['viewer-zoom-in'].fire('click');
assert.ok(parseInt(ids['viewer-percent'].textContent) > parseInt(fit));
ids['viewer-zoom-out'].fire('click');
assert.equal(ids['viewer-percent'].textContent, fit);
ids['viewer-actual'].fire('click');
assert.equal(ids['viewer-percent'].textContent, '100%');
viewport.fire('pointerdown', {isPrimary:true, button:0, pointerId:1, clientX:100, clientY:100, preventDefault(){}});
viewport.fire('pointermove', {pointerId:1, clientX:240, clientY:160});
assert.ok(viewport.child.style.transform.includes('translate(140px,60px)'));
viewport.fire('pointerup');
ids['viewer-fit'].fire('click');
assert.ok(viewport.child.style.transform.includes('translate(0px,0px)'));
ids['viewer-regions'].checked = false;
ids['viewer-regions'].fire('change');
assert.equal(toggle.checked, false);
assert.equal(stage.querySelector('.annotations').hidden, true);
assert.equal(viewport.child.querySelector('.annotations').hidden, true);
ids['viewer-close'].fire('click');
openButton.fire('click');
assert.equal(ids['viewer-regions'].checked, false);
assert.equal(viewport.child.querySelector('.annotations').hidden, true);
ids['viewer-regions'].checked = true;
ids['viewer-regions'].fire('change');
assert.equal(toggle.checked, true);
assert.equal(stage.querySelector('.annotations').hidden, false);
ids['viewer-close'].fire('click');
toggle.checked = false;
toggle.fire('change');
openButton.fire('click');
assert.equal(ids['viewer-regions'].checked, false);
// The clone has no decoded natural dimensions: it must still initialize at center.
assert.equal(viewport.child.style.width, '1200px');
assert.ok(viewport.child.style.transform.includes('translate(0px,0px)'));
// A queued close event from the previous modal must not clear a newly opened one.
dialog.fire('close');
assert.ok(viewport.child);
ids['viewer-close'].fire('click');
const originalImage=stage.querySelector('img');
originalImage.complete=false; originalImage.naturalWidth=0; originalImage.naturalHeight=0;
openButton.fire('click');
assert.equal(ids['viewer-percent'].textContent, '載入中');
ids['viewer-close'].fire('click');
originalImage.complete=true; originalImage.naturalWidth=1200; originalImage.naturalHeight=800;
originalImage.fire('load');
assert.equal(dialog.open,false);
assert.equal(viewport.child,undefined);
openButton.fire('click');
assert.ok(viewport.child.style.transform.includes('translate(0px,0px)'));
ids['viewer-close'].fire('click');
originalImage.complete=false; originalImage.naturalWidth=0; originalImage.naturalHeight=0;
openButton.fire('click'); originalImage.fire('error');
assert.equal(ids['viewer-percent'].textContent,'無法載入');
assert.ok(viewport.child.textContent.includes('圖片載入失敗'));
ids['viewer-close'].fire('click');
console.log('PASS: shipped viewer zoom, drag, reset, frame round trip, undecoded clone, loading/error and stale-close protection');
