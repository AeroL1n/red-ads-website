(function () {
  "use strict";

  var threshold = 0.1;
  var motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var trendCounters = new Map();
  var observer = "IntersectionObserver" in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting && entry.intersectionRatio >= threshold) reveal(entry.target);
    });
  }, { threshold: threshold, rootMargin: "0px 0px -40px 0px" }) : null;

  function prepareTrendCounters(card) {
    if (!card.classList.contains("trend-card") || trendCounters.has(card)) return;
    var values = [];
    card.querySelectorAll(".trend-card__stat-value").forEach(function (element) {
      var text = element.textContent.trim();
      if (!/^\d+(?:\.\d+)?$/.test(text)) return;
      var digits = document.createElement("span");
      var accessible = document.createElement("span");
      var decimals = (text.split(".")[1] || "").length;
      digits.className = "trend-card__stat-animated";
      digits.setAttribute("aria-hidden", "true");
      digits.textContent = (0).toFixed(decimals);
      accessible.className = "trend-card__stat-accessible";
      accessible.textContent = text;
      element.textContent = "";
      element.setAttribute("data-count-width", text);
      element.appendChild(digits);
      element.appendChild(accessible);
      values.push({ element: element, digits: digits, text: text, target: Number(text), decimals: decimals });
    });
    if (values.length) trendCounters.set(card, { values: values, frame: 0, started: false, done: false });
  }

  function finishTrendCounters(state) {
    if (state.frame) cancelAnimationFrame(state.frame);
    state.frame = 0;
    state.done = true;
    state.values.forEach(function (value) { value.digits.textContent = value.text; });
  }

  function cssTime(value) {
    var first = value.split(",")[0].trim();
    return (parseFloat(first) || 0) * (first.endsWith("ms") ? 1 : 1000);
  }

  function startTrendCounters(card) {
    var state = trendCounters.get(card);
    if (!state || state.started || state.done) return;
    state.started = true;
    var style = getComputedStyle(card);
    var duration = cssTime(style.transitionDuration);
    var delay = cssTime(style.transitionDelay);
    if (motion.matches || !duration) {
      finishTrendCounters(state);
      return;
    }
    var start = performance.now() + delay;
    function tick(now) {
      if (motion.matches || !card.isConnected) {
        finishTrendCounters(state);
        return;
      }
      var progress = Math.max(0, Math.min(1, (now - start) / duration));
      var eased = 1 - Math.pow(1 - progress, 3);
      state.values.forEach(function (value) {
        var factor = Math.pow(10, value.decimals);
        var current = Math.floor(value.target * eased * factor) / factor;
        var text = current.toFixed(value.decimals);
        if (value.digits.textContent !== text) value.digits.textContent = text;
      });
      if (progress < 1) state.frame = requestAnimationFrame(tick);
      else finishTrendCounters(state);
    }
    state.frame = requestAnimationFrame(tick);
  }

  function reveal(element) {
    element.classList.add("is-revealed");
    startTrendCounters(element);
    if (observer) observer.unobserve(element);
  }

  function init(page) {
    if (!page) return;
    page.querySelectorAll(".reveal-up").forEach(function (element) {
      if (element.hasAttribute("data-reveal-ready") || element.classList.contains("is-revealed")) return;
      if (!observer || motion.matches) {
        element.classList.add("is-revealed");
        return;
      }
      prepareTrendCounters(element);
      element.setAttribute("data-reveal-ready", "");
      observer.observe(element);
    });
  }

  function destroy(page) {
    if (!page) return;
    page.querySelectorAll(".trend-card").forEach(function (card) {
      var state = trendCounters.get(card);
      if (!state) return;
      finishTrendCounters(state);
      state.values.forEach(function (value) {
        value.element.textContent = value.text;
        value.element.removeAttribute("data-count-width");
      });
      trendCounters.delete(card);
    });
    if (!observer) return;
    page.querySelectorAll(".reveal-up[data-reveal-ready]").forEach(function (element) {
      observer.unobserve(element);
    });
  }

  document.addEventListener("focusin", function (event) {
    var element = event.target;
    while (element && element.nodeType === 1) {
      if (element.matches(".reveal-up[data-reveal-ready]:not(.is-revealed)")) reveal(element);
      element = element.parentElement;
    }
  });

  function onMotionChange() {
    if (!motion.matches) return;
    trendCounters.forEach(finishTrendCounters);
    document.querySelectorAll(".reveal-up[data-reveal-ready]:not(.is-revealed)").forEach(reveal);
    document.querySelectorAll(".section-split__stack[data-reveal-ready]").forEach(function (stack) {
      stack.removeAttribute("data-reveal-ready");
    });
  }

  if (motion.addEventListener) motion.addEventListener("change", onMotionChange);
  else if (motion.addListener) motion.addListener(onMotionChange);

  window.ModuleReveal = { init: init, destroy: destroy };
  init(document.querySelector(".page:not(.page--incoming)"));
})();