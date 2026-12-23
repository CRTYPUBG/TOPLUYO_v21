(function () {
  "use strict";

  App.MemberCard = App.MemberCard || {};

  var SELECTOR = ".right-menu [menu-item][user][one]";
  var HOVER_QUERY = "(hover: hover) and (pointer: fine)";
  var OPEN_DELAY = 300;
  var SWITCH_DELAY = 120;
  var CLOSE_DELAY = 250;

  var currentRow = null;
  var pinned = false;
  var openTimer = null;
  var closeTimer = null;

  function hoverCapable() {
    return !!(window.matchMedia && window.matchMedia(HOVER_QUERY).matches);
  }

  function cardBox() {
    return typeof ContextMenu !== "undefined" && ContextMenu ? ContextMenu.MemberCard : null;
  }

  function cardShell() {
    var box = cardBox();
    if (!box) return null;
    return box.querySelector("#context-menu-member-card") || box;
  }

  function clearTimers() {
    if (openTimer) { clearTimeout(openTimer); openTimer = null; }
    if (closeTimer) { clearTimeout(closeTimer); closeTimer = null; }
  }

  function setExpanded(row, value) {
    var openRows = document.querySelectorAll(SELECTOR + '[aria-expanded="true"]');
    Array.prototype.forEach.call(openRows, function (r) {
      if (r !== row) r.setAttribute("aria-expanded", "false");
    });
    if (row) row.setAttribute("aria-expanded", value ? "true" : "false");
  }

  function hideAll() {
    clearTimers();
    if (typeof Components !== "undefined" && Components.Book && Components.Book.book) {
      Components.Book.hide();
    }
    var box = cardBox();
    if (box) box.style.display = "none";
    if (currentRow) setExpanded(currentRow, false);
    currentRow = null;
    pinned = false;
  }

  function showCard(row, options) {
    options = options || {};
    var box = cardBox();
    var shell = cardShell();
    if (!box || !shell || !row) return;

    bindCard();

    var user = {};
    try {
      user = Object.assign({}, $Base.get(row.getAttribute("one")) || {});
    } catch (e) {
      user = {};
    }
    var online = row.getAttribute("online");
    user.online = !!online && online !== "null" && online !== "0";

    if (currentRow && currentRow !== row) setExpanded(currentRow, false);

    shell.innerHTML = $Rendex["Member.Card"](user);
    box.__user = user;
    box.__row = row;
    box.style.margin = "0 8px";
    box.style.display = null;

    currentRow = row;
    pinned = !!options.pinned;

    Components.Book.lastHide = null;
    setExpanded(row, true);
    Components.Book.show(row, box, "left");

    if (options.focus) {
      setTimeout(function () {
        var first = shell.querySelector("button, [tabindex]");
        if (first) first.focus();
      }, 30);
    }
  }

  function openTimerFor(row, delay) {
    clearTimers();
    openTimer = setTimeout(function () {
      openTimer = null;
      showCard(row, { pinned: false });
    }, delay);
  }

  function closeTimerFor() {
    clearTimers();
    closeTimer = setTimeout(function () {
      closeTimer = null;
      if (!pinned) hideAll();
    }, CLOSE_DELAY);
  }

  function bindRow(row) {
    if (!row || row.__memberCardBound) return;
    row.__memberCardBound = true;
    row.setAttribute("tabindex", "0");
    row.setAttribute("role", "button");
    row.setAttribute("aria-haspopup", "dialog");
    if (!row.hasAttribute("aria-expanded")) row.setAttribute("aria-expanded", "false");

    if (hoverCapable()) {
      row.addEventListener("mouseenter", function () {
        if (pinned) return;
        openTimerFor(row, currentRow ? SWITCH_DELAY : OPEN_DELAY);
      });
      row.addEventListener("mouseleave", function () {
        if (pinned) return;
        if (openTimer) { clearTimeout(openTimer); openTimer = null; }
        if (currentRow === row) closeTimerFor();
      });
    }

    row.addEventListener("click", function (event) {
      if (event.target.closest && event.target.closest("[menu-settings]")) return;
      if (currentRow === row) {
        pinned = true;
        return;
      }
      showCard(row, { pinned: true });
    });

    row.addEventListener("contextmenu", function (event) {
      event.preventDefault();
      showCard(row, { pinned: true });
    });

    row.addEventListener("keydown", function (event) {
      if (event.key === "Enter" || event.key === " " || event.key === "Spacebar") {
        event.preventDefault();
        showCard(row, { pinned: true, focus: true });
      }
    });
  }

  function bindCard() {
    var box = cardBox();
    if (!box || box.__memberCardBound) return;
    box.__memberCardBound = true;

    box.addEventListener("mouseenter", clearTimers);
    box.addEventListener("mouseleave", function () {
      if (!pinned) closeTimerFor();
    });
    box.addEventListener("click", function (event) {
      var actionEl = event.target.closest ? event.target.closest("[member-card-action]") : null;
      if (actionEl) {
        var action = actionEl.getAttribute("member-card-action");
        var user = box.__user || {};
        if (action === "message") {
          hideAll();
          if (typeof $Rendex !== "undefined" && $Rendex["Footer.Message.Panel.Preview"]) {
            $Rendex["Footer.Message.Panel.Preview"].Show(user.id);
          }
        } else if (action === "profile") {
          if (typeof Components !== "undefined" && Components.Modal) {
            Components.Modal({ title: Lang("profile"), text: $Rendex["Member.Profile"](user), button: false });
          }
        } else if (action === "menu") {
          App.Menu.ShowUser(actionEl, user);
        }
        return;
      }
      pinned = true;
    });
  }

  document.addEventListener("keydown", function (event) {
    if (event.key !== "Escape") return;
    if (!currentRow && !(Components.Book && Components.Book.book)) return;
    event.preventDefault();
    event.stopPropagation();
    var row = currentRow;
    hideAll();
    if (row && row.focus) row.focus();
  }, true);

  document.addEventListener("pointerdown", function (event) {
    if (!currentRow) return;
    var box = cardBox();
    var target = event.target;
    if (box && box.contains(target)) return;
    if (currentRow.contains(target)) return;
    if (target.closest && target.closest(".context-menu")) return;
    hideAll();
  }, true);

  function boot(root) {
    root = root || document;
    var rows = root.querySelectorAll ? root.querySelectorAll(SELECTOR) : [];
    Array.prototype.forEach.call(rows, bindRow);
    bindCard();
  }

  if (typeof documenter !== "undefined" && documenter.when) {
    documenter.when(SELECTOR, function () { bindRow(this); });
    documenter.on("ready", function () { boot(document); });
  } else if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () { boot(document); });
  } else {
    boot(document);
  }
})();
