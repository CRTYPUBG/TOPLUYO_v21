(function () {
  "use strict";

  App.Lightbox = App.Lightbox || {};

  var lastFocus = null;

  function overlayEl() {
    return document.querySelector("[app-lightbox]");
  }

  function onKey(event) {
    var box = overlayEl();
    if (!box) return;
    if (event.key === "Escape") {
      event.preventDefault();
      // Alttaki Book/menü Esc kapatmasını tetiklemesin (odak avatara dönsün)
      event.stopPropagation();
      App.Lightbox.close();
      return;
    }
    if (event.key === "Tab") {
      // Odak tuzağı: tek odaklanabilir öğe kapat düğmesi
      event.preventDefault();
      var close = box.querySelector("[lightbox-close]");
      if (close) close.focus();
    }
  }

  App.Lightbox.close = function () {
    var box = overlayEl();
    if (!box) return;
    box.classList.remove("open");
    document.removeEventListener("keydown", onKey, true);
    var remove = function () { if (box.parentNode) box.remove(); };
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) remove(); else setTimeout(remove, 200);
    if (lastFocus && typeof lastFocus.focus === "function") {
      lastFocus.focus();
    }
    lastFocus = null;
  };

  function resolveSource(source) {
    if (!source) return { url: "", alt: "" };
    if (typeof source === "string") return { url: source, alt: "" };
    var img = source.tagName === "IMG" ? source : source.querySelector("img");
    if (!img) return { url: "", alt: "" };
    return { url: img.getAttribute("src") || "", alt: img.getAttribute("alt") || "" };
  }

  App.Lightbox.open = function (source, options) {
    options = options || {};
    var from = resolveSource(source);
    var url = options.url || from.url;
    var alt = options.alt || from.alt;
    if (!url) return;

    if (overlayEl()) {
      overlayEl().remove();
    }
    if (source && source.nodeType === 1) {
      lastFocus = source;
    }

    var resolved = url;
    if (typeof Components !== "undefined" && Components.CdnUrl) {
      resolved = Components.CdnUrl(url, { w: 512, h: 512, q: 85 });
    }

    var overlay = document.createElement("div");
    overlay.className = "app-lightbox";
    overlay.setAttribute("app-lightbox", "");
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", (alt ? alt + " " : "") + "profil fotoğrafı");
    // Components.Book dışarı tıklamada açık kitabı kapatmasın
    overlay.isBook = true;

    var close = document.createElement("button");
    close.type = "button";
    close.className = "em-popup-kapat app-lightbox__close";
    close.setAttribute("lightbox-close", "");
    close.setAttribute("aria-label", "Kapat");
    close.innerHTML = '<svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-x"/></svg>';

    var img = document.createElement("img");
    img.className = "app-lightbox__img";
    img.alt = alt;
    img.src = resolved;
    img.addEventListener("error", function () { img.src = "/_logo.svg"; });

    overlay.appendChild(close);
    overlay.appendChild(img);

    overlay.addEventListener("click", function (event) {
      if (event.target === overlay) App.Lightbox.close();
    });
    close.addEventListener("click", function () { App.Lightbox.close(); });

    document.body.appendChild(overlay);
    requestAnimationFrame(function () { overlay.classList.add("open"); });
    document.addEventListener("keydown", onKey, true);
    setTimeout(function () { close.focus(); }, 30);
  };

  // Avatarı erişilebilir bir büyütme tetikleyicisi yapar
  App.Lightbox.bindAvatar = function (el) {
    if (!el || el.getAttribute("data-lightbox-bound")) return;
    el.setAttribute("data-lightbox-bound", "1");
    el.setAttribute("tabindex", "0");
    el.setAttribute("role", "button");
    if (!el.getAttribute("aria-label")) el.setAttribute("aria-label", "Profil fotoğrafını büyüt");
    el.style.cursor = "zoom-in";
    var open = function (event) {
      if (event) {
        event.preventDefault();
        event.stopPropagation();
      }
      App.Lightbox.open(el);
    };
    el.addEventListener("click", open);
    el.addEventListener("keydown", function (event) {
      if (event.key === "Enter" || event.key === " " || event.key === "Spacebar") open(event);
    });
  };

  function boot(root) {
    root = root || document;
    var list = root.querySelectorAll ? root.querySelectorAll("[user-profile-avatar], [member-card-avatar], [user-page-avatar]") : [];
    Array.prototype.forEach.call(list, App.Lightbox.bindAvatar);
  }

  if (typeof documenter !== "undefined" && documenter.on) {
    documenter.when("[user-profile-avatar], [member-card-avatar], [user-page-avatar]", function () {
      App.Lightbox.bindAvatar(this);
    });
    documenter.on("ready", function () { boot(document); });
  } else if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () { boot(document); });
  } else {
    boot(document);
  }
})();
