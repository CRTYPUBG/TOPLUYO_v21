(function () {
  "use strict";

  App.CommunityAdmin = App.CommunityAdmin || {};
  App.CommunityAdmin.membersPage = 1;
  App.CommunityAdmin.membersSearch = "";
  App.CommunityAdmin.membersHasMore = false;
  App.CommunityAdmin.myRole = "";

  const roleNames = { owner: "Sahip", admin: "Yönetici", moderator: "Moderatör", member: "Üye" };
  const rank = { owner: 4, admin: 3, moderator: 2, member: 1 };

  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function groupId() {
    return Route.group_id;
  }

  function box(selector) {
    return document.querySelector(selector);
  }

  function fail(container, response) {
    container.innerHTML = '<div role="alert" community-error>Yüklenemedi: ' +
      esc((response && response.message) || "hata") + "</div>";
  }

  App.CommunityAdmin.LoadSection = function (section) {
    if (section === "members") App.CommunityAdmin.LoadMembers(App.CommunityAdmin.membersPage || 1);
    else if (section === "roles") App.CommunityAdmin.LoadRoles();
    else if (section === "channels") App.CommunityAdmin.LoadChannels();
    else if (section === "moderation") App.CommunityAdmin.LoadModeration();
    else if (section === "audit") App.CommunityAdmin.LoadAudit();
  };

  // ── Üyeler ──────────────────────────────────────────────────────

  App.CommunityAdmin.LoadMembers = function (page) {
    const container = box("[community-members-body]");
    if (!container) return;
    App.CommunityAdmin.membersPage = page || 1;
    container.innerHTML = '<div class="loading-box" role="status">Yükleniyor…</div>';

    Route.api({
      api: "/!api/community/members/list",
      data: { group_id: groupId(), q: App.CommunityAdmin.membersSearch, page: App.CommunityAdmin.membersPage, limit: 20 }
    }).then(function (response) {
      const target = box("[community-members-body]");
      if (!target) return;
      if (!response || response.status !== "success") { fail(target, response); return; }

      const data = response.data || {};
      App.CommunityAdmin.myRole = data.my_role || "";
      App.CommunityAdmin.membersHasMore = !!data.has_more;
      const items = data.items || [];
      target.innerHTML = items.length
        ? items.map(function (item) { return $Rendex["CommunityAdmin.MemberRow"](item); }).join("")
        : '<div community-empty role="status">Üye bulunamadı.</div>';

      App.CommunityAdmin.AdjustMemberRows(target);
      App.CommunityAdmin.UpdateMembersPager(data);
    }).catch(function () {
      const target = box("[community-members-body]");
      if (target) target.innerHTML = '<div role="alert" community-error>Yüklenemedi.</div>';
    });
  };

  App.CommunityAdmin.UpdateMembersPager = function (data) {
    const pageElement = box("[community-members-page]");
    if (pageElement) {
      const limit = data.limit || 20;
      const pages = Math.max(1, Math.ceil((data.total || 0) / limit));
      pageElement.textContent = "Sayfa " + (data.page || 1) + " / " + pages + " · " + (data.total || 0) + " üye";
    }
    const prev = box("[community-members-prev]");
    if (prev) prev.disabled = (data.page || 1) <= 1;
    const next = box("[community-members-next]");
    if (next) next.disabled = !data.has_more;
  };

  App.CommunityAdmin.DoSearch = function () {
    const input = box("[community-search-input]");
    App.CommunityAdmin.membersSearch = input ? input.value.trim() : "";
    App.CommunityAdmin.LoadMembers(1);
  };

  App.CommunityAdmin.MembersPage = function (delta) {
    const next = App.CommunityAdmin.membersPage + delta;
    if (next < 1) return;
    if (delta > 0 && !App.CommunityAdmin.membersHasMore) return;
    App.CommunityAdmin.LoadMembers(next);
  };

  // Satir dugmeleri sunucudaki hiyerarsiyi birebir yansitir; son karar
  // her zaman API'dedir (buton gizleme yetki yerine gecmez).
  App.CommunityAdmin.AdjustMemberRows = function (container) {
    const myRole = App.CommunityAdmin.myRole || "";
    const myRank = rank[myRole] || 0;

    container.querySelectorAll("[community-member]").forEach(function (row) {
      const targetRole = row.getAttribute("data-role") || "member";
      const targetRank = rank[targetRole] || 0;
      const blocked = row.getAttribute("data-block") === "1";

      const badge = row.querySelector("[community-role-badge]");
      if (badge) badge.textContent = roleNames[targetRole] || targetRole;
      const note = row.querySelector("[community-restricted-note]");
      if (note) note.style.display = blocked ? "" : "none";

      const show = function (act, visible) {
        const button = row.querySelector('[community-act="' + act + '"]');
        if (button) button.style.display = visible ? "" : "none";
      };

      show("assign-admin", myRole === "owner" && targetRole !== "owner" && targetRole !== "admin");
      show("assign-moderator", (myRole === "owner" || myRole === "admin") && targetRole !== "owner" && targetRole !== "moderator" && targetRole !== "admin");
      show("revoke", (myRole === "owner" && (targetRole === "admin" || targetRole === "moderator")) ||
        (myRole === "admin" && targetRole === "moderator"));
      show("transfer", myRole === "owner" && targetRole !== "owner");

      const restrictButton = row.querySelector('[community-act="restrict"]');
      if (restrictButton) {
        const visible = myRank >= 2 && targetRank < myRank && targetRole !== "owner";
        restrictButton.style.display = visible ? "" : "none";
        restrictButton.textContent = blocked ? "Kısıtlamayı kaldır" : "Kısıtla";
        restrictButton.setAttribute("data-restrict", blocked ? "0" : "1");
      }
    });
  };

  function confirmWithReason(title, text, actionLabel, callback) {
    const body =
      '<div flex-y gap>' +
      '<div>' + text + "</div>" +
      '<label flex-y gap><span style="font-size:.8em">Gerekçe (opsiyonel)</span><textarea community-reason maxlength="255" style="min-height:4em"></textarea></label>' +
      "</div>";
    Components.Question({ title: title, text: body, button: actionLabel }, function () {
      const reasonBox = document.querySelector("[community-reason]");
      callback.call(this, reasonBox ? reasonBox.value : "");
    });
  }

  App.CommunityAdmin.Role = function (userId, role, assign) {
    const label = role === "member" ? "rol kaldırma" : ((roleNames[role] || role) + " rolü " + (assign ? "atama" : "kaldırma"));
    confirmWithReason("Topluluk rolü", "#" + esc(userId) + " kullanıcısı için <b>" + esc(label) + "</b> uygulanacak.", "Onayla", function (reason) {
      Button.loader(this, Route.api({
        api: assign ? "/!api/community/roles/assign" : "/!api/community/roles/revoke",
        data: { group_id: groupId(), user_id: userId, role: role === "member" ? "moderator" : role, reason: reason }
      }).then(function (response) {
        documenter.alert.status(response);
        if (response && response.status === "success") {
          Components.Question.hide();
          App.CommunityAdmin.LoadMembers(App.CommunityAdmin.membersPage);
          App.CommunityAdmin.LoadRoles();
        }
      }));
    });
  };

  App.CommunityAdmin.Transfer = function (userId) {
    const text = "#" + esc(userId) + " kullanıcısı topluluk sahibi olacak. <b>Bu işlemle birlikte sen normal üye olacaksın.</b> Emin misin?";
    confirmWithReason("Sahiplik devri", text, "Devret", function (reason) {
      Button.loader(this, Route.api({
        api: "/!api/community/ownership/transfer",
        data: { group_id: groupId(), user_id: userId, reason: reason }
      }).then(function (response) {
        documenter.alert.status(response);
        if (response && response.status === "success") {
          Components.Question.hide();
          App.CommunityAdmin.LoadMembers(App.CommunityAdmin.membersPage);
          App.CommunityAdmin.LoadRoles();
        }
      }));
    });
  };

  App.CommunityAdmin.RestrictToggle = function (button) {
    const row = button.closest("[community-member]");
    if (!row) return;
    const userId = parseInt(row.getAttribute("data-user-id"), 10);
    const restrict = button.getAttribute("data-restrict") === "1";
    const text = restrict
      ? "#" + esc(userId) + " kullanıcısının topluluk erişimi geçici olarak kısıtlanacak."
      : "#" + esc(userId) + " kullanıcısının kısıtlaması kaldırılacak.";
    confirmWithReason(restrict ? "Erişimi kısıtla" : "Kısıtlamayı kaldır", text, "Onayla", function (reason) {
      Button.loader(this, Route.api({
        api: "/!api/community/members/restrict",
        data: { group_id: groupId(), user_id: userId, restrict: restrict ? 1 : 0, reason: reason }
      }).then(function (response) {
        documenter.alert.status(response);
        if (response && response.status === "success") {
          Components.Question.hide();
          App.CommunityAdmin.LoadMembers(App.CommunityAdmin.membersPage);
        }
      }));
    });
  };

  // ── Roller özeti ────────────────────────────────────────────────

  App.CommunityAdmin.LoadRoles = function () {
    const container = box("[community-roles-body]");
    if (!container) return;
    container.innerHTML = '<div class="loading-box" role="status">Yükleniyor…</div>';

    Route.api({ api: "/!api/community/roles/list", data: { group_id: groupId() } })
      .then(function (response) {
        const target = box("[community-roles-body]");
        if (!target) return;
        if (!response || response.status !== "success") { fail(target, response); return; }

        const data = response.data || {};
        App.CommunityAdmin.myRole = data.my_role || App.CommunityAdmin.myRole;
        const one = function (u) {
          return '<div flex-x center gap wrap>' +
            '<img community-member-avatar src="' + esc((window.Components && Components.DefaultAvatar) ? Components.DefaultAvatar(u.user_id, u.image) : "") + '" onerror="this.src=\'/_logo.svg\'" alt=""/>' +
            "<span><b>" + esc(u.name) + "</b> <span muted>@" + esc(u.nick) + " · #" + esc(u.user_id) + "</span></span></div>";
        };
        const group = function (title, users) {
          return '<div flex-y gap><h3 style="margin:0;font-size:1em">' + title + "</h3>" +
            (users && users.length ? users.map(one).join("") : '<span muted>Yok</span>') + "</div>";
        };
        target.innerHTML = '<div flex-y gap>' +
          group("Sahip", data.owner ? [data.owner] : []) +
          group("Yöneticiler", data.admins || []) +
          group("Moderatörler", data.moderators || []) +
          '<span muted>Normal üyeler sabit rol kaydı taşımaz. Sahip yalnızca sahiplik devriyle değişir.</span>' +
          "</div>";
      })
      .catch(function () {
        const target = box("[community-roles-body]");
        if (target) target.innerHTML = '<div role="alert" community-error>Yüklenemedi.</div>';
      });
  };

  // ── Kanallar ────────────────────────────────────────────────────

  App.CommunityAdmin.LoadChannels = function () {
    const container = box("[community-channels-body]");
    if (!container) return;
    container.innerHTML = '<div class="loading-box" role="status">Yükleniyor…</div>';

    Route.api({ api: "/!api/channel/list", data: { group_id: groupId() } })
      .then(function (response) {
        const target = box("[community-channels-body]");
        if (!target) return;
        if (!response || response.status !== "success") { fail(target, response); return; }

        const items = response.data || [];
        target.innerHTML = items.length
          ? '<div flex-y gap>' + items.map(function (item) { return $Rendex["CommunityAdmin.ChannelRow"](item); }).join("") + "</div>"
          : '<div community-empty role="status">Kanal bulunamadı.</div>';
      })
      .catch(function () {
        const target = box("[community-channels-body]");
        if (target) target.innerHTML = '<div role="alert" community-error>Yüklenemedi.</div>';
      });
  };

  // ── Moderasyon ──────────────────────────────────────────────────

  App.CommunityAdmin.LoadModeration = function () {
    const container = box("[community-moderation-body]");
    if (!container) return;
    container.innerHTML = '<div class="loading-box" role="status">Yükleniyor…</div>';

    Route.api({ api: "/!api/community/moderation/abuse/list", data: { group_id: groupId(), page: 1, limit: 20 } })
      .then(function (response) {
        const target = box("[community-moderation-body]");
        if (!target) return;
        if (!response || response.status !== "success") { fail(target, response); return; }

        const items = (response.data || {}).items || [];
        target.innerHTML = items.length
          ? '<div flex-y gap>' + items.map(function (item) { return $Rendex["CommunityAdmin.AbuseRow"](item); }).join("") + "</div>"
          : '<div community-empty role="status">Bu toplulukta açık şikâyet yok.</div>';
      })
      .catch(function () {
        const target = box("[community-moderation-body]");
        if (target) target.innerHTML = '<div role="alert" community-error>Yüklenemedi.</div>';
      });
  };

  App.CommunityAdmin.SetAbuse = function (select, id) {
    Button.loader(select, Route.api({
      api: "/!api/moderation/abuse/set",
      data: { id: id, status: select.value }
    }).then(function (response) {
      documenter.alert.status(response);
      if (!response || response.status !== "success") App.CommunityAdmin.LoadModeration();
    }));
  };

  // ── Denetim geçmişi ─────────────────────────────────────────────

  App.CommunityAdmin.LoadAudit = function () {
    const container = box("[community-audit-body]");
    if (!container) return;
    container.innerHTML = '<div class="loading-box" role="status">Yükleniyor…</div>';

    Route.api({ api: "/!api/community/audit/list", data: { group_id: groupId(), page: 1, limit: 20 } })
      .then(function (response) {
        const target = box("[community-audit-body]");
        if (!target) return;
        if (!response || response.status !== "success") { fail(target, response); return; }

        const items = (response.data || {}).items || [];
        target.innerHTML = items.length
          ? '<div flex-y gap>' + items.map(function (item) { return $Rendex["CommunityAdmin.AuditRow"](item); }).join("") + "</div>"
          : '<div community-empty role="status">Denetim kaydı yok.</div>';
      })
      .catch(function () {
        const target = box("[community-audit-body]");
        if (target) target.innerHTML = '<div role="alert" community-error>Yüklenemedi.</div>';
      });
  };
})();
