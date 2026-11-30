/* Section paging, adapted from the user's ads.rednote.life reference.
 * Keep document scrolling: sticky tools, anchors and editable text retain their lifecycle.
 * No fixed-height clipping, no transforms on the page, no shared reference mutations. */
(function(){
 'use strict';
 if(window.RedAdsSectionScroll)return;
 const wide=matchMedia('(min-width:1024px)'),reduced=matchMedia('(prefers-reduced-motion:reduce)');
 const page=document.querySelector('.ads-page');if(!page)return;
 const GAP=220,THRESHOLD=18;
 let animation=false,lastWheel=-Infinity,total=0,nativeGesture=false,frame=0,gestureUsed=false;
 const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
 const top=n=>n.getBoundingClientRect().top+scrollY;
 const bottom=n=>n.getBoundingClientRect().bottom+scrollY;
 function groups(){
  const tools=document.querySelector('#tools'),cards=document.querySelector('#tool-cards'),track=document.querySelector('.ads-tool-story-track');
  const pinned=wide.matches&&cards?.dataset.scheme==='b'&&track;
  return [
   ['top',document.querySelector('#top')],['benefits',document.querySelector('#why-red-ads')],
   ...(cards?.dataset.scheme==='a'&&wide.matches
    ?Array.from(cards.querySelectorAll(':scope > article'),card=>['tool-'+card.id,card])
    :[['tools',pinned?track:tools,pinned?track:cards]]),
   ['steps',document.querySelector('#get-started')],['lead',document.querySelector('#approach')],
   ['faq',document.querySelector('#faq'),document.querySelector('#footer')]
  ].filter(([,n])=>n).map(([id,start,end])=>{
   if(id.startsWith('tool-')){
    // Read the layout bounds, not a temporary reveal translate or the padding
    // of the combined three-tool section. Each tool is its own reading unit.
    const bounds=Array.from(start.querySelectorAll(':scope > .technology-feature__media,:scope > .technology-feature__text'),node=>{
     const rect=node.getBoundingClientRect(),scale=rect.width/node.offsetWidth||1;
     const transform=getComputedStyle(node).transform;
     const dy=transform==='none'?0:new DOMMatrixReadOnly(transform).m42*scale;
     return{top:rect.top+scrollY-dy,bottom:rect.bottom+scrollY-dy};
    });
    const first=Math.min(...bounds.map(b=>b.top)),last=Math.max(...bounds.map(b=>b.bottom));
    return{id,start:first,end:last,readingEnd:last,pinned:false};
   }
   const last=end||start,scale=last.getBoundingClientRect().width/last.offsetWidth||1,padding=parseFloat(getComputedStyle(last).paddingBottom)*scale||0;const firstScale=start.getBoundingClientRect().width/start.offsetWidth||1,head=parseFloat(getComputedStyle(start).paddingTop)*firstScale||0;return{id,start:top(start)+head,end:bottom(last)-padding,readingEnd:bottom(last)-padding,pinned:id==='tools'&&!!pinned}});
 }
 function stops(){
  const max=Math.max(0,document.documentElement.scrollHeight-innerHeight),nav=document.querySelector('#site-header')?.getBoundingClientRect().height||0;
  const list=[];
  for(const g of groups()){
   // Reading stops overlap slightly on tall modules so no text disappears between pages.
   const available=innerHeight-nav,contentHeight=g.readingEnd-g.start;
   const start=clamp(g.id==='top'?0:contentHeight<=available?g.start-nav-(available-contentHeight)/2:g.start-nav-24,0,max),end=clamp(g.readingEnd-innerHeight+24,0,max);
   if(g.pinned){list.push(...(window.RedAdsToolPages?.stops||[]).map(y=>clamp(y,0,max)));continue}
   list.push(start);
   if(!g.pinned){const step=Math.max(120,innerHeight-nav-48);for(let y=start+step;y<end-2;y+=step)list.push(y);if(end>start+2)list.push(end)}
  }
  list.push(max);return [...new Set(list.map(n=>Math.round(n)))].sort((a,b)=>a-b).filter((n,i,a)=>!i||n-a[i-1]>2);
 }
 function toolTarget(node){
  if(!wide.matches||document.querySelector('#tool-cards')?.dataset.scheme!=='a')return null;
  const id='tool-'+node.id,g=groups().find(g=>g.id===id);
  if(!g)return null;
  const nav=document.querySelector('#site-header')?.getBoundingClientRect().height||0;
  const available=innerHeight-nav,height=g.end-g.start;
  return clamp(height<=available?g.start-nav-(available-height)/2:g.start-nav-24,0,Math.max(0,document.documentElement.scrollHeight-innerHeight));
 }
 function finish(){animation=false;total=0;}
 function cancel(){
  cancelAnimationFrame(frame);total=0;
  if(animation){animation=false;scrollTo({top:scrollY,behavior:'instant'})}
 }
 function move(target){
  const max=Math.max(0,document.documentElement.scrollHeight-innerHeight),to=clamp(target,0,max);
  if(Math.abs(to-scrollY)<2)return;
  if(reduced.matches){scrollTo({top:to,behavior:'instant'});return}
  // A bounded animation avoids distance-dependent browser smooth-scroll delays.
  cancelAnimationFrame(frame);animation=true;
  const from=scrollY,started=performance.now(),duration=400;
  function tick(now){
   if(!animation)return;
   const t=clamp((now-started)/duration,0,1),ease=1-Math.pow(1-t,3);
   scrollTo({top:from+(to-from)*ease,behavior:'instant'});
   if(t<1)frame=requestAnimationFrame(tick);else{scrollTo({top:to,behavior:'instant'});finish()}
  }
  frame=requestAnimationFrame(tick);
 }
 function nativeZone(target,dir){
  if(document.querySelector('dialog[open]')||document.querySelector('#main-navigation.is-open'))return true;
  for(let n=target instanceof Element?target:target?.parentElement;n&&n!==document.body;n=n.parentElement){
   if(n.matches('input,textarea,select,[contenteditable]:not([contenteditable="false"]),video,audio,[role="slider"],#ads-motion-lab'))return true;
   const style=getComputedStyle(n);if(/auto|scroll/.test(style.overflowY)&&n.scrollHeight>n.clientHeight+2){
    // An inner reading area owns the entire gesture, including the gesture that reaches its edge.
    if((dir>0&&n.scrollTop+n.clientHeight<n.scrollHeight-2)||(dir<0&&n.scrollTop>2))return true;
   }
  }
  return false;
 }
 function pageBy(dir){const y=scrollY,points=stops(),target=dir>0?points.find(p=>p>y+3):points.findLast(p=>p<y-3);if(target!==undefined)move(target)}
 function wheel(e){
  if(!page.isConnected||!wide.matches||e.defaultPrevented||e.ctrlKey||e.metaKey||Math.abs(e.deltaX)>Math.abs(e.deltaY)||!e.deltaY)return;
  const dir=Math.sign(e.deltaY),now=performance.now(),gap=now-lastWheel;
  const delta=Math.abs(e.deltaY)*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1);
  // A gesture ends only after its events (including inertial tails) go quiet.
  // Neither magnitude nor a direction wobble starts another gesture.
  if(gap>GAP&&!animation){total=0;nativeGesture=false;gestureUsed=false}
  lastWheel=now;
  if(animation||gestureUsed){e.preventDefault();return}
  if(nativeGesture)return;
  if(nativeZone(e.composedPath()[0],dir)){nativeGesture=true;return}
  e.preventDefault();total+=Math.min(delta,80);
  if(total<THRESHOLD)return;
  gestureUsed=true;total=0;pageBy(dir);
 }

 function key(e){
  if(!page.isConnected||!wide.matches||e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey)return;
  let dir=['ArrowDown','PageDown',' '].includes(e.key)?1:['ArrowUp','PageUp'].includes(e.key)?-1:0;if(e.key===' '&&e.shiftKey)dir=-1;
  const target=e.composedPath()[0];
  if(['Home','End','Tab','Escape'].includes(e.key)){cancel();return}
  if(!dir||nativeZone(target,dir)||(target instanceof Element&&target.closest('button,a,[role="button"],[role="tab"],[role="menuitem"],summary')))return;
  e.preventDefault();if(e.repeat)return;if(animation)return;pageBy(dir);
 }
 // Recompute destinations for every gesture: FAQ, fonts, scheme and viewport can change heights.
 addEventListener('wheel',wheel,{passive:false});addEventListener('keydown',key);
 addEventListener('pointerdown',cancel,{passive:true});addEventListener('touchstart',cancel,{passive:true});
 addEventListener('resize',cancel,{passive:true});addEventListener('hashchange',cancel);addEventListener('popstate',cancel);
 document.addEventListener('click',e=>{if(e.target.closest?.('a,button'))cancel()},true);
 // Read-only diagnostics also let capture/QA confirm the active rules without shifting layout.
 window.RedAdsSectionScroll=Object.freeze({get enabled(){return page.isConnected&&wide.matches},get stops(){return stops()},get groups(){return groups()},duration:400,toolTarget});
})();
