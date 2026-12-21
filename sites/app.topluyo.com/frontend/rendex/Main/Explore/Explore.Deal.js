(function () {
  "use strict";

  var clamp = function (v, a, b) {
    a = a == null ? 0 : a;
    b = b == null ? 1 : b;
    return Math.min(b, Math.max(a, v));
  };
  var smooth = function (t) { return t * t * (3 - 2 * t); };

  function initDeal(section) {
    if (!section || section.getAttribute("data-deal-ready")) return;
    section.setAttribute("data-deal-ready", "1");

    var cards = Array.prototype.slice.call(section.querySelectorAll(":scope > .em-card"));
    if (!cards.length) return;

    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Işık katmanı: dekoratif, ekran okuyucudan gizli
    var light = document.createElement("div");
    light.className = "deal-light";
    light.setAttribute("aria-hidden", "true");
    section.insertBefore(light, section.firstChild);

    if (reduced) return;

    // Dolu (altın) kopya: dekoratif, ekran okuyucudan gizli, yinelenen id yok
    cards.forEach(function (card) {
      var fill = document.createElement("div");
      fill.className = "deal-fill";
      fill.setAttribute("aria-hidden", "true");
      fill.innerHTML = card.innerHTML;
      Array.prototype.forEach.call(fill.querySelectorAll("[id]"), function (el) {
        el.removeAttribute("id");
      });
      card.appendChild(fill);
    });

    var W = 0;
    var H = 0;
    var raf = 0;
    var running = false;
    var visible = true;
    var P = -1;
    var glow = { x: 0, y: 0, tx: 0, ty: 0 };
    var then = performance.now();

    function layout() {
      W = section.clientWidth;
      H = section.clientHeight;
    }

    function frame(now) {
      var dt = Math.min(0.05, (now - then) / 1000);
      then = now;

      var rect = section.getBoundingClientRect();
      var vh = window.innerHeight || 800;
      var target = clamp((vh * 0.9 - rect.top) / Math.max(1, rect.height + vh * 0.25));
      P = P < 0 ? target : P + (target - P) * (1 - Math.exp(-dt * 7));
      section.style.setProperty("--p", P.toFixed(4));

      var n = cards.length;
      var START = 0.05;
      var FLIGHT = 0.55;
      var STEP = 0.1;
      var form = 0;

      cards.forEach(function (card, i) {
        var run = (P - START - i * STEP) / FLIGHT;
        var t = clamp(run);
        var e = 1 - Math.pow(1 - t, 1.45);
        var u = 1 - e;
        var side = i % 2 === 0 ? -1 : 1;
        var fromX = side * W * 0.22;
        var viaX = side * W * 0.03;
        var x = u * u * fromX + 2 * u * e * viaX;
        var y = u * u * 220 + 2 * u * e * 60;
        var z = Math.sin(Math.PI * t) * 90;
        var v = Math.pow(1 - t, 1.5);
        var rx = 22 * v;
        var ry = -side * 55 * Math.pow(v, 1.3);
        var rz = -side * 45 * Math.pow(v, 1.2);

        card.style.transform =
          "translate3d(" + x.toFixed(1) + "px, " + y.toFixed(1) + "px, " + z.toFixed(1) + "px)" +
          " rotateX(" + rx.toFixed(2) + "deg) rotateY(" + ry.toFixed(2) + "deg) rotateZ(" + rz.toFixed(2) + "deg)";

        var fillAmt = smooth(clamp(t / 0.55)) * (1 - smooth(clamp((run - 0.95) / 0.4)));
        card.style.setProperty("--fill", fillAmt.toFixed(3));

        form += smooth(clamp((t - 0.6) / 0.4)) / n;
      });

      section.style.setProperty("--form", form.toFixed(3));

      var k = 1 - Math.exp(-dt * 6);
      glow.x += (glow.tx - glow.x) * k;
      glow.y += (glow.ty - glow.y) * k;
      section.style.setProperty("--gx", (W / 2 + glow.x).toFixed(0) + "px");
      section.style.setProperty("--gy", (H / 2 + glow.y).toFixed(0) + "px");

      var moving = Math.abs(target - P) > 0.0001 ||
        Math.abs(glow.tx - glow.x) + Math.abs(glow.ty - glow.y) > 0.5;
      if (visible && moving) {
        raf = requestAnimationFrame(frame);
      } else {
        running = false;
      }
    }

    function wake() {
      if (running || !visible) return;
      running = true;
      then = performance.now();
      raf = requestAnimationFrame(frame);
    }

    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        wake();
      }, { rootMargin: "100px" });
      io.observe(section);
    }

    // Kaydırılabilir üst kapsayıcılar dahil: scroll yakalama ile dinlenir
    document.addEventListener("scroll", wake, { capture: true, passive: true });
    window.addEventListener("resize", wake);

    if ("ResizeObserver" in window) {
      var ro = new ResizeObserver(function () { layout(); wake(); });
      ro.observe(section);
    }

    section.addEventListener("pointermove", function (event) {
      var box = section.getBoundingClientRect();
      glow.tx = event.clientX - box.left - box.width / 2;
      glow.ty = event.clientY - box.top - box.height / 2;
      wake();
    });
    section.addEventListener("pointerleave", function () {
      glow.tx = 0;
      glow.ty = 0;
      wake();
    });

    layout();
    wake();
  }

  function boot(root) {
    root = root || document;
    var list = root.querySelectorAll ? root.querySelectorAll("[data-deal]") : [];
    Array.prototype.forEach.call(list, initDeal);
    if (root.matches && root.matches("[data-deal]")) initDeal(root);
  }

  if (typeof documenter !== "undefined" && documenter.when) {
    documenter.when("[data-deal]", function () { initDeal(this); });
    documenter.on("ready", function () { boot(document); });
  } else if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () { boot(document); });
  } else {
    boot(document);
  }
})();
