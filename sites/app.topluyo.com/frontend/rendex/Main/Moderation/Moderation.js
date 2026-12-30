(function () {
  "use strict";

  App.Moderation = App.Moderation || {};
  App.Moderation.page = 1;

  function body() {
    return document.querySelector("[moderation-body]");
  }

  App.Moderation.Open = function () {
    Components.Modal({
      title: "Moderasyon",
      text: $Rendex["Moderation.Queue"](),
      button: false,
    });
    App.Moderation.Load(1);
  };

  App.Moderation.Load = function (page) {
    const target = body();
    if (!target) return;
    App.Moderation.page = Math.max(1, parseInt(page, 10) || 1);

    const statusEl = document.querySelector("[moderation-status]");
    const typeEl = document.querySelector("[moderation-type]");
    const status = statusEl ? statusEl.value : "open";
    const type = typeEl ? typeEl.value : "";

    target.innerHTML = '<div class="loading-box" role="status">Yükleniyor…</div>';

    Route.api({
      api: "/!api/moderation/abuse/list",
      data: { status: status, type: type, page: App.Moderation.page, limit: 20 },
    }).then((response) => {
      const container = body();
      if (!container) return;
      if (!response || response.status !== "success") {
        const message = (response && response.message) || "hata";
        container.innerHTML = '<div role="alert" class="moderation-error">Liste yüklenemedi: ' + message + "</div>";
        return;
      }
      const data = response.data || {};
      App.Moderation.last = data;
      const items = data.items || [];
      container.innerHTML = items.length
        ? items.map((item) => $Rendex["Moderation.Item"](item)).join("")
        : '<div class="moderation-empty" role="status">Bekleyen şikâyet yok.</div>';

      const count = document.querySelector("[moderation-count]");
      if (count) count.textContent = (data.total || 0) + " kayıt";
      const pageEl = document.querySelector("[moderation-page]");
      const pages = Math.max(1, Math.ceil((data.total || 0) / (data.limit || 20)));
      if (pageEl) pageEl.textContent = "Sayfa " + (data.page || 1) + " / " + pages;
      const prev = document.querySelector("[moderation-prev]");
      if (prev) prev.disabled = (data.page || 1) <= 1;
      const next = document.querySelector("[moderation-next]");
      if (next) next.disabled = !data.has_more;
    }).catch(() => {
      const container = body();
      if (container) container.innerHTML = '<div role="alert" class="moderation-error">Liste yüklenemedi.</div>';
    });
  };

  App.Moderation.Prev = function () {
    if (App.Moderation.page > 1) App.Moderation.Load(App.Moderation.page - 1);
  };

  App.Moderation.Next = function () {
    const last = App.Moderation.last || {};
    if (last.has_more) App.Moderation.Load(App.Moderation.page + 1);
  };

  App.Moderation.Set = function (id, status) {
    Route.api({ api: "/!api/moderation/abuse/set", data: { id: id, status: status } }).then((response) => {
      if (response && response.status === "success") {
        App.Moderation.Load(App.Moderation.page);
      } else {
        documenter.alert.status(response);
      }
    });
  };
})();
