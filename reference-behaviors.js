/* Functions copied verbatim from js/site.js; no soft-page routing. */
(function(){
var DESIGN_WIDTH = 1920;
  function fitToViewport() {
    var scale = window.innerWidth / DESIGN_WIDTH;
    document.documentElement.style.setProperty("--page-scale", String(scale));
    document.documentElement.style.setProperty("--viewport-design-height", String(window.innerHeight / scale) + "px");
    var page = document.querySelector(".page:not(.page--incoming)");
    if (page) page.style.marginBottom = "";
  }


  function updateStickyNav() {
    var stuck = window.scrollY > 0;
    document.querySelectorAll(".page--sub .nav").forEach(function(nav){
      nav.classList.toggle("nav--sticky", stuck);
    });
  }


  function ensureNavIndicator(list) {
    var ind = list.querySelector(".nav__indicator");
    if (!ind) {
      ind = document.createElement("span");
      ind.className = "nav__indicator";
      ind.setAttribute("aria-hidden", "true");
      list.appendChild(ind);
    }
    return ind;
  }


  function moveNavIndicator(nav, instant) {
    if (!nav) return;
    var list = nav.querySelector(".nav__links");
    if (!list) return;
    var ind = ensureNavIndicator(list);
    var active = list.querySelector("li.is-active");
    if (!active) {
      ind.style.opacity = "0";
      return;
    }

    // Use layout offsets (not getBoundingClientRect) so position is correct
    // even while the incoming page is opacity:0 / translating in.
    var left = active.offsetLeft;
    var width = active.offsetWidth;

    if (instant) {
      ind.classList.add("is-instant");
    } else {
      ind.classList.remove("is-instant");
    }

    ind.style.opacity = "1";
    ind.style.width = width + "px";
    ind.style.transform = "translate3d(" + left + "px,0,0)";

    if (instant) {
      void ind.offsetWidth;
      requestAnimationFrame(function () {
        ind.classList.remove("is-instant");
      });
    }
  }
window.Reference1Nav={fit:fitToViewport,update:updateStickyNav,indicator:moveNavIndicator};
})();
