(function () {
  "use strict";

  var INTERVAL_MS = 2000;

  function initHero(root) {
    var rotator = root.querySelector("[data-em-words]");
    if (!rotator) return;

    var words = (rotator.getAttribute("data-em-words") || "")
      .split(",").map(function (w) { return w.trim(); }).filter(Boolean);
    if (words.length < 2) return;

    var first = rotator.querySelector(".em-hero__word");
    var nodes = words.map(function (text, i) {
      if (i === 0 && first) { first.textContent = text; return first; }
      var el = document.createElement("span");
      el.className = "em-hero__word";
      el.textContent = text;
      rotator.appendChild(el);
      return el;
    });

    var reduce = window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;

    var current = 0;
    var timer = null;

    function show(next) {
      nodes.forEach(function (el, i) {
        el.classList.toggle("is-active", i === next);
        el.classList.toggle("is-before", i !== next && next > i);
      });
      current = next;
    }
    function tick() { show((current + 1) % nodes.length); }
    function start() { if (!timer) timer = setInterval(tick, INTERVAL_MS); }
    function stop() { clearInterval(timer); timer = null; }

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stop(); else start();
    });
    start();
  }

  function boot(root) {
    root = root || document;
    Array.prototype.forEach.call(root.querySelectorAll ? root.querySelectorAll("[data-em-hero]") : [], initHero);
    if (root.matches && root.matches("[data-em-hero]")) initHero(root);
  }
  // Hero icerigi dinamik olarak eklendigi icin documenter.when kullanilir
  if (typeof documenter != "undefined" && documenter.when) {
    documenter.when("[data-em-hero]", function () {
      if (this.getAttribute("data-em-hero-ready")) return;
      this.setAttribute("data-em-hero-ready", "1");
      initHero(this);
    });
  } else if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () { boot(document) });
  } else {
    boot(document);
  }
})();
