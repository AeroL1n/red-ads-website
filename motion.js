/* Opt-in local motion lab. Normal pages retain the CSS baseline. */
(function mountMotionLab(){
 'use strict';
 if(document.getElementById('ads-motion-lab'))return;
 if(new URLSearchParams(location.search).get('motion')!=='1'){
  // Keep the ordinary demo at its baseline until the user opens the editor.
  const host=document.createElement('div');host.id='ads-motion-lab';
  const root=host.attachShadow({mode:'open'});
  root.innerHTML='<style>:host{position:fixed;right:16px;bottom:16px;z-index:5000;color:#171717;font:14px/1.5 "Poppins",Arial,sans-serif}button{font:inherit;cursor:pointer;padding:7px 11px;border:1px solid #ddd;border-radius:999px;background:#fff;color:#171717;box-shadow:0 3px 18px #0002}button:focus-visible{outline:2px solid #ff2442;outline-offset:2px}</style><button id="launcher" aria-expanded="false">动效调节</button>';
  root.addEventListener('click',event=>event.stopPropagation());
  root.querySelector('button').addEventListener('click',()=>{
   const url=new URL(location.href);url.searchParams.set('motion','1');
   history.replaceState(null,'',url.pathname+url.search+url.hash);
   host.remove();mountMotionLab();
   document.getElementById('ads-motion-lab')?.shadowRoot.querySelector('#launcher')?.click();
  });
  document.body.append(host);return;
 }
 const api=window.RedAdsMotion;
 if(!api)return;
 const referenceReveal=getComputedStyle(document.documentElement);
 const referenceEase=referenceReveal.getPropertyValue('--reveal-ease').trim();
 const imageEase='cubic-bezier(0.4,0,0.2,1)';
 const number=(key,label,value,min,max,unit='ms',step=1)=>({key,label,value,min,max,unit,step,type:'number'});
 const ease=(key,label,value='ease')=>({key,label,value,type:'ease',unit:''});
 const groups=[
  {id:'reveal',name:'页面滚动入场',source:'参考 reveal · 原始参数',fields:[
   number('reveal-duration','持续时间',parseFloat(referenceReveal.getPropertyValue('--reveal-duration')),0,3000),
   number('reveal-distance','上移距离',parseFloat(referenceReveal.getPropertyValue('--reveal-distance')),0,150,'px'),
   number('reveal-stagger','项目间延迟',parseFloat(referenceReveal.getPropertyValue('--reveal-stagger')),0,500),
   ease('reveal-ease','缓动曲线',referenceEase)]},
  {id:'copy',name:'卡片正文渐显（共用）',source:'参考卡片原生渐显 · 卖点 A / 工具 C / LEAD A 共用',fields:[
   number('copy-duration','持续时间',600,0,2000),
   number('copy-distance','上移距离',40,0,120,'px'),
   number('copy-delay','首次延迟',0,0,800),
   number('copy-stagger','段落间延迟',50,0,300),
   number('copy-opacity','初始透明度',0,0,1,'',0.05),
   ease('copy-ease','缓动曲线',referenceEase)]},
  {id:'benefit',name:'卖点 A 展开',active:false,source:'静态插画评审阶段暂不启用展开；保留旧参数以兼容配置。',fields:[
   number('benefit-duration','展开 / 淡入时间',220,0,1500),
   ease('benefit-ease','缓动曲线')]},
  {id:'flip',name:'卖点 A 卡片翻面',source:'React Bits FlipCard JS-CSS · 悬浮翻面 / 品牌红背面适配',fields:[
   number('flip-stiffness','翻转弹簧力度',170,60,400,'',1),
   number('flip-damping','翻转弹簧阻尼',22,12,50,'',1),
   number('flip-perspective','翻转透视距离',1100,600,2400,'px',10) ]},
  {id:'illustration',name:'插画元素动效',source:'参考官网向上弹起 / 压缩回弹节奏 · 本页 SVG 适配；参数修改后重播生效',fields:[
   {key:'art-frequency',label:'播放频率',value:1,type:'choice',unit:'',options:[{value:1,label:'每次进入'},{value:0,label:'仅首次'},{value:2,label:'停留循环'}]},
   {...number('art-trigger','触发临界线位置',75,40,95,'%',1),help:'插画中心越过导航下阅读区域的这条位置线时触发；离开后再次进入可重播。'},
   {...number('art-interval','停留循环间隔',1200,300,5000,'ms',100),help:'仅在停留循环模式下生效，上一轮落稳后再等待这个间隔。'},
   {...number('art-card-stagger','同排插画错峰间隔',100,0,240),help:'桌面从左到右依次延迟，默认0 / 100 / 200ms；手机各自触发，不额外等待。'},
   number('art-duration','主体动作时间',1100,400,1600),
   number('art-aux-duration','辅助元素动作时间',1100,500,1800),
   number('art-aux-delay','第一个辅助元素延迟',120,0,400),
   number('art-stagger','两个辅助元素错峰间隔',100,0,240),
   {...number('art-aux1-x','辅助元素一横向摆动',4,0,40,'px',1),help:'设计像素，随插画缩放。少量侧摆；定位与收藏向右，笔记向左。'},
   {...number('art-aux1-y','辅助元素一下压距离',28,0,40,'px',1),help:'先下压蓄力，再弹到最终位置上方，回落后递减收稳。'},
   {...number('art-aux2-x','辅助元素二横向摆动',6,0,40,'px',1),help:'店铺与星形徽章略向左，用户气泡略向右；主要动作仍为向上弹起。'},
   {...number('art-aux2-y','辅助元素二下压距离',32,0,40,'px',1),help:'第二个辅助元素稍晚起跳，默认下压32设计像素，再向上回弹。'},
   number('art-elasticity','Q弹强度',1.3,0,1.6,'',0.05),
   {...number('art-lift','元素抬起幅度',6,0,8,'%',0.5),help:'相对52×52插画画布的比例，随插画等比缩放。'},
   number('art-rotation','元素轻摆幅度',4,0,10,'deg',0.5),
   number('art-stretch','元素舒展幅度',15,0,20,'%',0.5),
   number('art-settle','末尾静止收稳时间',180,0,400)]},
  {id:'tool',name:'工具 C 窄屏折叠',source:'Discovery 折叠节奏 · 窄屏预览',fields:[
   number('tool-duration','开合 / 箭头时间',300,0,1500),
   number('tool-gap','展开顶部留白',12,0,48,'px'),
   ease('tool-ease','缓动曲线')]},
  {id:'sticky',name:'工具 B 粘性图文',source:'全局页面滚动驱动 · Technology 图文与参考动效',fields:[
   {...number('sticky-title-offset','标题组位置微调',24,0,160,'px'),help:'24 为默认居中位置；调整时标题与图文一起移动，保持两者间距。'},
   {...number('sticky-content-offset','整组垂直偏移',0,-120,120,'px'),help:'0 为标题与图文整组在导航下居中；负值上移、正值下移。'},
   number('sticky-panel-height','文案滚动区域高度',640,400,1000,'px'),
   {key:'sticky-fade-enabled',label:'启用工具 B 底部渐隐',value:true,type:'boolean',attribute:'data-sticky-fade-disabled',help:'独立控制工具 B 左侧文案区域的渐隐。'},
   {...number('sticky-fade-range','工具 B 底部渐隐范围',10,0,60,'%'),help:'数值越小，开始淡化的位置越靠底。默认前 90% 保持清晰。'},
   {...number('sticky-fade-end','渐隐末端可见度',0.2,0,1,'',0.05),help:'0 为完全隐去，1 为保持清晰；默认末端保留 20% 可见度。'},
   number('sticky-scroll-ratio','页面滚动与文案推进比例',1,0.5,3,'',0.1),
   number('sticky-entry-hold','首个工具停留距离',96,0,400,'px'),
   number('sticky-exit-hold','最后工具停留距离',160,0,500,'px'),
   number('sticky-image-duration','图片交叉淡入时间',400,0,1800),
   ease('sticky-image-ease','图片淡入缓动',referenceEase),
   number('sticky-trigger','阅读触发位置（距模块顶部）',50,25,75,'%'),
   number('sticky-deadband','切换稳定区（上下各）',8,0,40,'px'),
   number('sticky-indicator-duration','当前工具指示线移动时间',380,0,1500),
   ease('sticky-indicator-ease','指示线移动缓动','cubic-bezier(0.22,1,0.36,1)')]},
  {id:'gallery',name:'工具 C 横向伸展',source:'Gallery 布局 · 当前业务适配值',fields:[
   number('gallery-duration','横向伸展时间',300,0,1600),
   number('gallery-ratio','展开宽度权重',2.4,1,5,'',0.1),
   ease('gallery-ease','横向缓动')]},
  {id:'lead',name:'LEAD B 字母与标题',source:'首字母缩入标题 · 业务适配值',fields:[
   number('lead-duration','字母移动 / 缩放时间',260,0,1600),
   number('lead-scale','收起态字母比例',4.667,1,6,'',0.001),
   number('lead-offset','收起态字母纵向位移',-57,-120,30,'px'),
   number('lead-title-space','收起态标题预留高度',160,90,220,'px'),
   number('lead-title-duration','标题文字淡入时间',110,0,1000),
   number('lead-title-delay','标题文字淡入延迟',150,0,600),
   ease('lead-ease','字母 / 标题缓动')]},
  {id:'leadCopy',name:'LEAD B 新增详情',source:'Commerce 正文参数 · 起点按首字母衔接',fields:[
   number('lead-copy-duration','持续时间',600,0,2000),
   number('lead-copy-distance','上移距离',40,0,120,'px'),
   number('lead-copy-delay','第一条详情延迟',130,0,800),
   number('lead-copy-stagger','第二条追加延迟',50,0,300),
   ease('lead-copy-ease','缓动曲线',referenceEase)]},
  {id:'faq',name:'FAQ 折叠',source:'线上 Discovery 对照参数',fields:[
   number('faq-duration','开合 / 加号时间',300,0,1600),
   number('faq-gap','展开顶部留白',12,0,48,'px'),
   number('faq-angle','展开加号角度',45,0,180,'deg'),
   ease('faq-ease','缓动曲线')]},
  {id:'menu',name:'导航下拉',source:'参考样式 · 商业页过渡',fields:[
   number('menu-duration','出现 / 箭头时间',180,0,1200),
   number('menu-distance','面板上移距离',4,0,40,'px'),
   ease('menu-ease','缓动曲线')]},
  {id:'scroll',name:'LEAD 卡片滚动渐隐',source:'About 遮罩 · LEAD A/B 共用参数',fields:[
   {key:'fade-enabled',label:'启用底部渐隐',value:true,type:'boolean',attribute:'data-fade-disabled'},
   number('fade-range','底部渐隐范围',20,0,60,'%'),
   number('fade-end','底部最终透明度',0,0,1,'',0.05)]},
  {id:'hover',name:'图片与卡片悬浮',source:'Community / Commerce 原参数',fields:[
   number('image-duration','图片缩放时间',450,0,1800),
   number('image-scale','图片悬浮比例',1.04,1,1.2,'',0.01),
   ease('image-ease','图片缓动',imageEase),
   number('content-duration','展开卡内容缩放时间',350,0,1600),
   number('content-scale','展开卡内容比例',1.03,1,1.15,'',0.01),
   number('overlay-duration','LEAD A 红色遮罩时间',400,0,1600),
   ease('overlay-ease','红色遮罩缓动',referenceEase)]},
  {id:'step',name:'插画边缘渐隐',source:'外围静态渐隐；首次入场直接使用共用参考 reveal',fields:[
   {key:'step-edge-enabled',label:'启用插画边缘渐隐',value:true,type:'boolean',attribute:'data-step-edge-disabled',help:'只控制两张 CTA 插画的外围，正文与真实按钮保持清晰。'},
   {...number('step-edge-top','插画顶部渐隐范围',3,0,25,'%'),help:'顶部轻淡；中间的组件标题保留清晰。'},
   number('step-edge-side','插画左右渐隐范围',4,0,25,'%'),
   {...number('step-edge-bottom','插画底部渐隐范围',6,0,30,'%'),help:'范围越大，融入灰底的区域越宽。配合收紧后的安全留白，保持关键界面清晰。'}]},
  {id:'control',name:'LEAD A 加号按钮',source:'Commerce 原按钮 · 状态过渡',fields:[
   number('control-duration','圆形按钮颜色过渡',200,0,1200),
   number('control-rotate-duration','加号旋转时间',300,0,1200),
   number('control-angle','展开旋转角度',45,0,180,'deg'),
   ease('control-ease','旋转缓动',imageEase)]},
  {id:'nav',name:'导航 / 按钮状态过渡',source:'共享组件原始参数 · 滚动页面、悬浮按钮预览',fields:[
   number('nav-duration','导航滚动表面过渡',200,0,1500),
   number('indicator-duration','导航指示线移动时间',380,0,1500),
   number('indicator-fade-duration','导航指示线淡入时间',200,0,1200),
   ease('indicator-ease','导航指示线缓动','cubic-bezier(0.22,1,0.36,1)'),
   number('nav-link-duration','导航文字悬浮时间',250,0,1200),
   number('mobile-icon-duration','手机菜单图标旋转时间',180,0,1200),
   number('button-duration','正文按钮颜色过渡',220,0,1200),
   number('arrow-duration','正文按钮箭头过渡',220,0,1200),
   number('arrow-distance','正文按钮箭头位移',2,0,16,'px'),
   number('hero-button-duration','Hero 按钮颜色过渡',180,0,1200)]}
 ];
 const modules=[
  {id:'all',name:'全部模块',groups:groups.map(group=>group.id),preferred:'reveal'},
  {id:'shared',name:'全局共用',groups:['reveal','copy','hover','nav'],preferred:'reveal'},
  {id:'navigation',name:'导航栏',groups:['menu','nav'],preferred:'menu'},
  {id:'hero',name:'Hero 首屏',groups:['nav'],preferred:'nav'},
  {id:'benefits',name:'三个卖点',groups:['illustration','flip','copy','reveal'],preferred:'illustration'},
  {id:'tools',name:'三个工具',groups:['sticky','gallery','tool','copy','reveal','nav'],preferred:'sticky'},
  {id:'steps',name:'两步操作 CTA',groups:['reveal','step','nav'],preferred:'reveal'},
  {id:'lead',name:'LEAD 方法论',groups:['lead','leadCopy','scroll','control','copy','hover','reveal'],preferred:'lead'},
  {id:'faq',name:'FAQ',groups:['faq','reveal'],preferred:'faq'}
 ];
 const sharedNotes={
  reveal:'共用参数：影响卖点、工具、两步操作、LEAD 和 FAQ 的滚动入场。',
  copy:'共用参数：影响卖点 A 两个小点、工具 C 和 LEAD A 的正文渐显；基准直接采用参考卡片原值。',
  hover:'共用参数：图片缩放影响卖点与 LEAD A；内容缩放、红色遮罩仅用于 LEAD A。',
  nav:'导航与 Hero 各自独立；正文按钮参数由工具和两步操作 CTA 共用。'
 };
 const fields=groups.flatMap(group=>group.fields);
 const byKey=new Map(fields.map(field=>[field.key,field]));
 const retiredMotionKeys=new Set(['flip-delay','flip-duration','flip-stagger','flip-distance','step-duration','step-delay','step-ease','step-detail-duration','step-detail-distance','step-detail-delay','step-detail-stagger','step-detail-ease']);
 const defaults=Object.fromEntries(fields.map(field=>[field.key,field.value]));
 const storageKey='redads-motion-v1';
 const illustrationRevision=2;
 const stepSpacingRevision=2;
 // Upgrade unchanged defaults from the rejected outward-travel prototype.
 // Keep deliberate adjustments, frequency/trigger choices and all other groups.
 const previousArtDefaults={'art-duration':800,'art-aux-duration':900,'art-aux-delay':100,'art-stagger':80,'art-aux1-x':20,'art-aux2-x':24,'art-aux2-y':16,'art-rotation':7,'art-settle':120};
 function upgradeSavedConfig(data){
  const result={...data.values};
  if(data.illustrationRevision!==illustrationRevision){
   Object.entries(previousArtDefaults).forEach(([key,value])=>{if(result[key]===value)result[key]=defaults[key];});
  }
  if(data.stepSpacingRevision!==stepSpacingRevision){
   Object.entries({'step-edge-top':6,'step-edge-side':8,'step-edge-bottom':14}).forEach(([key,value])=>{if(result[key]===value)result[key]=defaults[key];});
  }
  return result;
 }
 let values={...defaults},selected=groups[0],selectedModule=modules[0],saveTimer,replayTimer,scrollTimer,refreshFrame;
 function visibleFields(){
  if(selected.id==='nav'){
   if(selectedModule.id==='navigation')return selected.fields.slice(0,6);
   if(selectedModule.id==='hero')return selected.fields.slice(-1);
   if(['tools','steps'].includes(selectedModule.id))return selected.fields.slice(6,9);
  }
  if(selected.id==='hover'&&selectedModule.id==='benefits')return selected.fields.slice(0,3);
  return selected.fields;
 }
 const page=document.querySelector('.ads-site');
 function validate(field,value){
  if(field.type==='choice')return field.options.some(option=>option.value===value);
  if(field.type==='number')return typeof value==='number'&&Number.isFinite(value)&&value>=field.min&&value<=field.max;
  if(field.type==='boolean')return typeof value==='boolean';
  return typeof value==='string'&&CSS.supports('transition-timing-function',value)&&!/var\(|inherit|initial|unset/.test(value);
 }
 let storageMessage='';
 try{
  const saved=JSON.parse(localStorage.getItem(storageKey)||'null');
  if(saved?.version===1&&saved.values){
   const restored=upgradeSavedConfig(saved);
   fields.forEach(field=>{if(validate(field,restored[field.key]))values[field.key]=restored[field.key];});
   storageMessage='已恢复本机保存的调整。';
  }
 }catch(_){storageMessage='本地配置读取失败，已使用基准值。';}
 page.setAttribute('data-motion-lab','');
 function apply(){
  fields.forEach(field=>{
   if(field.type==='boolean')page.toggleAttribute(field.attribute,!values[field.key]);
   else page.style.setProperty('--ads-'+field.key,values[field.key]+field.unit);
  });
  cancelAnimationFrame(refreshFrame);
  refreshFrame=requestAnimationFrame(()=>api.refresh());
 }
 apply();
 const host=document.createElement('div');
 host.id='ads-motion-lab';
 document.body.append(host);
 const root=host.attachShadow({mode:'open'});
 // Panel actions must not trigger the page's outside-click menu dismissals.
 root.addEventListener('click',event=>event.stopPropagation());
 root.innerHTML=[
 '<style>',
 ':host{position:fixed;right:16px;bottom:16px;z-index:5000;color:#171717;font:14px/1.5 "Poppins",Arial,sans-serif}',
 '*{box-sizing:border-box} [hidden]{display:none!important}',
 'button,input,select{font:inherit}button{cursor:pointer}button:focus-visible,input:focus-visible,select:focus-visible{outline:2px solid #ff2442;outline-offset:2px}',
 'button{padding:7px 11px;border:1px solid #ddd;border-radius:9px;background:#fff;color:#171717}button[aria-pressed=true]{border-color:#ff2442;color:#ff2442;background:#fff4f6}',
 '#launcher{border-radius:999px;box-shadow:0 3px 18px #0002}',
 '#panel{width:350px;max-width:calc(100vw - 24px);height:min(760px,85dvh);display:flex;flex-direction:column;background:#fff;border:1px solid #ddd;border-radius:16px;box-shadow:0 8px 40px #0002;overflow:hidden}',
 'header{display:flex;justify-content:space-between;align-items:center;padding:14px 16px;border-bottom:1px solid #eee}',
 '#filters{padding:0 16px 12px;border-bottom:1px solid #eee;flex-shrink:0}',
 'header strong{font-weight:600}#scroll{overflow-y:auto;padding:14px 16px;flex:1;min-height:0}',
 '.hint{font-size:12px;color:#666;margin:7px 0 12px}.filter-label{display:block;margin:8px 0 5px}select{width:100%;padding:8px;border:1px solid #ccc;border-radius:8px;background:white}',
 '.actions{display:flex;gap:6px;flex-wrap:wrap;margin:10px 0}.actions button{font-size:12px}',
 '.field{padding:11px 0;border-bottom:1px solid #eee}.field label{display:block;font-size:13px;margin-bottom:6px}',
 '.inputs{display:flex;align-items:center;gap:9px}.inputs input[type=range]{flex:1;min-width:0;accent-color:#ff2442}',
 'input[type=number]{width:79px;padding:5px;border:1px solid #ccc;border-radius:6px}input[type=text]{width:100%;padding:7px;border:1px solid #ccc;border-radius:6px}',
 '.unit{font-size:12px;color:#666;width:22px}.baseline{display:flex;justify-content:space-between;align-items:center;color:#777;font-size:11px;margin-top:5px}',
 '.baseline button{border:0;padding:2px 5px;font-size:11px}.changed label::after{content:" · 已调整";color:#d51b39;font-size:11px}',
 'footer{border-top:1px solid #eee;padding:8px 16px}#status{font-size:12px;color:#555;min-height:18px;margin:0}',
 '</style>',
 '<button id="launcher" aria-expanded="false" aria-controls="panel">动效调节</button>',
 '<section id="panel" aria-label="动效调节" hidden>',
 '<header><strong>动效调节</strong><button id="collapse" aria-label="收起调节面板">收起</button></header>',
 '<div id="filters"><label class="filter-label" for="module">页面模块</label><select id="module"></select>',
 '<label class="filter-label" for="group">动效类型</label><select id="group"></select></div><div id="scroll">',
 '<p class="hint" id="source"></p><p class="hint" id="scope"></p>',
 '<div class="actions"><button id="locate">定位模块</button><button id="replay">重播本模块</button><button id="open">展开</button><button id="close">收起</button></div>',
 '<div class="actions" id="scrollStates" hidden><button data-scroll="0">顶部</button><button data-scroll="0.5">中间</button><button data-scroll="1">底部</button></div>',
 '<div class="actions" id="storyStates" hidden><button data-story="0"></button><button data-story="1"></button><button data-story="2"></button></div>',
 '<div class="actions" id="benefitStates" hidden><button data-benefit-preview="0">海外拓客</button><button data-benefit-preview="1">内容激发</button><button data-benefit-preview="2">种出商机</button></div>',
 '<div class="actions" id="artStates" hidden><button data-art-preview="0">重播海外拓客</button><button data-art-preview="1">重播内容激发</button><button data-art-preview="2">重播种出商机</button></div>',
 '<p class="hint" id="reduced"></p><div id="fields"></div>',
 '<div class="actions"><button id="resetGroup">恢复本组</button><button id="resetAll">全部恢复基准</button></div>',
 '<div class="actions"><button id="save">保存到本机</button><button id="export">导出配置</button><button id="import">导入配置</button></div>',
 '<input id="file" type="file" accept=".json,application/json" hidden>',
 '<p class="hint">自动保存在本浏览器。调节仅在 motion=1 页面生效。导出配置可交回应用到源码。</p></div>',
 '<footer><p id="status" role="status" aria-live="polite"></p></footer></section>'
 ].join('');
 const $=selector=>root.querySelector(selector);
 function report(message){$('#status').textContent=message;}
 function save(){
  try{localStorage.setItem(storageKey,JSON.stringify({version:1,illustrationRevision,stepSpacingRevision,values}));report('已保存到本机');}
  catch(_){report('本机保存不可用，可导出配置保留调整。');}
 }
 function scheduleSave(){clearTimeout(saveTimer);saveTimer=setTimeout(save,300);}
 function setValue(field,value){
  if(!validate(field,value)){report('请输入有效范围内的数值或 CSS 缓动曲线。');return;}
  values[field.key]=value;
  apply();syncField(field);scheduleSave();
 }
 const widgets=new Map();
 function syncField(field){
  const widget=widgets.get(field.key);
  if(!widget)return;
  widget.element.classList.toggle('changed',values[field.key]!==field.value);
  widget.inputs.forEach(input=>{
   if(field.type==='choice')input.setAttribute('aria-pressed',String(Number(input.dataset.choice)===values[field.key]));
   else if(field.type==='boolean')input.checked=values[field.key];
   else input.value=values[field.key];
  });
 }
 function render(){
  widgets.clear();$('#fields').replaceChildren();
  $('#source').textContent=selected.source;
  $('#scope').textContent=sharedNotes[selected.id]||'仅影响当前动效类型对应的模块与方案。';
  if(selected.id==='nav'&&['tools','steps'].includes(selectedModule.id))$('#scope').textContent='共用参数：工具与两步操作 CTA 的正文按钮同步变化。';
  if(selected.id==='nav'&&selectedModule.id==='hero')$('#scope').textContent='仅影响 Hero 首屏按钮。';
  if(selected.id==='nav'&&selectedModule.id==='navigation')$('#scope').textContent='仅影响导航栏、指示线与手机菜单。';
  $('#scrollStates').hidden=selected.id!=='scroll';
  $('#storyStates').hidden=selected.id!=='sticky';
  $('#benefitStates').hidden=selected.id!=='flip';
  $('#artStates').hidden=selected.id!=='illustration';
  root.querySelectorAll('[data-story]').forEach((button,index)=>button.textContent=document.getElementById(['pro','bc','am'][index]+'-tool-title').textContent);
  $('#open').hidden=selected.active===false||['reveal','step','nav','sticky','illustration'].includes(selected.id)||(selected.id==='hover'&&selectedModule.id==='benefits');
  $('#close').hidden=$('#open').hidden;
  $('#open').textContent=selected.id==='flip'?'翻到背面':'展开';
  $('#close').textContent=selected.id==='flip'?'返回正面':'收起';
  $('#replay').textContent=selected.id==='illustration'?'重播三幅插画':'重播本模块';
  visibleFields().forEach(field=>{
   const element=document.createElement('div');element.className='field';
   const label=document.createElement('label');label.textContent=field.label;label.htmlFor='motion-'+field.key;
   const inputs=document.createElement('div');inputs.className='inputs';
   const controls=[];
   if(field.type==='choice'){
    inputs.setAttribute('role','group');inputs.setAttribute('aria-label',field.label);
    field.options.forEach(option=>{
     const button=document.createElement('button');button.type='button';button.textContent=option.label;
     button.dataset.choice=String(option.value);
     button.addEventListener('click',()=>setValue(field,option.value));
     inputs.append(button);controls.push(button);
    });
   }else if(field.type==='number'){
    ['range','number'].forEach((type,index)=>{
     const input=document.createElement('input');
     input.type=type;input.min=field.min;input.max=field.max;input.step=field.step;
     input.id=index?'motion-'+field.key:'slider-'+field.key;
     input.setAttribute('aria-label',field.label+(index?'数值':'滑块'));
     input.addEventListener(type==='range'?'input':'change',()=>{
      if(input.value!=='')setValue(field,Number(input.value));
     });
     inputs.append(input);controls.push(input);
    });
    const unit=document.createElement('span');unit.className='unit';unit.textContent=field.unit;inputs.append(unit);
   }else{
    const input=document.createElement('input');
    input.id='motion-'+field.key;
    input.type=field.type==='boolean'?'checkbox':'text';
    if(field.type==='ease')input.setAttribute('list','motion-eases');
    input.addEventListener('change',()=>setValue(field,field.type==='boolean'?input.checked:input.value.trim()));
    inputs.append(input);controls.push(input);
   }
   const baseline=document.createElement('div');baseline.className='baseline';
   const text=document.createElement('span');text.textContent='基准 '+(field.type==='choice'?field.options.find(option=>option.value===field.value).label:field.value+(field.unit||''));
   const reset=document.createElement('button');reset.textContent='恢复';reset.setAttribute('aria-label','恢复'+field.label);reset.addEventListener('click',()=>setValue(field,field.value));
   baseline.append(text,reset);element.append(label,inputs,baseline);
   if(field.help){const hint=document.createElement('p');hint.className='hint';hint.textContent=field.help;element.append(hint);}
   if(selected.active===false)controls.forEach(input=>input.disabled=true);
   $('#fields').append(element);
   widgets.set(field.key,{element,inputs:controls});syncField(field);
  });
 }
 const datalist=document.createElement('datalist');datalist.id='motion-eases';
 ['ease','linear','ease-out',referenceEase,imageEase].forEach(value=>{const option=document.createElement('option');option.value=value;datalist.append(option);});
 root.append(datalist);
 function renderGroupOptions(){
  $('#group').replaceChildren();
  selectedModule.groups.forEach(id=>{
   const group=groups.find(group=>group.id===id);
   const option=document.createElement('option');option.value=id;option.textContent=group.name;
   if(group.active===false)option.textContent+='（暂未启用）';
   if(id==='nav'&&selectedModule.id==='navigation')option.textContent='导航与指示线';
   if(id==='nav'&&selectedModule.id==='hero')option.textContent='Hero 按钮';
   if(id==='nav'&&['tools','steps'].includes(selectedModule.id))option.textContent='正文 CTA 按钮（共用）';
   if(id==='hover'&&selectedModule.id==='benefits')option.textContent='卖点图片悬浮（共用）';
   $('#group').append(option);
  });
  $('#group').value=selected.id;
 }
 modules.forEach(module=>{const option=document.createElement('option');option.value=module.id;option.textContent=module.name;$('#module').append(option);});
 renderGroupOptions();
 function cancelPreviews(){clearTimeout(replayTimer);clearTimeout(scrollTimer);}
 function locateSelected(){api.locate(selected.id,selectedModule.id);}
 function stateGroup(){
  if(selected.id==='copy'&&selectedModule.id==='benefits')return 'benefit';
  return selected.id==='copy'&&selectedModule.id==='lead'?'control':selected.id;
 }
 $('#module').addEventListener('change',()=>{
  cancelPreviews();selectedModule=modules.find(module=>module.id===$('#module').value);
  selected=groups.find(group=>group.id===selectedModule.preferred);
  renderGroupOptions();render();locateSelected();
 });
 $('#group').addEventListener('change',()=>{
  cancelPreviews();selected=groups.find(group=>group.id===$('#group').value);
  render();locateSelected();
 });
 $('#locate').addEventListener('click',locateSelected);
 $('#open').addEventListener('click',()=>{cancelPreviews();locateSelected();api.state(stateGroup(),true);});
 $('#close').addEventListener('click',()=>{cancelPreviews();api.state(stateGroup(),false);});
 $('#replay').addEventListener('click',()=>{
  cancelPreviews();locateSelected();
  if(selected.id==='illustration'){api.art();return;}
  if(selected.active===false){api.replay('reveal','benefits');return;}
  if(selected.id==='sticky'){
   api.story(0);
   replayTimer=setTimeout(()=>api.story(1),values['sticky-image-duration']+80);
   return;
  }
  if(['reveal','step'].includes(selected.id)){api.replay(selected.id,selectedModule.id);return;}
  if(selected.id==='hover'&&selectedModule.id==='benefits'){report('请悬浮卖点插图预览图片缩放。');return;}
  if(selected.id==='nav'){
   if(['hero','tools','steps'].includes(selectedModule.id)){report('请悬浮当前模块的按钮预览颜色与箭头变化。');return;}
   scrollTo({top:0,behavior:'instant'});
   replayTimer=setTimeout(()=>scrollTo({top:80,behavior:'instant'}),values['nav-duration']+80);
   report('重播导航表面过渡；按钮效果请悬浮按钮预览。');return;
  }
  api.state(stateGroup(),false);
  const wait=Math.max(values['lead-duration'],values['tool-duration'],values['faq-duration'],values['gallery-duration'],values['benefit-duration'],values['menu-duration']);
  const group=stateGroup();replayTimer=setTimeout(()=>api.state(group,true),wait+60);
 });
 root.querySelectorAll('[data-scroll]').forEach(button=>button.addEventListener('click',()=>{
  cancelPreviews();api.locate('scroll');api.state('scroll',true);
  scrollTimer=setTimeout(()=>api.scroll(Number(button.dataset.scroll)),values['lead-duration']+60);
 }));
 root.querySelectorAll('[data-story]').forEach(button=>button.addEventListener('click',()=>{
  cancelPreviews();api.locate('sticky');api.story(Number(button.dataset.story));
 }));
 root.querySelectorAll('[data-benefit-preview]').forEach(button=>button.addEventListener('click',()=>{
  cancelPreviews();locateSelected();api.benefit(Number(button.dataset.benefitPreview));
 }));
 root.querySelectorAll('[data-art-preview]').forEach(button=>button.addEventListener('click',()=>{
  cancelPreviews();api.art(Number(button.dataset.artPreview));
 }));
 $('#resetGroup').addEventListener('click',()=>{visibleFields().forEach(field=>values[field.key]=field.value);apply();render();save();});
 $('#resetAll').addEventListener('click',()=>{values={...defaults};apply();render();save();});
 $('#save').addEventListener('click',save);
 $('#export').addEventListener('click',()=>{
  const data={version:1,illustrationRevision,stepSpacingRevision,values,baseline:defaults};
  const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
  const link=document.createElement('a');link.href=url;link.download='red-ads-motion.json';link.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);report('已导出配置，可交回应用到源码。');
 });
 $('#import').addEventListener('click',()=>$('#file').click());
 $('#file').addEventListener('change',async()=>{
  try{
   const file=$('#file').files[0];if(!file)return;
   const data=JSON.parse(await file.text());
   if(data.version!==1||!data.values||Array.isArray(data.values))throw Error();
   const entries=Object.entries(upgradeSavedConfig(data)).filter(([key])=>!retiredMotionKeys.has(key));
   if(!entries.length||entries.some(([key,value])=>!byKey.has(key)||!validate(byKey.get(key),value)))throw Error();
   values={...defaults,...Object.fromEntries(entries)};apply();render();save();report('已导入并保存配置。');
  }catch(_){report('导入失败，请选择有效的动效配置 JSON。');}
  $('#file').value='';
 });
 $('#collapse').addEventListener('click',()=>{$('#panel').hidden=true;$('#launcher').hidden=false;$('#launcher').setAttribute('aria-expanded','false');$('#launcher').focus();});
 $('#launcher').addEventListener('click',()=>{$('#panel').hidden=false;$('#launcher').hidden=true;$('#launcher').setAttribute('aria-expanded','true');$('#collapse').focus();});
 const reduced=matchMedia('(prefers-reduced-motion:reduce)');
 function updateReduced(){$('#reduced').textContent=reduced.matches?'系统已开启减少动态效果，动效会按无动画方式预览。':'拖动滑块后可重播；缓动支持 ease 或 cubic-bezier。';}
 reduced.addEventListener('change',updateReduced);updateReduced();
 render();report(storageMessage||'基准参数已载入，可开始调节。');
})();
