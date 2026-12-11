/* Offline viewer; annotations never rewrite original evidence bytes. */
(() => {
  'use strict';
  const dialog = document.getElementById('image-viewer');
  if (!dialog || typeof dialog.showModal !== 'function') return;
  const viewport = document.getElementById('viewer-viewport');
  const title = document.getElementById('viewer-title');
  const percent = document.getElementById('viewer-percent');
  const regionToggle = document.getElementById('viewer-regions');
  let stage = null, source = null, opener = null, dimensions = null;
  let scale = 1, x = 0, y = 0, pointer = null, generation = 0;
  const arrows = board => {
    const svg = board.querySelector('.callout-arrows');
    if (!svg || !board.clientWidth || !board.clientHeight) return;
    const bounds = board.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    const width = board.clientWidth, height = board.clientHeight;
    svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
    svg.querySelectorAll('g').forEach(group => {
      const index = group.getAttribute('data-callout');
      const label = board.querySelector(`[data-label="${index}"]`);
      const region = board.querySelector(`[data-region="${index}"]`);
      if (!label || !region) return;
      const a = label.getBoundingClientRect(), b = region.getBoundingClientRect();
      const sx = (a.left + a.width / 2 - bounds.left) * width / bounds.width;
      const rail = board.querySelector('.callout-rail').getBoundingClientRect();
      const sy = (Math.max(rail.top, Math.min(a.bottom, rail.bottom)) - bounds.top) * height / bounds.height;
      const tx = (b.left + b.width / 2 - bounds.left) * width / bounds.width;
      const ty = (b.top - bounds.top) * height / bounds.height;
      const line = group.querySelector('line'), tip = group.querySelector('polygon');
      for (const [key, value] of Object.entries({x1:sx,y1:sy,x2:tx,y2:ty})) line.setAttribute(key, value);
      const angle = Math.atan2(ty-sy,tx-sx), length = 9;
      tip.setAttribute('points', `${tx},${ty} ${tx-length*Math.cos(angle-.45)},${ty-length*Math.sin(angle-.45)} ${tx-length*Math.cos(angle+.45)},${ty-length*Math.sin(angle+.45)}`);
    });
  };
  const layout = board => {
    const rail = board.querySelector('.callout-rail');
    const height = rail ? Math.max(rail.offsetHeight + 12, 72) : 0;
    board.style.setProperty('--callout-height', `${height}px`);
    return height;
  };
  const alignReferenceRails = () => {
    document.querySelectorAll('.reference-pair').forEach(pair => {
      if (typeof pair.querySelectorAll !== 'function') return;
      const boards = Array.from(pair.querySelectorAll('.reference-media>.image-stage'));
      const heights = boards.map(layout);
      if (boards.length === 2 && window.matchMedia && window.matchMedia('(min-width:741px)').matches
          && window.CSS && window.CSS.supports('grid-template-rows', 'subgrid')) {
        const height = Math.max(...heights);
        boards.forEach(board => board.style.setProperty('--callout-height', `${height}px`));
      }
      boards.forEach(arrows);
    });
  };
  const draw = () => {
    if (!stage || !dimensions) return;
    stage.style.setProperty('--callout-font-size', `${14/scale}px`);
    stage.style.setProperty('--callout-max-height', `${Math.min(160, viewport.clientHeight*.3)/scale}px`);
    dimensions.rail = layout(stage);
    const maxX = Math.max(0, (dimensions.width * scale + viewport.clientWidth) / 2 - 40);
    const maxY = Math.max(0, ((dimensions.height + dimensions.rail) * scale + viewport.clientHeight) / 2 - 40);
    x = Math.max(-maxX, Math.min(maxX, x)); y = Math.max(-maxY, Math.min(maxY, y));
    stage.style.transform = `translate(-50%,-50%) translate(${x}px,${y}px) scale(${scale})`;
    percent.textContent = `${Math.round(scale * 100)}%`;
    const overlay = stage.querySelector('.annotations');
    if (overlay) overlay.hidden = !regionToggle.checked;
    arrows(stage);
  };
  const changeScale = value => { scale = Math.max(.01, Math.min(8, value)); draw(); };
  const fit = () => {
    if (!stage || !dimensions) return;
    // Original dimensions are authoritative, even before the cloned img decodes.
    stage.style.width = `${dimensions.width}px`;
    stage.style.height = `${dimensions.height}px`;
    dimensions.rail = layout(stage);
    x = 0; y = 0;
    for (let pass=0;pass<24;pass++) {
      const next = Math.max(.01, Math.min((viewport.clientWidth-24)/dimensions.width,
                        (viewport.clientHeight-24)/(dimensions.height+dimensions.rail),1));
      const previous = scale; changeScale(next);
      if (Math.abs(previous-scale)<.00001) break;
    }
  };
  const message = text => {
    const node = document.createElement('p'); node.className = 'viewer-status';
    node.setAttribute('role','status'); node.textContent = text; viewport.replaceChildren(node);
  };
  const open = card => {
    const img = card.querySelector('.image-stage>img');
    if (!img) return;
    const request = ++generation;
    opener = document.activeElement; source = card; stage = null; dimensions = null;
    pointer = null; x = 0; y = 0; scale = 1; percent.textContent = '載入中';
    regionToggle.disabled = true; regionToggle.checked = false;
    title.textContent = (card.querySelector('h4') || card.querySelector('h3')).textContent;
    message('圖片載入中…');
    if (!dialog.open) dialog.showModal();
    const render = () => {
      if (request !== generation || !dialog.open) return;
      if (!img.naturalWidth || !img.naturalHeight) { percent.textContent = '無法載入'; message('圖片載入失敗，請關閉後重新開啟或檢查原始附件。'); return; }
      dimensions = {width:img.naturalWidth, height:img.naturalHeight, rail:0};
      stage = card.querySelector('.image-stage').cloneNode(true);
      stage.removeAttribute('role'); stage.removeAttribute('tabindex'); stage.removeAttribute('aria-label');
      stage.querySelector('img').draggable = false;
      viewport.replaceChildren(stage);
      const toggle = card.querySelector('.toggle-regions');
      regionToggle.checked = toggle ? toggle.checked : false; regionToggle.disabled = !toggle;
      fit();
      const rail = stage.querySelector('.callout-rail');
      if (rail) rail.addEventListener('scroll', () => { if (request === generation && stage) arrows(stage); });
      stage.querySelector('img').addEventListener('load', () => { if (request === generation && stage) arrows(stage); }, {once:true});
    };
    if (img.complete) render();
    else {
      img.addEventListener('load', render, {once:true});
      img.addEventListener('error', () => { if (request === generation && dialog.open) { percent.textContent='無法載入'; message('圖片載入失敗，請檢查原始附件。'); } }, {once:true});
    }
    document.getElementById('viewer-close').focus();
  };
  document.documentElement.classList.add('viewer-ready');
  document.querySelectorAll('.image-card').forEach(card => {
    const area = card.querySelector('.image-stage');
    area.setAttribute('role', 'button'); area.setAttribute('tabindex', '0');
    area.setAttribute('aria-label', '放大檢視：' + area.querySelector('img').alt);
    layout(area); arrows(area);
    const image = area.querySelector('img');
    image.addEventListener('load', () => { layout(area); alignReferenceRails(); arrows(area); });
    area.addEventListener('click', () => open(card));
    area.addEventListener('keydown', event => { if (event.key==='Enter' || event.key===' ') { event.preventDefault(); open(card); } });
    card.querySelector('.open-image').addEventListener('click', () => open(card));
    const toggle = card.querySelector('.toggle-regions');
    if (toggle) toggle.addEventListener('change', () => { card.querySelector('.annotations').hidden = !toggle.checked; });
  });
  alignReferenceRails();
  document.getElementById('viewer-zoom-in').addEventListener('click', () => changeScale(scale*1.25));
  document.getElementById('viewer-zoom-out').addEventListener('click', () => changeScale(scale/1.25));
  document.getElementById('viewer-fit').addEventListener('click', fit);
  document.getElementById('viewer-actual').addEventListener('click', () => { x=0;y=0;changeScale(1); });
  regionToggle.addEventListener('change', () => {
    if (source) {
      const toggle=source.querySelector('.toggle-regions'), overlay=source.querySelector('.annotations');
      if (toggle) toggle.checked=regionToggle.checked;
      if (overlay) overlay.hidden=!regionToggle.checked;
    }
    draw();
  });
  viewport.addEventListener('wheel', event => { if(event.target && event.target.closest('.callout-rail')) return; if(stage) {event.preventDefault();changeScale(scale*(event.deltaY<0?1.12:1/1.12));} }, {passive:false});
  viewport.addEventListener('pointerdown', event => {
    if(!stage || !event.isPrimary || event.button!==0 || (event.target && event.target.closest('.callout-rail')))return;
    event.preventDefault();pointer={id:event.pointerId,startX:event.clientX,startY:event.clientY,x,y};
    viewport.setPointerCapture(event.pointerId);viewport.classList.add('dragging');
  });
  viewport.addEventListener('pointermove', event => { if(pointer&&pointer.id===event.pointerId){x=pointer.x+event.clientX-pointer.startX;y=pointer.y+event.clientY-pointer.startY;draw();} });
  const release=()=>{pointer=null;viewport.classList.remove('dragging');};
  for(const name of ['pointerup','pointercancel','lostpointercapture'])viewport.addEventListener(name,release);
  const cleanup=()=>{generation++;release();viewport.replaceChildren();stage=null;source=null;dimensions=null;if(opener&&opener.isConnected)opener.focus();};
  const close=()=>{cleanup();if(dialog.open)dialog.close();};
  document.getElementById('viewer-close').addEventListener('click',close);
  dialog.addEventListener('cancel',event=>{event.preventDefault();close();});
  // Ignore a queued close event from an earlier dialog once a new image is open.
  dialog.addEventListener('close',()=>{if(!dialog.open&&(stage||source))cleanup();});
  window.addEventListener('resize',()=>{document.querySelectorAll('.image-card .image-stage').forEach(board=>{layout(board);arrows(board);});alignReferenceRails();if(dialog.open)fit();});
})();
