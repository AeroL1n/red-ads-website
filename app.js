/* Business content/behaviors only. Reference 1 original CSS owns component appearance. */
(() => {
 'use strict';
 const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
 const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const dictionaries=window.REDADS_COPY;
 if(!dictionaries)return;
 let language='en';
 try{language=new URLSearchParams(location.search).get('lang')||'en';}catch(_){}
 if(!dictionaries[language])language='en';
 let copy=dictionaries[language],faqOpen=-1;
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 const arrow='<img class="discovery-btn-arrow" src="shared-assets/discovery/arrow-red.svg" width="12" height="12" alt="">';
 const button=(text,url)=>`<a class="btn-outline btn-outline--lg" href="${url}">${esc(text)}${arrow}</a>`;
 const textLink=(text,url)=>`<a class="ads-text-link" href="${url}">${esc(text)}${arrow}</a>`;
 const toolPoint=(label,body,photo)=>`<strong>${esc(label)}</strong>${photo?`<span class="ads-tool-feature-copy">  ${esc(body)}</span>`:` ${esc(body)}`}`;
 const points=items=>items.map(([title,body])=>`<p><span>${esc(title)}</span>${language==='zh'?'：':' '}${esc(body)}</p>`).join('');
 const groupedPoints=items=>items.map(([title,body])=>`<p><strong>${esc(title)}</strong> ${esc(body)}</p>`).join('');
 const benefitGrid=$('#benefit-grid');
 const toolGrid=$('#tool-cards');
 const toolCards=$$('article',toolGrid);
 const toolPanels=toolCards.map(card=>$('.ads-tool-detail',card));
 function bindCardPreview(card,trigger,isEnabled,setDetails){
  card.addEventListener('pointerenter',event=>{
   if(event.pointerType==='mouse'&&isEnabled())setDetails(card,true);
  });
  card.addEventListener('pointerleave',event=>{
   if(event.pointerType==='mouse'&&isEnabled())setDetails(card,false);
  });
  trigger.addEventListener('click',event=>{
   const pointer=event.pointerType;
   const mouseClick=event.detail&&(pointer==='mouse'||(!pointer&&matchMedia('(hover: hover) and (pointer: fine)').matches));
   if(isEnabled()&&!mouseClick)setDetails(card,trigger.getAttribute('aria-expanded')!=='true');
  });
 }
 function renderBenefits(){
  const compact=benefitGrid.dataset.scheme==='a';
  if(compact&&window.RedAdsBenefitCards){
   window.RedAdsBenefitCards.mount(benefitGrid,copy.benefits,language);
   window.RedAdsBenefitBackdrop?.observe(benefitGrid);
   return;
  }
  window.RedAdsBenefitCards?.unmount(benefitGrid);
  benefitGrid.innerHTML=copy.benefits.map((benefit,index)=>`
   <article class="technology-responsible-card ads-benefit-card reveal-up${index ? ` reveal-d${index}` : ''}">
     <div class="ads-benefit-art">${window.REDADS_BENEFIT_ARTWORK[index]}</div>
     <div class="technology-responsible-card__body">
       <h3>${esc(benefit.title)}</h3>
       <p>${esc(benefit.intro)}</p>
       <div class="ads-benefit-content" id="benefit-details-${index}" ${compact?'hidden inert':''}>
         <div class="timeline__group ads-benefit-points">
           ${benefit.points.map(([title,body])=>`<p><strong>${esc(title)}${language==='zh'?'：':'.'}</strong>${language==='zh'?'':' '}${esc(body)}</p>`).join('')}
         </div>
       </div>
     </div>
   </article>`).join('');
  window.RedAdsBenefitBackdrop?.observe(benefitGrid);
 }
 // A uses the controlled React Bits flip island; B retains the full copy view.
 function setBenefitDetails(card,open=false){
  if(benefitGrid.dataset.scheme==='a'&&window.RedAdsBenefitCards){
   window.RedAdsBenefitCards.state(open,card?.dataset.benefitIndex===undefined?undefined:Number(card.dataset.benefitIndex));
   return;
  }
  const details=$('.ads-benefit-content',card);
  if(!details)return;
  const compact=benefitGrid.dataset.scheme==='a';
  card.classList.remove('is-benefit-open');
  details.hidden=compact;
  details.inert=compact;
 }
 function selectBenefitScheme(button){
  if(benefitGrid.dataset.scheme===button.dataset.benefitScheme)return;
  benefitGrid.dataset.scheme=button.dataset.benefitScheme;
  renderBenefits();
  window.ModuleReveal?.init(benefitGrid);
  markActiveScheme(button);
 }
 function markActiveScheme(button){
  $$('button',button.parentElement).forEach(option=>{
   const selected=option===button;
   option.classList.toggle('is-active',selected);
   option.setAttribute('aria-pressed',String(selected));
  });
 }
 // Approved ReDs component names, in source-copy order. Geometry lives in standard-icons.js.
 const toolFeatureIcons=[
  ['official','chat','store'],
  ['private','batch_management','wallet'],
  ['add_note','ad_high_quality','statistics']
 ];
 const toolGalleryWide=matchMedia('(min-width:1024px)');
 const toolGalleryHover=matchMedia('(min-width:1024px) and (any-hover:hover) and (any-pointer:fine)');
 let toolStoryIndex=0,toolStorySeen=false,toolStoryMetrics=null;
 let toolStoryMeasureFrame=0;
 const toolStoryResizeObserver=new ResizeObserver(()=>{
  if(toolGrid.dataset.scheme!=='b')return;
  cancelAnimationFrame(toolStoryMeasureFrame);
  toolStoryMeasureFrame=requestAnimationFrame(sizeToolStory);
 });
 toolCards.forEach(card=>toolStoryResizeObserver.observe(card));
 function toolStoryValue(key,fallback){
  const value=parseFloat(getComputedStyle(toolGrid).getPropertyValue('--ads-sticky-'+key));
  return Number.isFinite(value)?value:fallback;
 }
 function toolStoryStops(){
  const track=$('.ads-tool-story-track');
  if(!track||!toolGalleryWide.matches||!toolStoryMetrics)return [];
  const start=scrollY+track.getBoundingClientRect().top-toolStoryMetrics.top;
  return toolCards.map((_,index)=>start+index*toolStoryMetrics.step);
 }
 function scrollToToolStory(index){
  const target=toolStoryStops()[index];
  if(target===undefined)return;
  scrollTo({top:target,behavior:'instant'});
  updateToolStory();
 }
 window.RedAdsToolPages=Object.freeze({get stops(){return toolStoryStops()},get index(){return toolStoryIndex}});
 let storyRevealCard=null;
 function revealToolStory(card){
  if(storyRevealCard===card)return;
  storyRevealCard=card;
  const text=$('.technology-feature__text',card);
  window.ModuleReveal?.destroy(card);
  text.classList.remove('is-revealed');
  text.removeAttribute('data-reveal-ready');
  // Rearm the original observer, rather than defining another animation.
  text.classList.add('reveal-up','reveal-d1');
  window.ModuleReveal?.init(card);
 }
 function setToolStory(index){
  const stage=$('.ads-tool-story-stage',toolGrid);
  if(!stage)return;
  toolStoryIndex=index;
  toolGrid.dataset.storyActive=String(index);
  if(toolGalleryWide.matches)revealToolStory(toolCards[index]);
  else storyRevealCard=null;
  toolCards.forEach((card,i)=>{
   card.classList.toggle('is-story-current',i===index);
   const hidden=toolGalleryWide.matches&&i!==index;
   card.inert=hidden;
   if(hidden)card.setAttribute('aria-hidden','true');else card.removeAttribute('aria-hidden');
   if(i===index)card.setAttribute('aria-current','true');
   else card.removeAttribute('aria-current');
  });
  $$('img',stage).forEach((img,i)=>{
   img.classList.toggle('is-story-current',i===index);
   img.setAttribute('aria-hidden',String(i!==index));
  });
 }
 function updateToolStory(){
  if(toolGrid.dataset.scheme!=='b'||!toolGalleryWide.matches||!toolStoryMetrics)return;
  const stops=toolStoryStops();
  const next=Math.max(0,Math.min(toolCards.length-1,Math.round((scrollY-stops[0])/toolStoryMetrics.step)));
  if(next!==toolStoryIndex){
   const old=toolCards[toolStoryIndex];
   // Do not leave keyboard focus inside a slide that is about to become inert.
   const hadFocus=old.contains(document.activeElement);
   setToolStory(next);
   toolCards[next].scrollTop=0;
   if(hadFocus){const column=$('.ads-tool-story-copy',toolGrid);column.focus({preventScroll:true})}
  }
 }
 function sizeToolStory(){
  if(toolGrid.dataset.scheme!=='b')return;
  const column=$('.ads-tool-story-copy',toolGrid);
  if(!column)return;
  $('.ads-page').classList.toggle('has-pinned-tools',toolGalleryWide.matches);
  if(toolGalleryWide.matches){
   const track=$('.ads-tool-story-track');
   const screen=$('.ads-tool-story-screen',track);
   const scale=toolGrid.getBoundingClientRect().width/toolGrid.offsetWidth||1;
   const header=$('#site-header').getBoundingClientRect().height;
   const screenHeight=Math.max(1,(innerHeight-header-48)/scale);
   screen.style.setProperty('--ads-tool-story-screen-height',`${screenHeight}px`);
   const heading=$('.technology-values__header',$('#tools')).offsetHeight;
   // Reference header-to-content spacing: 64 design px. Center the title
   // and shared image/copy stage together; keep one stable stage for all tools.
   const gap=64;
   const available=Math.max(1,screenHeight-heading-gap-48);
   toolGrid.style.setProperty('--ads-tool-story-max-height',`${available}px`);
   const imageHeight=$('.ads-tool-story-stage',toolGrid).getBoundingClientRect().height/scale;
   const textHeight=Math.max(...toolCards.map(card=>$('.technology-feature__text',card).offsetHeight));
   const bodyHeight=Math.min(available,Math.max(imageHeight,textHeight));
   column.style.setProperty('--ads-tool-story-body-height',`${bodyHeight}px`);
   const groupHeight=heading+gap+bodyHeight;
   const titleTop=Math.max(24,(screenHeight-groupHeight)/2+toolStoryValue('content-offset',0)+toolStoryValue('title-offset',24)-24);
   screen.style.setProperty('--ads-tool-story-title-top',`${titleTop}px`);
   screen.style.setProperty('--ads-tool-story-body-top',`${titleTop+heading+gap}px`);
   // Three isolated tool screens share one pinned stage. The document supplies
   // exactly one viewport of travel per tool; the page controller owns snapping.
   column.scrollTop=0;
   const top=header+24,step=innerHeight;
   screen.style.setProperty('--ads-tool-story-pin-top',`${top/scale}px`);
   track.style.height=`${screenHeight+(toolCards.length-1)*step/scale}px`;
   toolStoryMetrics={scale,top,step,distance:0};
  }else{
   toolStoryMetrics=null;
   column.scrollTop=0;
   $('.ads-tool-story-track').style.removeProperty('height');
  }
  column.tabIndex=-1;
  updateCardScrollHint(column);
  setToolStory(toolStoryIndex);
  updateToolStory();
 }
 function layoutToolStory(){
  let column=$('.ads-tool-story-copy',toolGrid);
  if(toolGrid.dataset.scheme!=='b'){
   const track=$('.ads-tool-story-track');
   if(track){track.before($('#tools'),toolGrid);track.remove();}
   $('.ads-page').classList.remove('has-pinned-tools');
   toolStoryMetrics=null;
   if(column){
    window.ModuleReveal?.destroy($('.ads-tool-story-visual',toolGrid));
    toolGrid.replaceChildren(...toolCards);
   }
   storyRevealCard=null;
   delete toolGrid.dataset.storyActive;
   toolCards.forEach(card=>{card.inert=false;card.removeAttribute('aria-hidden');card.scrollTop=0;card.classList.remove('is-story-current');card.removeAttribute('aria-current');});
   return;
  }
  if(!column){
   column=document.createElement('div');column.className='ads-tool-story-copy ads-card-scroll';
   column.setAttribute('role','region');column.setAttribute('aria-labelledby','tools-title');
   column.append(...toolCards);
   const visual=document.createElement('aside');visual.className='ads-tool-story-visual';
   const stage=document.createElement('div');stage.className='technology-feature__media technology-feature__media--gray ads-tool-story-stage';
   toolCards.forEach(card=>{
    const img=$('.technology-feature__media img',card).cloneNode();
    img.loading='eager';stage.append(img);
   });
   visual.append(stage);toolGrid.replaceChildren(column,visual);
   toolStoryIndex=0;
   if(!toolStorySeen){
    toolStorySeen=true;
    toolCards.forEach(card=>{
     const text=$('.technology-feature__text',card);
     text.classList.remove('is-revealed');text.removeAttribute('data-reveal-ready');
    });
   }
  }
  if(!$('.ads-tool-story-track')){
   const track=document.createElement('div');track.className='ads-tool-story-track';
   const screen=document.createElement('div');screen.className='ads-tool-story-screen';
   $('#tools').before(track);screen.append($('#tools'),toolGrid);track.append(screen);
  }
  $$('.ads-tool-story-stage img',toolGrid).forEach((img,index)=>img.alt=copy[['proTitle','bcTitle','amTitle'][index]]);
  setToolStory(toolStoryIndex);
 }
 function sizeToolGallery(){
  if(toolGrid.dataset.scheme!=='c'||!toolGalleryWide.matches)return;
  // The approved Figma C uses one stable 475px photo row; long details scroll within it.
  toolGrid.style.setProperty('--ads-tool-gallery-height','475px');
  toolGrid.style.setProperty('--ads-tool-gallery-content-width',Math.min(558.1875,toolGrid.clientWidth-82)+'px');
 }
 function ensureDesktopTool(){
  if(toolGrid.dataset.scheme==='c'&&toolGalleryWide.matches&&!$('.is-tool-open',toolGrid)){
   showToolGalleryCard(toolCards[0]);
  }
 }
 function showToolGalleryCard(card){
  $$('.is-tool-open',toolGrid).forEach(openCard=>{
   if(openCard!==card)setToolDetails(openCard,false);
  });
  setToolDetails(card,true);
 }
 function setToolDetails(card,open){
  const trigger=$('.ads-tool-toggle',card);
  const panel=document.getElementById(trigger.getAttribute('aria-controls'));
  if(toolGrid.dataset.scheme==='c'&&!open&&panel.contains(document.activeElement))trigger.focus({preventScroll:true});
  card.classList.toggle('is-tool-open',open);
  trigger.setAttribute('aria-expanded',String(open));
  panel.inert=toolGrid.dataset.scheme==='c'&&!open;
 }
 function renderTools(){
  const accordion=toolGrid.dataset.scheme==='c';
  ['pro','bc','am'].forEach((key,index)=>{
   const card=toolCards[index];
   card.classList.toggle('technology-responsible-card',accordion);
   card.classList.toggle('technology-feature',!accordion);
   const overviewTitle=$('.ads-tool-overview h2',card);
   overviewTitle.classList.remove('ads-sr-only');
   overviewTitle.textContent=toolGrid.dataset.scheme==='b'&&language==='zh'
    ?copy[['createProName','createBcName','createAmName'][index]]:copy[key+'Title'];
   const rowName=$('.ads-tool-row-name span',card);
   rowName.textContent=language==='zh'?copy[['createProName','createBcName','createAmName'][index]]:copy[key+'Title'];
   rowName.classList.toggle('ads-sr-only',language==='en'&&!accordion);
   toolPanels[index].setAttribute('aria-labelledby',accordion?rowName.id:`${key}-tool-title`);
   const detail=$('.ads-feature-points',toolPanels[index]);
   detail.classList.add('timeline__group');
   const features=copy[key+'Points'];
   detail.innerHTML=accordion||toolGrid.dataset.scheme==='b'
    ?features.map(([label,body],featureIndex)=>`
      <div class="ads-tool-feature">
       ${accordion?`<svg aria-hidden="true" data-reds-icon="${toolFeatureIcons[index][featureIndex]}" viewBox="0 0 24 24" width="20" height="20" fill="none">${window.REDADS_ICONS[toolFeatureIcons[index][featureIndex]]}</svg>`:''}
       <p>${toolPoint(label,body,accordion)}</p>
      </div>`).join('')
    :groupedPoints(features);
   setToolDetails(card,accordion&&card.classList.contains('is-tool-open'));
  });
  layoutToolStory();
  syncToolReveal();
  ensureDesktopTool();
  sizeToolGallery();
  sizeToolStory();
  requestAnimationFrame(sizeToolStory);
 }
 // Use the reference reveal classes at exactly one level per layout:
 // Technology's three-card cadence for C content, media then text for A/B.
 // C's outer card owns flex-grow transitions; reveal the content separately.
 function syncToolReveal(){
  const scheme=toolGrid.dataset.scheme;
  if(toolGrid.dataset.revealScheme===scheme)return;
  window.ModuleReveal?.destroy(toolGrid);
  function configure(element,enabled,order=0){
   element.classList.toggle('reveal-up',enabled);
   [1,2].forEach(i=>element.classList.toggle('reveal-d'+i,enabled&&order===i));
   if(!enabled)element.classList.remove('is-revealed');
   // destroy() stopped observing unrevealed nodes; let the shared init rearm them.
   if(!element.classList.contains('is-revealed'))element.removeAttribute('data-reveal-ready');
  }
  toolCards.forEach((card,index)=>{
   configure(card,false);
   configure($('.technology-feature__media',card),scheme==='a');
   configure($('.technology-feature__text',card),true,scheme==='c'?index:1);
  });
  const stage=$('.ads-tool-story-stage',toolGrid);
  if(stage)configure(stage,true);
  toolGrid.dataset.revealScheme=scheme;
 }
 function selectToolScheme(button){
  if(toolGrid.dataset.scheme===button.dataset.toolScheme)return;
  const leavingStory=toolGrid.dataset.scheme==='b';
  toolGrid.dataset.scheme=button.dataset.toolScheme;
  toolCards.forEach(card=>setToolDetails(card,false));
  renderTools();
  markActiveScheme(button);
  window.ModuleReveal?.init(toolGrid);
  if(leavingStory)$('#tools').scrollIntoView({behavior:'instant',block:'start'});
 }
 // Illustration-only labels and symbols. These are not live product forms.
 function stepIcon(name){
  const paths={
   grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
   business:'M4 21V7l8-4 8 4v14M2 21h20M8 9v2m8-2v2M8 14v2m8-2v2M10 21v-4h4v4',
   folder:'M3 7V4h6l3 3h9v13H3zM3 10h18',
   message:'M21 11a8 8 0 0 1-8 8H9l-5 3v-5a8 8 0 1 1 17-6ZM8 11h8',
   campaign:'M4 10l13-5v14l-13-5zM7 15l2 5m11-10 2-2m-2 8 2 2',
   check:'M5 12l4 4L19 6',
   chevron:'M7 10l5 5 5-5',
   upload:'M12 16V3m-5 5 5-5 5 5M4 15v6h16v-6',
   file:'M5 3h9l5 5v13H5zM14 3v6h5M8 13h8M8 17h5',
   shield:'M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11ZM9 12l2 2 4-4',
   search:'M20 20l-5-5M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0',
   arrow:'M4 12h15m-6-6 6 6-6 6',
   plus:'M12 5v14M5 12h14',
   target:'M21 12a9 9 0 1 1-9-9m0 4a5 5 0 1 0 5 5M12 12l8-8m-5 0h5v5',
   heart:'M20 5c-3-3-6-1-8 1-2-2-5-4-8-1s-1 6 2 9l6 6 6-6c3-3 5-6 2-9Z',
   bookmark:'M6 3h12v18l-6-4-6 4z',
   dots:'M5 12h.01M12 12h.01M19 12h.01'
  };
  return `<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;
 }
 function stepIllustration(campaign){
  const labels=language==='zh'?{
   stages:['注册 / 登录','企业认证','广告账户'],verify:'企业认证',progress:'进行中',info:'企业信息',name:'企业名称',nameInput:'填写企业名称',registration:'注册编号',registrationInput:'填写注册编号',document:'企业注册文件',upload:'上传文件',documentHint:'添加企业资质材料',back:'返回',next:'继续',secure:'企业资料',
   create:'创建广告',draft:'草稿',objective:'推广目标',reach:'触达用户',messages:'私信咨询',audience:'受众',location:'国家 / 地区',interests:'兴趣',lifestyle:'生活方式',design:'设计',budget:'预算',daily:'设置每日预算',preview:'广告预览',brand:'品牌主页',sponsored:'推广',post:'发现日常里的灵感',contact:'了解更多',publish:'创建广告'
  }:{
   stages:['Sign up / log in','Verify business','Ad account'],verify:'Verify your business',progress:'In progress',info:'Business information',name:'Business name',nameInput:'Enter business name',registration:'Registration number',registrationInput:'Enter registration number',document:'Business registration',upload:'Upload document',documentHint:'Add your business documents',back:'Back',next:'Continue',secure:'Business details',
   create:'Create campaign',draft:'Draft',objective:'Objective',reach:'Reach',messages:'Messages',audience:'Audience',location:'Country / region',interests:'Interests',lifestyle:'Lifestyle',design:'Design',budget:'Budget',daily:'Set daily budget',preview:'Ad preview',brand:'Your brand',sponsored:'Sponsored',post:'A little everyday inspiration',contact:'Learn more',publish:'Create campaign'
  };
  const business=`
   <div class="ads-step-progress">${labels.stages.map((label,index)=>`<div class="ads-step-progress-item${index===0?' is-complete':index===1?' is-current':''}"><span class="ads-step-progress-number">${index===0?stepIcon('check'):index+1}</span><span>${esc(label)}</span></div>`).join('')}</div>
   <div class="ads-step-section-heading"><strong>${esc(labels.verify)}</strong><span class="ads-step-ui-badge">${esc(labels.progress)}</span></div>
   <div class="ads-step-business-form">
    <div class="ads-step-input-grid">
     <div class="ads-step-input-field"><span>${esc(labels.name)}</span><div>${esc(labels.nameInput)}</div></div>
    </div>
    <div class="ads-step-field ads-step-field--focus ads-step-upload">
     <span class="ads-step-document">${stepIcon('file')}<i></i><i></i></span>
     <div><strong>${esc(labels.document)}</strong><span>${esc(labels.documentHint)}</span></div>
     <span class="ads-step-upload-action">${stepIcon('upload')}<span>${esc(labels.upload)}</span></span>
    </div>
   </div>
   <div class="ads-step-context-lines" aria-hidden="true"><i></i><i></i></div>`;
  const advertising=`
   <div class="ads-step-section-heading"><strong>${esc(labels.create)}</strong><span class="ads-step-ui-badge">${esc(labels.draft)}</span></div>
   <div class="ads-step-campaign-grid">
    <div class="ads-step-campaign-form">
     <div class="ads-step-config-block"><span class="ads-step-config-label"><b>01</b>${esc(labels.objective)}</span><div class="ads-step-goals"><span>${stepIcon('target')}${esc(labels.reach)}</span><span class="is-current">${stepIcon('message')}${esc(labels.messages)}<i></i></span></div></div>
     <div class="ads-step-config-block ads-step-field ads-step-field--focus"><span class="ads-step-config-label"><b>02</b>${esc(labels.audience)}</span><div class="ads-step-select">${esc(labels.location)}${stepIcon('chevron')}</div><div class="ads-step-chips"><span>${esc(labels.lifestyle)}</span><span>${esc(labels.design)}</span><span>${esc(labels.interests)}${stepIcon('plus')}</span></div></div>
     <div class="ads-step-config-block"><span class="ads-step-config-label"><b>03</b>${esc(labels.budget)}</span><div class="ads-step-select">${esc(labels.daily)}<span class="ads-step-budget-symbol"></span></div></div>
    </div>
    <div class="ads-step-preview-wrap">
     <span class="ads-step-preview-label">${esc(labels.preview)}</span>
     <div class="ads-step-ad-preview">
      <div class="ads-step-post-header"><span class="ads-step-post-avatar">${stepIcon('business')}</span><span><strong>${esc(labels.brand)}</strong><small>${esc(labels.sponsored)}</small></span>${stepIcon('dots')}</div>
      <img class="ads-step-post-cover" src="shared-assets/community/contrib-2.jpg" width="350" height="240" alt="" loading="lazy">
      <div class="ads-step-post-body"><strong>${esc(labels.post)}</strong><div class="ads-step-post-lines"><i></i><i></i></div><div class="ads-step-post-actions">${stepIcon('heart')}${stepIcon('bookmark')}<span>${esc(labels.contact)}${stepIcon('arrow')}</span></div></div>
     </div>
    </div>
   </div>`;
  const product=`<img class="ads-step-product-logo" src="assets/brand-${campaign?'am':'bc'}.svg" width="${campaign?159:185}" height="32" alt="">`;
  return `<div class="ads-step-edge${campaign?' ads-step-edge--campaign':' ads-step-edge--business'}">
   <div class="ads-step-fragments">
    ${campaign?`<div class="ads-step-fragment-heading">${product}</div>${advertising}`:`<div class="ads-step-fragment-heading">${product}</div><div class="ads-step-certification">${business}</div>`}
   </div>
  </div>`;
 }
 function renderSteps(){
  $('#step-grid').innerHTML=copy.steps.map((step,index)=>{
   const campaign=index===1;
   return `
    <article class="careers-story technology-value-card ads-step-card reveal-up">
     <div class="ads-step-copy">
      <div class="technology-value-card__body"><h3>${esc(step.title)}</h3><p>${esc(step.desc)}</p></div>
      <div class="ads-actions">${textLink(step.cta,`https://ads.rednote.com/${campaign?'ad':'business'}`)}</div>
     </div>
     <div class="ads-step-art" aria-hidden="true">${stepIllustration(campaign)}</div>
    </article>`;
  }).join('');
 }
 let cardScrollResizeObserver, cardScrollStateObserver;
 function updateCardScrollHint(body){
  const story=body.classList.contains('ads-tool-story-copy')&&toolGrid.dataset.scheme==='b'&&toolGalleryWide.matches;
  if(story){body.classList.remove('has-more-below');return}
  const scrollable=['auto','scroll'].includes(getComputedStyle(body).overflowY);
  const remaining=(story&&toolStoryMetrics?toolStoryMetrics.distance:body.scrollHeight-body.clientHeight)-body.scrollTop;
  const rounding=story&&toolStoryMetrics?Math.max(1,1/toolStoryMetrics.scale)+0.01:1;
  const more=scrollable&&body.clientHeight>0&&remaining>rounding;
  if(body.classList.contains('has-more-below')!==more)body.classList.toggle('has-more-below',more);
 }
 function initCardScrollHints(scope){
  const areas=$$('.ads-lead-body,.seed-card__copy',scope);
  const refresh=()=>areas.forEach(updateCardScrollHint);
  cardScrollResizeObserver=new ResizeObserver(refresh);
  cardScrollStateObserver=new MutationObserver(refresh);
  areas.forEach(body=>{
   body.classList.add('ads-card-scroll');
   body.addEventListener('scroll',()=>updateCardScrollHint(body),{passive:true});
   body.addEventListener('transitionend',()=>updateCardScrollHint(body));
   cardScrollResizeObserver.observe(body);
   Array.from(body.children).forEach(child=>cardScrollResizeObserver.observe(child));
  });
  $$('article',scope).forEach(card=>cardScrollStateObserver.observe(card,{attributes:true,attributeFilter:['class']}));
  refresh();
 }
 function setLeadPreview(card,open){
  const trigger=$('.ads-lead-title',card);
  const details=$('.ads-lead-details',card);
  card.classList.toggle('is-lead-open',open);
  trigger.setAttribute('aria-expanded',String(open));
  details.inert=!open;
  $('.ads-lead-body',card).tabIndex=open?0:-1;
  const body=$('.ads-lead-body',card);
  if(!open)body.scrollTop=0;
  updateCardScrollHint(body);
 }
 function renderBrandedLead(grid){
  grid.innerHTML=copy.leads.map((lead,index)=>{
   const id=`lead-${lead.letter.toLowerCase()}`;
   const title=lead.name.replace(/^[LEAD]\s*[-—]\s*/, '');
   return `
    <article class="seed-card ads-lead-preview reveal-up reveal-d${index + 1}">
      <h3><button class="ads-lead-title" id="${id}-heading" type="button" aria-label="${esc(title)}" aria-expanded="false" aria-controls="${id}"><span class="ads-lead-letter">${esc(title[0])}</span><span class="ads-lead-title-rest">${esc(title.slice(1))}</span><span class="ads-lead-title-summary" aria-hidden="true">${esc(title)}</span></button></h3>
      <div class="ads-lead-body" role="region" aria-labelledby="${id}-heading" tabindex="-1">
        <p>${esc(lead.line)}</p>
        <div class="ads-lead-details" id="${id}" inert>${groupedPoints(lead.points)}</div>
      </div>
    </article>`;
  }).join('');
  $$('.ads-lead-preview',grid).forEach(card=>{
   const trigger=$('.ads-lead-title',card);
   const body=$('.ads-lead-body',card);
   card.addEventListener('pointerenter',event=>{
    if(event.pointerType==='mouse')setLeadPreview(card,true);
   });
   card.addEventListener('pointerleave',event=>{
    if(event.pointerType==='mouse'&&document.activeElement!==body)setLeadPreview(card,false);
   });
   trigger.addEventListener('click',event=>{
    if(event.detail&&event.pointerType==='mouse')return;
    setLeadPreview(card,trigger.getAttribute('aria-expanded')!=='true');
   });
   card.addEventListener('focusout',event=>{
    if(!card.contains(event.relatedTarget)&&!card.matches(':hover'))setLeadPreview(card,false);
   });
  });
  initCardScrollHints(grid);
 }
 function renderLead(){
  cardScrollResizeObserver?.disconnect();
  cardScrollStateObserver?.disconnect();
  const grid=$('#lead-cards');
  if(grid.dataset.scheme==='b'){renderBrandedLead(grid);return;}
  const coverImages = [
   'shared-assets/careers/employee-feng-long.jpg',
   'shared-assets/community/arc-6.jpg',
   'shared-assets/discovery/official/village-wanderlust-1920.webp',
   'shared-assets/technology/research-dots.jpg'
  ];
  const expandedCards = new Set($$('#lead-cards .seed-card--expanded .seed-card__content').map(panel=>panel.id));
  // Card structure from commerce.html. The original interactions.js handles .dc-btn.
  grid.innerHTML = copy.leads.map((lead, index)=>{
   const id = `lead-${lead.letter.toLowerCase()}`;
   const expanded = expandedCards.has(id);
   const title = esc(lead.name);
   return `
    <article class="seed-card reveal-up reveal-d${index + 1}${expanded?' seed-card--expanded':''}">
      <img class="seed-card__bg" src="${coverImages[index]}" alt="" loading="lazy"><div class="dc-overlay-brand" aria-hidden="true"></div>
      <div class="seed-card__content" id="${id}">
        <div class="seed-card__copy" role="region" aria-labelledby="${id}-heading" tabindex="0">
          <h3 id="${id}-heading">${title}</h3>
          <p>${esc(lead.line)}</p>
          ${points(lead.points)}
        </div>
      </div>
      <div class="seed-card__footer"><h3>${title}</h3></div>
      <button class="dc-btn" type="button" aria-label="${esc(lead.name)}" aria-expanded="${expanded}" aria-controls="${id}"><span class="dc-btn__touch-target" aria-hidden="true"></span></button>
    </article>`;
  }).join('');
  initCardScrollHints(grid);
 }
 function faqAnswer(text,index){
  let html=esc(text);
  for(const deleted of copy.faqDeletions?.[index]||[])html=html.replace(esc(deleted),`<del>${esc(deleted)}</del>`);
  return html;
 }
 function renderFaq(){
  $('#faq-list').innerHTML=copy.faqs.map(([question,answer],index)=>{
   const open=index===faqOpen;
   const separator=index<copy.faqs.length-1
    ?'<img class="discovery-accordion__line" src="shared-assets/discovery/line-thin.svg" width="547" height="1" alt="">'
    :'';
   return `
    <div class="ads-faq__item">
      <div class="discovery-accordion__row">
        <h3><button class="discovery-accordion__trigger" type="button" id="faq-trigger-${index}" aria-expanded="${open}" aria-controls="faq-panel-${index}" data-faq="${index}">
          <span>${esc(question)}</span>
          <img src="assets/figma-return/faq-chevron.svg" width="20" height="20" alt="">
        </button></h3>
      </div>
      <div class="discovery-accordion__detail-wrap${open?'':' is-collapsed'}" id="faq-panel-${index}" role="region" aria-labelledby="faq-trigger-${index}" ${open?'':'inert'}>
        <p class="discovery-accordion__detail">${faqAnswer(answer,index)}</p>
      </div>
    </div>${separator}`;
  }).join('');
 }
 function updateFaq(index){
  faqOpen=index===faqOpen?-1:index;
  $$('[data-faq]').forEach(trigger=>{
   const open=Number(trigger.dataset.faq)===faqOpen;
   const panel=document.getElementById(trigger.getAttribute('aria-controls'));
   trigger.setAttribute('aria-expanded',String(open));
   panel.inert=!open;
   panel.classList.toggle('is-collapsed',!open);
  });
 }
 function closeCreate(focus=false){
  $('#create-menu').inert=true;
  $('#create-trigger').setAttribute('aria-expanded','false');
  if(focus)$('#create-trigger').focus();
 }
 function closeMobile(focus=false){$('#main-navigation').classList.remove('is-open');$('.nav__toggle').setAttribute('aria-expanded','false');if(focus)$('.nav__toggle').focus();}
 const desktopNavigation=matchMedia('(min-width:1024px)');
 const navigationUtilities=$$('#nav-utilities > li');
 function syncNavigationGroups(){
  const utilityList=$('#nav-utilities');
  const host=desktopNavigation.matches?utilityList:$('#main-navigation');
  // Reuse the same controls and the original mobile menu surface/tab order.
  if(navigationUtilities[0].parentElement!==host)host.append(...navigationUtilities);
  utilityList.hidden=!desktopNavigation.matches;
 }
 function closeAccount(focus=false){$('#account-menu').hidden=true;$('#account-menu').classList.remove('is-open');$('.account-trigger').setAttribute('aria-expanded','false');if(focus)$('.account-trigger').focus();}
 function setAccount(value){$('.account-host').hidden=!value;$('.signed-out-entry').hidden=value;$('#demo-account').value=value?'in':'out';closeAccount();}
 function setLanguage(next,announce=true){
  if(!dictionaries[next])return;
  language=next;copy=dictionaries[next];document.documentElement.lang=next==='zh'?'zh-CN':'en';document.title=copy.pageTitle;$('meta[name=description]').content=copy.meta;
  $$('[data-i18n]').forEach(el=>{const value=copy[el.dataset.i18n];if(typeof value==='string'){el.textContent=value;el.hidden=value==='';}});
  ['aria','alt','title'].forEach(kind=>$$(`[data-i18n-${kind}]`).forEach(el=>el.setAttribute(kind==='aria'?'aria-label':kind,copy[el.getAttribute(`data-i18n-${kind}`)])));
  $('.language-label').textContent=next==='zh'?'English':'简体中文';$('[data-language-toggle]').setAttribute('aria-label',copy.languageLabel);
  renderBenefits();renderTools();renderSteps();renderLead();renderFaq();
  ['#hero-title','#why-red-ads','#tools','.technology-features','#get-started','#approach'].forEach(s=>$(s)?.setAttribute('lang',next==='zh'?'zh-CN':'en'));
  try{const u=new URL(location.href);u.searchParams.set('lang',next);history.replaceState(null,'',u.pathname+u.search+u.hash);}catch(_){}
  closeCreate();closeMobile();closeAccount();window.ModuleReveal?.init($('.page'));window.Reference1Nav?.indicator($('#site-header'),true);
  if(announce)$('#status').textContent=next==='zh'?'已切换为简体中文':'Language changed to English';
 }
 document.addEventListener('click',e=>{
  const t=e.target;
  const benefitScheme=t.closest('[data-benefit-scheme]');
  if(benefitScheme){selectBenefitScheme(benefitScheme);return;}
  const toolScheme=t.closest('[data-tool-scheme]');
  if(toolScheme){selectToolScheme(toolScheme);return;}
  const leadScheme=t.closest('[data-lead-scheme]');
  if(leadScheme){
   const grid=$('#lead-cards');
   if(grid.dataset.scheme!==leadScheme.dataset.leadScheme){
    grid.dataset.scheme=leadScheme.dataset.leadScheme;
    markActiveScheme(leadScheme);
    renderLead();
    window.ModuleReveal?.init($('.page'));
   }
   return;
  }
  if(t.closest('[data-language-toggle]')){e.preventDefault();setLanguage(language==='zh'?'en':'zh');return;}
  if(t.closest('.nav__toggle')){const open=!$('#main-navigation').classList.contains('is-open');closeCreate();closeAccount();$('#main-navigation').classList.toggle('is-open',open);$('.nav__toggle').setAttribute('aria-expanded',String(open));return;}
  if(t.closest('#create-trigger')){
   if($('#create-trigger').getAttribute('aria-expanded')==='true'){closeCreate();return;}
   closeAccount();
   $('#create-menu').inert=false;
   $('#create-trigger').setAttribute('aria-expanded','true');
   return;
  }
  if(t.closest('.account-trigger')){e.preventDefault();const open=$('#account-menu').hidden;closeCreate();$('#account-menu').hidden=!open;$('#account-menu').classList.toggle('is-open',open);$('.account-trigger').setAttribute('aria-expanded',String(open));return;}
  if(t.closest('[data-stay]')){e.preventDefault();closeAccount(true);return;}
  if(t.closest('[data-logout]')){e.preventDefault();setAccount(false);return;}
  const faq=t.closest('[data-faq]');if(faq){updateFaq(Number(faq.dataset.faq));return;}
  const a=t.closest('a[href^="#"]');if(a&&a.getAttribute('href')!=='#'){
   const target=document.getElementById(a.hash.slice(1));
   if(target){
    e.preventDefault();
    const focusTarget=a.closest('#create-menu')
     ?$(toolGrid.dataset.scheme==='c'?'.ads-tool-toggle':'.ads-tool-overview h2',target)
     :target;
    closeCreate();closeMobile();closeAccount();
    history.pushState(null,'',location.pathname+location.search+a.hash);
    if(toolGrid.dataset.scheme==='b'&&toolGalleryWide.matches&&toolCards.includes(target))scrollToToolStory(toolCards.indexOf(target));
    else{
     const centered=window.RedAdsSectionScroll?.toolTarget(target);
     if(centered!==null&&centered!==undefined)scrollTo({top:centered,behavior:reduced.matches?'instant':'smooth'});
     else target.scrollIntoView({behavior:reduced.matches?'instant':'smooth',block:'start'});
    }
    if(!focusTarget.matches('button'))focusTarget.setAttribute('tabindex','-1');
    focusTarget.focus({preventScroll:true});
   }
   return;
  }
  if(!t.closest('.ads-create'))closeCreate();
  if(!t.closest('#site-header')){closeAccount();closeMobile();}
 });
 $('.ads-create').addEventListener('focusout',e=>{
  if(e.relatedTarget&&!e.currentTarget.contains(e.relatedTarget))closeCreate();
 });
 document.addEventListener('keydown',e=>{
  if(e.key!=='Escape')return;
  if(!$('#create-menu').inert){closeCreate(true);return;}
  if(!$('#account-menu').hidden){closeAccount(true);return;}
  const openLeads=$$('.is-lead-open');
  if(openLeads.length){
   openLeads.forEach(card=>{
    if(card.contains(document.activeElement))$('.ads-lead-title',card).focus({preventScroll:true});
    setLeadPreview(card,false);
   });
   return;
  }
  const openBenefits=$$('.is-benefit-open',benefitGrid);
  if(openBenefits.length){
   openBenefits.forEach(card=>setBenefitDetails(card,false));
   return;
  }
  closeMobile(true);
 });
 $('#demo-account').addEventListener('change',e=>setAccount(e.target.value==='in'));
 let frame=0;
 function onScroll(){
  frame=0;
  window.Reference1Nav?.update();
  const ids=['tools','get-started','approach','faq'];
  let active=null;
  for(const id of ids)if(document.getElementById(id).getBoundingClientRect().top<180)active=id;
  // The last section may never reach the usual activation line at page end.
  const faqRect=$('#faq').getBoundingClientRect();
  const headerBottom=Math.max(0,$('#site-header').getBoundingClientRect().bottom);
  const readingHeight=Math.max(1,innerHeight-headerBottom);
  const faqVisible=Math.max(0,Math.min(innerHeight,faqRect.bottom)-Math.max(headerBottom,faqRect.top));
  const atPageEnd=scrollY>0&&scrollY+innerHeight>=document.documentElement.scrollHeight-2;
  if(faqVisible>0&&(faqVisible>=readingHeight/2||atPageEnd))active='faq';
  if(toolStoryMetrics){
   const track=$('.ads-tool-story-track').getBoundingClientRect();
   if(track.top<=toolStoryMetrics.top&&track.bottom>=innerHeight-24)active='tools';
  }
  $$('#main-navigation > li').forEach(item=>{
   const link=$(':scope > a',item);
   const section=item.dataset.navSection||link?.hash.slice(1);
   const current=section===active;
   item.classList.toggle('is-active',current);
   if(ids.includes(section)){
    const trigger=link||$('#create-trigger');
    if(current)trigger.setAttribute('aria-current','location');
    else trigger.removeAttribute('aria-current');
   }
  });
  window.Reference1Nav?.indicator($('#site-header'),false);
  updateToolStory();
 }
 function scheduleNavUpdate(){if(!frame)frame=requestAnimationFrame(onScroll);}
 window.addEventListener('scroll',scheduleNavUpdate,{passive:true});
 window.addEventListener('resize',()=>{window.Reference1Nav?.fit();syncNavigationGroups();closeMobile();closeCreate();closeAccount();window.Reference1Nav?.indicator($('#site-header'),true);sizeToolStory();scheduleNavUpdate();});
 // FAQ expansion, language and fonts can change page height without scrolling.
 new ResizeObserver(scheduleNavUpdate).observe($('.ads-page'));
 $('.ads-review').hidden=!new URLSearchParams(location.search).has('review');
 toolCards.forEach(card=>{
  card.addEventListener('focusin',()=>{
   if(toolGrid.dataset.scheme==='b'){
    if(toolGalleryWide.matches)scrollToToolStory(toolCards.indexOf(card));
    else setToolStory(toolCards.indexOf(card));
   }
  });
  const trigger=$('.ads-tool-toggle',card);
  const isGalleryHover=event=>toolGrid.dataset.scheme==='c'&&toolGalleryHover.matches&&event.pointerType==='mouse';
  card.addEventListener('pointerenter',event=>{
   if(isGalleryHover(event))showToolGalleryCard(card);
  });
  trigger.addEventListener('click',event=>{
   if(toolGrid.dataset.scheme==='c'&&toolGalleryWide.matches){
    showToolGalleryCard(card);
    return;
   }
   const open=trigger.getAttribute('aria-expanded')!=='true';
   if(open&&toolGrid.dataset.scheme==='c')showToolGalleryCard(card);
   else setToolDetails(card,open);
  });
  card.addEventListener('keydown',event=>{
   if(event.key!=='Escape'||!card.classList.contains('is-tool-open'))return;
   event.stopPropagation();
   trigger.focus({preventScroll:true});
   if(toolGrid.dataset.scheme!=='c'||!toolGalleryWide.matches)setToolDetails(card,false);
  });
 });
 let galleryMeasurementWidth;
 new ResizeObserver(([entry])=>{
  if(entry.contentRect.width===galleryMeasurementWidth)return;
  galleryMeasurementWidth=entry.contentRect.width;
  sizeToolGallery();
  sizeToolStory();
 }).observe(toolGrid);
 toolGalleryWide.addEventListener('change',()=>{
  ensureDesktopTool();
  sizeToolGallery();
 });
 document.fonts.ready.then(()=>{sizeToolGallery();sizeToolStory();});
 // Preview methods are available to the launcher; no settings apply until opened.
 {
  const targets={
   reveal:'#why-red-ads',copy:'#tools',benefit:'#why-red-ads',flip:'#why-red-ads',illustration:'#why-red-ads',tool:'#tools',gallery:'#tools',sticky:'#tools',
   lead:'#approach',leadCopy:'#approach',faq:'#faq',menu:'#top',scroll:'#approach',
   hover:'#approach',control:'#approach',step:'#get-started',nav:'#top'
  };
  const moduleTargets={navigation:'#top',hero:'#top',benefits:'#why-red-ads',tools:'#tools',steps:'#get-started',lead:'#approach',faq:'#faq'};
  function motionTarget(group,module){
   return ['reveal','copy','hover','nav'].includes(group)&&moduleTargets[module]?moduleTargets[module]:targets[group]||'#top';
  }
  window.RedAdsMotion={
   refresh(){
    window.RedAdsBenefitCards?.refresh();
    sizeToolGallery();
    sizeToolStory();
    $$('.ads-card-scroll').forEach(updateCardScrollHint);
   },
   locate(group,module){
    closeCreate();closeMobile();closeAccount();
    let scheme={benefit:['benefit','a'],flip:['benefit','a'],illustration:['benefit','a'],tool:['tool','c'],sticky:['tool','b'],gallery:['tool','c'],
     copy:['tool','c'],lead:['lead','b'],leadCopy:['lead','b'],scroll:['lead','b'],hover:['lead','a'],control:['lead','a']}[group];
    if(group==='copy'&&module==='lead')scheme=['lead','a'];
    if(group==='copy'&&module==='benefits')scheme=['benefit','a'];
    if(group==='hover'&&module==='benefits')scheme=['benefit','a'];
    if(scheme)$('[data-'+scheme[0]+'-scheme="'+scheme[1]+'"]').click();
    if(group==='illustration'){
     window.RedAdsBenefitCards?.state(false);
     $('.ads-benefit-art',benefitGrid)?.scrollIntoView({behavior:'instant',block:'center'});
     return;
    }
    if((group==='sticky'||module==='tools')&&toolGrid.dataset.scheme==='b'&&toolGalleryWide.matches)scrollToToolStory(0);
    else $(motionTarget(group,module)).scrollIntoView({behavior:'instant',block:'start'});
   },
   story(index){
    if(toolGrid.dataset.scheme!=='b')return;
    if(toolGalleryWide.matches)scrollToToolStory(index);
    else toolCards[index].scrollIntoView({behavior:'instant',block:'center'});
    setToolStory(index);
   },
   benefit(index){
    window.RedAdsBenefitCards?.state(false);
    window.RedAdsBenefitCards?.state(true,index);
   },
   art(index){
    if(benefitGrid.dataset.scheme!=='a')$('[data-benefit-scheme="a"]').click();
    window.RedAdsBenefitCards?.state(false);
    const media=$$('.ads-benefit-art',benefitGrid)[index??0];
    media?.scrollIntoView({behavior:'instant',block:'center'});
    window.RedAdsBenefitCards?.replayArt(index);
   },
   state(group,open){
    if(group==='benefit'||group==='flip')window.RedAdsBenefitCards?.state(open);
    if(['tool','gallery','copy'].includes(group)){
     toolCards.forEach(card=>setToolDetails(card,false));
     if(open){
      if(toolGrid.dataset.scheme==='c')showToolGalleryCard(toolCards[1]);
      else toolCards.forEach(card=>setToolDetails(card,true));
     }
    }
    if(['lead','leadCopy','scroll'].includes(group)){
     $$('.ads-lead-preview').forEach(card=>setLeadPreview(card,open));
    }
    if(group==='hover'||group==='control'){
     $$('#lead-cards .dc-btn').forEach(trigger=>{
      if((trigger.getAttribute('aria-expanded')==='true')!==open)trigger.click();
     });
    }
    if(group==='faq'){
     faqOpen=-1;
     updateFaq(open?0:-1);
    }
    if(group==='menu'){
     const mobile=$('.nav__toggle');
     if(getComputedStyle(mobile).display!=='none'){
      $('#main-navigation').classList.toggle('is-open',open);
      mobile.setAttribute('aria-expanded',String(open));
     }
     $('#create-menu').inert=!open;
     $('#create-trigger').setAttribute('aria-expanded',String(open));
    }
   },
   scroll(position){
    const body=$$('.ads-lead-body').at(-1);
    if(!body)return;
    body.scrollTop=(body.scrollHeight-body.clientHeight)*position;
    updateCardScrollHint(body);
   },
   replay(group,module){
    const scope=$(motionTarget(group,module));
    const nodes=$$('.reveal-up',scope);
    if(scope.id==='tools')nodes.push(...$$('.reveal-up',toolGrid));
    nodes.forEach(node=>node.classList.remove('is-revealed'));
    void scope.offsetHeight;
    requestAnimationFrame(()=>nodes.forEach(node=>node.classList.add('is-revealed')));
   }
  };
 }
 window.Reference1Nav?.fit();syncNavigationGroups();setLanguage(language,false);setAccount(false);onScroll();
})();
