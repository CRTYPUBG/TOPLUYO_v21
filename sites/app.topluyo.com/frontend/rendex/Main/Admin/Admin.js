(function () {
  "use strict";

  App.Admin = App.Admin || {};
  App.Admin.tab = "summary";
  App.Admin.page = 1;
  App.Admin.search = "";
  App.Admin.last = {};

  function body() {
    return document.querySelector("[admin-body]");
  }

  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  App.Admin.Open = function () {
    Components.Modal({ title: "Yönetim", text: $Rendex["Admin.Panel"](), button: false });
    App.Admin.Tab("summary");
  };

  App.Admin.Tab = function (tab) {
    App.Admin.tab = tab;
    App.Admin.page = 1;
    document.querySelectorAll("[admin-tabs] [role=tab]").forEach(function (element) {
      element.setAttribute("aria-selected", String((element.getAttribute("onclick") || "").includes("'" + tab + "'")));
    });
    App.Admin.Load();
  };

  App.Admin.Load = function (page) {
    const container = body();
    if (!container) return;
    if (page) App.Admin.page = page;
    container.innerHTML = '<div class="loading-box" role="status">Yükleniyor…</div>';

    let request;
    if (App.Admin.tab === "summary") {
      request = Route.api({ api: "/!api/admin/summary", data: {} });
    } else if (App.Admin.tab === "users") {
      request = Route.api({ api: "/!api/admin/users/list", data: { q: App.Admin.search, page: App.Admin.page, limit: 20 } });
    } else {
      request = Route.api({ api: "/!api/admin/roles/audit", data: { page: App.Admin.page, limit: 20 } });
    }

    request.then(function (response) {
      const target = body();
      if (!target) return;
      if (!response || response.status !== "success") {
        target.innerHTML = '<div role="alert" admin-error>Yüklenemedi: ' + esc((response && response.message) || "hata") + "</div>";
        return;
      }
      App.Admin.last = response.data || {};
      App.Admin.Render(response.data || {});
    }).catch(function () {
      const target = body();
      if (target) target.innerHTML = '<div role="alert" admin-error>Yüklenemedi.</div>';
    });
  };

  App.Admin.Render = function (data) {
    const container = body();
    if (!container) return;

    if (App.Admin.tab === "summary") {
      container.innerHTML = $Rendex["Admin.Summary"](data);
    } else if (App.Admin.tab === "users") {
      const items = data.items || [];
      container.innerHTML =
        '<div flex-x center gap wrap admin-search">' +
        '<label flex-y gap style="flex:1;min-width:12em">' +
        '<span style="font-size:.8em">Kullanıcı ara</span>' +
        '<input admin-search-input type="search" placeholder="ad, @nick veya id" aria-label="Kullanıcı ara" value="' + esc(App.Admin.search) + '">' +
        "</label>" +
        '<button type="button" class="em-btn em-btn--primary em-btn--sm" onclick="App.Admin.DoSearch()">Ara</button>' +
        "</div>" +
        (items.length ? items.map(function (item) { return $Rendex["Admin.User"](item); }).join("") : '<div admin-empty role="status">Kullanıcı bulunamadı.</div>');
      const input = container.querySelector("[admin-search-input]");
      if (input) input.addEventListener("keydown", function (event) { if (event.key === "Enter") App.Admin.DoSearch(); });
    } else {
      const items = data.items || [];
      container.innerHTML = items.length
        ? items.map(function (item) { return $Rendex["Admin.Audit"](item); }).join("")
        : '<div admin-empty role="status">Denetim kaydı yok.</div>';
    }

    App.Admin.UpdatePager(data);
  };

  App.Admin.UpdatePager = function (data) {
    const pageElement = document.querySelector("[admin-page]");
    const pager = document.querySelector("[admin-pager]");
    if (pager) pager.style.display = App.Admin.tab === "summary" ? "none" : null;
    if (!pageElement) return;
    const limit = data.limit || 20;
    const pages = Math.max(1, Math.ceil((data.total || 0) / limit));
    pageElement.textContent = "Sayfa " + (data.page || 1) + " / " + pages + " · " + (data.total || 0) + " kayıt";
    const prev = document.querySelector("[admin-prev]");
    if (prev) prev.disabled = (data.page || 1) <= 1;
    const next = document.querySelector("[admin-next]");
    if (next) next.disabled = !data.has_more;
  };

  App.Admin.DoSearch = function () {
    const input = document.querySelector("[admin-search-input]");
    App.Admin.search = input ? input.value.trim() : "";
    App.Admin.Load(1);
  };

  App.Admin.Prev = function () { if (App.Admin.page > 1) App.Admin.Load(App.Admin.page - 1); };
  App.Admin.Next = function () { if (App.Admin.last && App.Admin.last.has_more) App.Admin.Load(App.Admin.page + 1); };

  App.Admin.Turbo = function (userId) {
    const text =
      '<div flex-y gap>' +
      '<div>#' + esc(userId) + ' kullanıcısına <b>Turbo</b> yüklenecek.</div>' +
      '<label flex-y gap><span style="font-size:.8em">Miktar (TURBO)</span>' +
      '<input admin-turbo-quantity type="number" min="0.01" max="9999.99" step="0.01" inputmode="decimal" placeholder="örn. 100" aria-label="Turbo miktarı"></label>' +
      '<label flex-y gap><span style="font-size:.8em">Gerekçe (opsiyonel)</span><textarea admin-reason maxlength="255" style="min-height:4em"></textarea></label>' +
      "</div>";

    Components.Question({ title: "Turbo yükleme", text: text, button: "Yükle" }, function () {
      const quantityBox = document.querySelector("[admin-turbo-quantity]");
      const reasonBox = document.querySelector("[admin-reason]");
      const quantity = quantityBox ? parseFloat(String(quantityBox.value).replace(",", ".")) : NaN;
      if (!isFinite(quantity) || quantity < 0.01) {
        documenter.alert.error("Geçerli bir turbo miktarı girin.");
        return;
      }
      const reason = reasonBox ? reasonBox.value : "";
      Button.loader(this, Route.api({
        api: "/!api/admin/turbo/load",
        data: { user_id: userId, quantity: quantity, reason: reason }
      }).then(function (response) {
        documenter.alert.status(response);
        if (response && response.status === "success") {
          Components.Question.hide();
          App.Admin.Load();
        }
      }));
    });
  };

  App.Admin.Role = function (userId, role, assign) {
    const roleNames = { moderator: "Moderatör", admin: "Admin" };
    const text =
      '<div flex-y gap>' +
      '<div>#' + esc(userId) + ' kullanıcısı için <b>' + esc(roleNames[role] || role) + "</b> rolü " + (assign ? "verilecek" : "kaldırılacak") + ".</div>" +
      '<label flex-y gap><span style="font-size:.8em">Gerekçe (opsiyonel)</span><textarea admin-reason maxlength="255" style="min-height:4em"></textarea></label>' +
      "</div>";

    Components.Question({ title: "Rol değişikliği", text: text, button: "Onayla" }, function () {
      const reasonBox = document.querySelector("[admin-reason]");
      const reason = reasonBox ? reasonBox.value : "";
      Button.loader(this, Route.api({
        api: assign ? "/!api/admin/roles/assign" : "/!api/admin/roles/revoke",
        data: { user_id: userId, role: role, reason: reason }
      }).then(function (response) {
        documenter.alert.status(response);
        if (response && response.status === "success") {
          Components.Question.hide();
          App.Admin.Load();
        }
      }));
    });
  };
})();
