/* Native HTML glass between SVG background and foreground planes.
 * The foreignObject path was pixel-tested to have no backdrop effect in Chrome.
 * Original SVG nodes and role matrices remain the source for motion. */
(() => {
 'use strict';
 const states=new WeakMap();
 let observer,sequence=0;
 const matrixText=m=>`matrix(${m.a} ${m.b} ${m.c} ${m.d} ${m.e} ${m.f})`;
 function scope(svg,prefix){
  const ids=new Map([...svg.querySelectorAll('[id]')].map(e=>[e.id,prefix+e.id]));
  for(const e of[svg,...svg.querySelectorAll('*')])for(const a of[...e.attributes]){
   let value=a.value;
   if(a.name==='id')value=ids.get(value);
   else{
    value=value.replace(/url\(#([^)]*)\)/g,(_,id)=>`url(#${ids.get(id)||id})`);
    if(a.localName==='href'&&value.startsWith('#'))value='#'+(ids.get(value.slice(1))||value.slice(1));
   }
   if(value!==a.value){
    if(a.namespaceURI)e.setAttributeNS(a.namespaceURI,a.name,value);
    else e.setAttribute(a.name,value);
   }
  }
 }
 function prepare(svg,grid){
  if(states.has(svg))return;
  const glassGroups=[...svg.querySelectorAll('[data-art-glass-box]')].filter(g=>g.querySelector('foreignObject'));
  if(!glassGroups.length)return;
  const stack=document.createElement('div');stack.className='ads-benefit-glass-stack';
  stack.style.cssText=`position:relative;min-width:0;min-height:0;width:${grid.dataset.scheme==='a'?'76%':'100%'};height:${grid.dataset.scheme==='a'?'76%':'100%'};`;
  svg.before(stack);stack.append(svg);
  const background=svg.cloneNode(true);
  background.removeAttribute('class');background.classList.add('ads-benefit-glass-background');
  scope(background,`ads-glass-background-${sequence++}-`);
  const roles=new Set(glassGroups.map(g=>g.dataset.artElement));
  for(const group of[...background.querySelectorAll('[data-art-element]')]){
   if(!roles.has(group.dataset.artElement))continue;
   for(const defs of[...group.querySelectorAll('defs')])background.append(defs);
   group.remove();
  }
  background.querySelectorAll('foreignObject').forEach(e=>e.remove());
  for(const layer of[background,svg]){
   layer.style.width='100%';layer.style.height='100%';layer.style.position='absolute';layer.style.inset='0';
  }
  background.style.pointerEvents='none';background.setAttribute('aria-hidden','true');stack.prepend(background);
  svg.setAttribute('data-native-glass-foreground',[...roles].join(' '));
  const glasses=glassGroups.map(group=>{
   const div=document.createElement('div');div.className='ads-benefit-native-glass';div.dataset.glassRole=group.dataset.artElement;div.setAttribute('aria-hidden','true');
   div.style.cssText='position:absolute;pointer-events:none;transform-origin:0 0;background:rgba(255,255,255,0.24);backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px);';
   if(group.dataset.artElement==='spark')div.style.borderRadius='50%';
   if(group.dataset.artGlassPath){
    // A same-element alpha mask clips the backdrop paint as well as its tint.
    // Chrome's path() clip left rectangular backdrop pixels outside the pin.
    const mask=`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1 1" preserveAspectRatio="none"><path d="${group.dataset.artGlassPath}" fill="white" fill-rule="evenodd"/></svg>`)}")`;
    div.style.maskImage=mask;div.style.webkitMaskImage=mask;
    div.style.maskSize='100% 100%';div.style.webkitMaskSize='100% 100%';
    div.style.maskRepeat='no-repeat';div.style.webkitMaskRepeat='no-repeat';
   }
   stack.insertBefore(div,svg);
   return{div,role:group.dataset.artElement,box:group.dataset.artGlassBox.split(/\s+/).map(Number)};
  });
  states.set(svg,{stack,background,glasses});
 }
 function update(svg){
  const state=states.get(svg);if(!state)return;
  const {background,glasses}=state,rootMatrix=svg.getCTM();if(!rootMatrix)return;
  const inverse=rootMatrix.inverse();
  const matrixFor=group=>inverse.multiply(group.parentElement.getCTM());
  background.querySelectorAll('[data-art-element]').forEach(group=>{
   const original=svg.querySelector(`[data-art-element="${group.dataset.artElement}"]`);
   // SVGMatrix.toString() is "[object SVGMatrix]" in Chrome, not a transform.
   if(original)group.setAttribute('transform',matrixText(matrixFor(original)));
  });
  const overflow=svg.getAttribute('overflow');
  if(overflow===null)background.removeAttribute('overflow');else background.setAttribute('overflow',overflow);
  // preserveAspectRatio=xMidYMid meet: the 52x52 drawing is letterboxed inside
  // the 5:4 media rectangle. Use the uniform scale and its centering offsets.
  const svgStyle=getComputedStyle(svg),viewportWidth=parseFloat(svgStyle.width),viewportHeight=parseFloat(svgStyle.height);
  const scale=Math.min(viewportWidth,viewportHeight)/52;
  const offsetX=(viewportWidth-52*scale)/2,offsetY=(viewportHeight-52*scale)/2;
  let zoom=1;for(let e=svg;e;e=e.parentElement){const z=Number.parseFloat(getComputedStyle(e).zoom);if(z>0)zoom*=z;}
  for(const glass of glasses){
   const original=[...svg.querySelectorAll(`[data-art-element="${glass.role}"]`)].find(g=>g.querySelector('foreignObject'));if(!original)continue;
   const m=matrixFor(original),[x,y,w,h]=glass.box,left=offsetX+x*scale,top=offsetY+y*scale,width=w*scale,height=h*scale,style=glass.div.style;
   style.left=left+'px';style.top=top+'px';style.width=width+'px';style.height=height+'px';
   style.transform=`matrix(${m.a},${m.b},${m.c},${m.d},${(m.a-1)*(left-offsetX)+m.c*(top-offsetY)+m.e*scale},${m.b*(left-offsetX)+(m.d-1)*(top-offsetY)+m.f*scale})`;
   const blur=`blur(${3/zoom}px)`;style.backdropFilter=blur;style.webkitBackdropFilter=blur;
  }
 }
 window.RedAdsBenefitBackdrop={
  observe(grid){
   observer?.disconnect();observer=new ResizeObserver(entries=>entries.forEach(entry=>update(entry.target)));
   grid.querySelectorAll('.ads-benefit-visual').forEach(svg=>{prepare(svg,grid);update(svg);observer.observe(svg);});
  },
  update(media){const svg=media.querySelector('.ads-benefit-visual');if(svg)update(svg);}
 };
})();
