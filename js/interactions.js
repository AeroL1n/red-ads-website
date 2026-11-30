(function(){"use strict";var cleanups=[];
function initTimeline(){
  var section=document.querySelector(".timeline");
  if(!section||section.__timelineActive)return;
  var years=Array.prototype.slice.call(section.querySelectorAll(".timeline__year"));
  var panels=Array.prototype.slice.call(section.querySelectorAll(".timeline__panel"));
  var events=section.querySelector(".timeline__events");
  var prev=section.querySelector(".timeline__nav-btn--prev");
  var next=section.querySelector(".timeline__nav-btn--next");
  var status=section.querySelector(".timeline__status");
  var picker=section.querySelector(".timeline__picker");
  var yearList=section.querySelector(".timeline__years");
  var layout=section.querySelector(".timeline__layout");
  var views=Array.prototype.slice.call(section.querySelectorAll(".timeline__view-btn"));
  if(!years.length||years.length!==panels.length||!events||!prev||!next||!picker||!yearList||!layout||views.length!==2)return;
  if(years.some(function(year){return !panels.some(function(panel){return panel.getAttribute("data-year")===year.getAttribute("data-year");});}))return;
  section.__timelineActive=true;
  var active=0,horizontal=false;
  var track=document.createElement("div");
  var grid=document.createElement("div");
  var actions=document.createElement("div");
  var panelMap=Object.create(null);
  var horizontalScrollFrame=0,scrollTarget=null;
  panels.forEach(function(panel){panelMap[panel.getAttribute("data-year")]=panel;});
  track.className="timeline__horizontal-track";
  track.setAttribute("role","region");
  track.setAttribute("aria-label","Journey timeline");
  track.tabIndex=0;
  grid.className="timeline__horizontal-grid";
  actions.className="timeline__horizontal-actions";
  track.appendChild(grid);
  function scrollToYear(index){
    var target=years[index];
    scrollTarget=Math.min(target.offsetLeft,Math.max(0,track.scrollWidth-track.clientWidth));
    if(Math.abs(track.scrollLeft-scrollTarget)<1){scrollTarget=null;return;}
    track.scrollTo({left:scrollTarget,behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});
  }
  function show(index,announce){
    active=Math.max(0,Math.min(index,years.length-1));
    var selected=years[active].getAttribute("data-year");
    var first=Math.max(0,Math.min(active-1,years.length-3));
    years.forEach(function(year,i){
      var isActive=i===active;
      year.hidden=!horizontal&&(i<first||i>=first+3);
      year.classList.toggle("is-active",isActive);
      year.setAttribute("aria-pressed",String(isActive));
    });
    panels.forEach(function(panel){panel.hidden=!horizontal&&panel.getAttribute("data-year")!==selected;});
    prev.disabled=active===0;
    next.disabled=active===years.length-1;
    events.scrollTop=0;
    if(horizontal)scrollToYear(active);
    if(status&&announce)status.textContent="Showing highlights for "+selected+".";
  }
  function setView(view){
    var nextHorizontal=view==="horizontal";
    if(horizontal===nextHorizontal)return;
    horizontal=nextHorizontal;
    scrollTarget=null;
    section.classList.toggle("timeline--horizontal",horizontal);
    views.forEach(function(button){button.classList.toggle("is-active",button.getAttribute("data-timeline-view")===(horizontal?"horizontal":"vertical"));button.setAttribute("aria-pressed",String(button.getAttribute("data-timeline-view")===(horizontal?"horizontal":"vertical")));});
    if(horizontal){
      years.forEach(function(year,i){var panel=panelMap[year.getAttribute("data-year")];year.classList.add("timeline__horizontal-year");panel.classList.add("timeline__horizontal-panel");year.style.gridColumn=String(i+1);panel.style.gridColumn=String(i+1);grid.appendChild(year);grid.appendChild(panel);});
      actions.appendChild(prev);actions.appendChild(next);
      layout.appendChild(track);layout.appendChild(actions);
    }else{
      years.forEach(function(year){var panel=panelMap[year.getAttribute("data-year")];year.classList.remove("timeline__horizontal-year");panel.classList.remove("timeline__horizontal-panel");year.style.gridColumn="";panel.style.gridColumn="";yearList.appendChild(year);events.appendChild(panel);});
      picker.querySelector(".timeline__actions").appendChild(prev);picker.querySelector(".timeline__actions").appendChild(next);
      track.remove();actions.remove();
    }
    show(active,false);
  }
  function onClick(e){
    var view=e.target.closest(".timeline__view-btn");
    if(view&&section.contains(view)){setView(view.getAttribute("data-timeline-view"));return;}
    var year=e.target.closest(".timeline__year");
    if(year&&section.contains(year)){show(years.indexOf(year),true);return;}
    if(e.target.closest(".timeline__nav-btn--prev"))show(active-1,true);
    else if(e.target.closest(".timeline__nav-btn--next"))show(active+1,true);
  }
  function onHorizontalScroll(){
    if(!horizontal||horizontalScrollFrame)return;
    horizontalScrollFrame=requestAnimationFrame(function(){
      horizontalScrollFrame=0;
      if(scrollTarget!==null){
        if(Math.abs(track.scrollLeft-scrollTarget)<1)scrollTarget=null;
        return;
      }
      var index=0,distance=Infinity;
      years.forEach(function(year,i){var d=Math.abs(year.offsetLeft-track.scrollLeft);if(d<distance){distance=d;index=i;}});
      active=index;
      years.forEach(function(year,i){year.classList.toggle("is-active",i===active);year.setAttribute("aria-pressed",String(i===active));});
      prev.disabled=active===0;
      next.disabled=active===years.length-1;
    });
  }
  function releaseScrollTarget(){scrollTarget=null;}
  section.addEventListener("click",onClick);
  track.addEventListener("scroll",onHorizontalScroll,{passive:true});
  track.addEventListener("pointerdown",releaseScrollTarget);
  track.addEventListener("wheel",releaseScrollTarget,{passive:true});
  track.addEventListener("keydown",releaseScrollTarget);
  show(0,false);
  cleanups.push(function(){setView("vertical");cancelAnimationFrame(horizontalScrollFrame);track.removeEventListener("scroll",onHorizontalScroll);track.removeEventListener("pointerdown",releaseScrollTarget);track.removeEventListener("wheel",releaseScrollTarget);track.removeEventListener("keydown",releaseScrollTarget);section.removeEventListener("click",onClick);section.__timelineActive=false;});
}
function initOfficeCarousel(){
  var section=document.querySelector(".offices");
  if(!section||section.__officeCarouselActive)return;
  var viewport=section.querySelector(".offices__viewport");
  var track=section.querySelector(".offices__track");
  var cards=section.querySelectorAll(".office-card");
  var prev=section.querySelector(".offices__nav-btn--prev");
  var next=section.querySelector(".offices__nav-btn--next");
  if(!viewport||!track||!cards.length||!prev||!next)return;
  section.__officeCarouselActive=true;
  var target=0,pending=false,scrollTimer=0;
  function maxScroll(){return Math.max(0,viewport.scrollWidth-viewport.clientWidth);}
  function updateButtons(){
    var max=maxScroll();
    prev.disabled=viewport.scrollLeft<=1;
    next.disabled=max<=1||viewport.scrollLeft>=max-1;
  }
  function settle(){
    clearTimeout(scrollTimer);
    scrollTimer=setTimeout(function(){pending=false;target=viewport.scrollLeft;updateButtons();},160);
  }
  function move(direction){
    var step=cards[0].offsetWidth+(parseFloat(getComputedStyle(track).columnGap)||0);
    if(!step)return;
    if(!pending)target=viewport.scrollLeft;
    target=Math.max(0,Math.min(maxScroll(),target+direction*step));
    pending=true;
    viewport.scrollTo({left:target,behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});
    settle();
  }
  function onPrev(){move(-1);}
  function onNext(){move(1);}
  function onScroll(){updateButtons();settle();}
  function onResize(){pending=false;target=viewport.scrollLeft;updateButtons();}
  prev.addEventListener("click",onPrev);
  next.addEventListener("click",onNext);
  viewport.addEventListener("scroll",onScroll,{passive:true});
  window.addEventListener("resize",onResize);
  var frame=requestAnimationFrame(updateButtons);
  cleanups.push(function(){
    cancelAnimationFrame(frame);
    clearTimeout(scrollTimer);
    prev.removeEventListener("click",onPrev);
    next.removeEventListener("click",onNext);
    viewport.removeEventListener("scroll",onScroll);
    window.removeEventListener("resize",onResize);
    section.__officeCarouselActive=false;
  });
}
function initArcMarquee(){var rail=document.querySelector(".community-arc__rail");
if(!rail||rail.classList.contains("community-arc__rail--arc"))return;
rail.classList.add("community-arc__rail--arc");}
function initArcCarousel(){
  var rail=document.querySelector(".community-arc__rail");
  if(!rail)return;
  if(rail.__arcCarousel)return; rail.__arcCarousel=true;
  var order=["--1","--2","--3","--center","--4","--5","--6"];
  var slots=order.map(function(sfx){
    var el=rail.querySelector(".community-arc__wrap"+sfx);
    if(!el)return null;
    var cs=getComputedStyle(el);
    var rot=el.querySelector(".community-arc__rot");
    var rcs=rot?getComputedStyle(rot):null;
    // scale relative to center width (289.994) for cover-flow depth feel
    return {
      left:parseFloat(cs.left),
      top:parseFloat(cs.top),
      w:parseFloat(cs.width),
      h:parseFloat(cs.height),
      z:(cs.zIndex==="auto"?1:parseInt(cs.zIndex,10)),
      rot:rcs?rcs.transform:"none"
    };
  });
  if(slots.indexOf(null)>=0)return;
  var wraps=order.map(function(sfx){return rail.querySelector(".community-arc__wrap"+sfx);});
  // Each wrap keeps its DOM node & image; we animate it across slot geometry.
  // slotOf[i] = current slot index of wrap i.
  var slotOf=wraps.map(function(_,i){return i;});
  // Prep transitions on wrap + inner rot layer.
  wraps.forEach(function(w){
    if(!w)return;
    w.style.transition="left 1.15s cubic-bezier(0.4,0,0.2,1),top 1.15s cubic-bezier(0.4,0,0.2,1),width 1.15s cubic-bezier(0.4,0,0.2,1),height 1.15s cubic-bezier(0.4,0,0.2,1)";
    w.style.willChange="left,top,width,height";
    var rot=w.querySelector(".community-arc__rot");
    if(rot)rot.style.transition="transform 1.15s cubic-bezier(0.4,0,0.2,1)";
  });
  function applySlot(w,s){
    if(!w)return;
    w.style.left=s.left+"px";
    w.style.top=s.top+"px";
    w.style.width=s.w+"px";
    w.style.height=s.h+"px";
    w.style.zIndex=String(s.z);
    var rot=w.querySelector(".community-arc__rot");
    if(rot)rot.style.transform=(s.rot==="none"?"none":s.rot);
  }
  function render(){
    wraps.forEach(function(w,i){applySlot(w,slots[slotOf[i]]);});
  }
  render();
  var timer=null;
  function step(){
    // shift every card one slot toward the left (slot index -1, wrap around)
    slotOf=slotOf.map(function(s){return (s-1+order.length)%order.length;});
    render();
  }
  timer=setInterval(step,2600);
  cleanups.push(function(){
    if(timer)clearInterval(timer);
    wraps.forEach(function(w){
      if(!w)return;
      w.style.transition="";w.style.willChange="";
      w.style.left="";w.style.top="";w.style.width="";w.style.height="";w.style.zIndex="";
      var rot=w.querySelector(".community-arc__rot");
      if(rot){rot.style.transition="";rot.style.transform="";}
    });
    rail.__arcCarousel=false;
  });
}
/* Discovery accordion click toggle */
document.addEventListener("click",function(e){
  var trigger=e.target.closest(".discovery-accordion__trigger");
  if(!trigger)return;
  var accordion=trigger.closest(".discovery-accordion");
  var section=trigger.closest(".discovery-cultures");
  if(!accordion||!section)return;
  var shouldOpen=trigger.getAttribute("aria-expanded")!=="true";
  accordion.querySelectorAll(".discovery-accordion__trigger").forEach(function(button){
    var panel=accordion.querySelector("#"+button.getAttribute("aria-controls"));
    var icon=button.querySelector("img");
    button.setAttribute("aria-expanded","false");
    if(panel){panel.hidden=true;panel.classList.add("is-collapsed");}
    if(icon)icon.src="assets/discovery/accordion-collapsed.svg";
  });
  if(!shouldOpen)return;
  var detail=accordion.querySelector("#"+trigger.getAttribute("aria-controls"));
  var image=section.querySelector(".discovery-cultures__media img");
  var icon=trigger.querySelector("img");
  trigger.setAttribute("aria-expanded","true");
  if(detail){detail.hidden=false;detail.classList.remove("is-collapsed");}
  if(icon)icon.src="assets/discovery/accordion-expanded.svg";
  if(image){image.src=trigger.getAttribute("data-image");image.alt=trigger.getAttribute("data-image-alt");}
});
function initDiscoveryHero(){
  var hero=document.querySelector(".page-hero--discovery");
  if(!hero||hero.__discoveryCarousel)return;
  var carousel=hero.querySelector(".discovery-hero-carousel");
  var slides=Array.prototype.slice.call(hero.querySelectorAll(".discovery-hero-carousel__slide"));
  var dots=Array.prototype.slice.call(hero.querySelectorAll(".discovery-hero-dot"));
  if(!carousel||slides.length<2||!dots.length||dots.length>slides.length)return;
  hero.__discoveryCarousel=true;
  var index=0,startX=null;
  function show(next){
    index=(next+slides.length)%slides.length;
    slides.forEach(function(slide,i){slide.classList.toggle("is-active",i===index);});
    // Keep three visible dots while allowing every slide to be selected.
    var first=Math.max(0,Math.min(index-Math.floor(dots.length/2),slides.length-dots.length));
    dots.forEach(function(dot,i){
      var target=first+i,active=target===index;
      dot.dataset.slideIndex=String(target);
      dot.classList.toggle("is-active",active);
      dot.setAttribute("aria-pressed",active?"true":"false");
      dot.setAttribute("aria-label","Show image "+(target+1)+" of "+slides.length);
    });
  }
  var handlers=dots.map(function(dot){var fn=function(){show(Number(dot.dataset.slideIndex));};dot.addEventListener("click",fn);return fn;});
  function down(e){startX=e.clientX;}
  function up(e){if(startX===null)return;var dx=e.clientX-startX;startX=null;if(Math.abs(dx)>=60)show(index+(dx<0?1:-1));}
  function cancel(){startX=null;}
  var wheelX=0,wheelTimer=0,wheelLocked=false;
  function wheel(e){
    if(Math.abs(e.deltaX)<=Math.abs(e.deltaY)||Math.abs(e.deltaX)<2)return;
    e.preventDefault();
    if(wheelLocked)return;
    wheelX+=e.deltaX;
    clearTimeout(wheelTimer);
    wheelTimer=setTimeout(function(){wheelX=0;},140);
    if(Math.abs(wheelX)<70)return;
    show(index+(wheelX>0?1:-1));
    wheelX=0;wheelLocked=true;
    setTimeout(function(){wheelLocked=false;},650);
  }
  carousel.addEventListener("pointerdown",down);carousel.addEventListener("pointerup",up);carousel.addEventListener("pointercancel",cancel);carousel.addEventListener("wheel",wheel,{passive:false});
  show(0);
  /* Auto-play carousel every 4s */
  var autoTimer=setInterval(function(){show(index+1);},4000);
  carousel.addEventListener("pointerdown",function(){clearInterval(autoTimer);});
  cleanups.push(function(){clearInterval(autoTimer);});
  cleanups.push(function(){dots.forEach(function(dot,i){dot.removeEventListener("click",handlers[i]);});carousel.removeEventListener("pointerdown",down);carousel.removeEventListener("pointerup",up);carousel.removeEventListener("pointercancel",cancel);carousel.removeEventListener("wheel",wheel);clearTimeout(wheelTimer);hero.__discoveryCarousel=false;});
}
function boot(){initTimeline();initOfficeCarousel();initDiscoveryHero();/*arcRingDisabled*/}
function destroy(){cleanups.forEach(function(fn){fn();});cleanups=[];}
window.initInteractions=boot;window.destroyInteractions=destroy;
if(document.readyState==="complete")setTimeout(boot,100);
else window.addEventListener("load",function(){setTimeout(boot,100);});})();

/* Community accordion exclusive toggle */
document.addEventListener("click",function(e){
  var row=e.target.closest(".community-accordion__row");if(!row)return;
  var detail=row.nextElementSibling;
  if(!detail||!detail.classList.contains("community-accordion__detail-wrap"))return;
  var wasClosed=detail.classList.contains("is-collapsed");
  var parent=row.closest(".community-accordion");
  if(parent){
    parent.querySelectorAll(".community-accordion__detail-wrap").forEach(function(d){
      d.classList.add("is-collapsed");
      var r=d.previousElementSibling;
      if(r&&r.classList.contains("community-accordion__row")){
        var ic=r.querySelector("img");if(ic)ic.src="assets/discovery/accordion-collapsed.svg";
      }
    });
  }
  if(wasClosed){
    detail.classList.remove("is-collapsed");
    var icon=row.querySelector("img");
    if(icon)icon.src="assets/discovery/accordion-expanded.svg";
  }
});

/* dc-btn toggle: unified for all card types */
document.addEventListener("click", function(e) {
  var btn = e.target.closest(".dc-btn");
  if (!btn) return;
  var card = btn.closest(".discovery-card, .seed-card, .careers-why-card");
  if (!card) return;
  e.stopPropagation();
  var stateClass = card.classList.contains("discovery-card") ? "discovery-card--expanded" :
    card.classList.contains("seed-card") ? "seed-card--expanded" : "careers-why-card--featured";
  var expanded = card.classList.toggle(stateClass);
  var label = btn.getAttribute("aria-label") || "Show details";
  btn.setAttribute("aria-expanded", String(expanded));
  btn.setAttribute("aria-label", label.replace(/^(Show|Hide)\b/, expanded ? "Hide" : "Show"));
}, true);
