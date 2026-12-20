(function () {
  'use strict';
  var t = (window.EM_I18N && window.EM_I18N.tr) || {};

  function applyI18n() {
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var key = el.getAttribute('data-i18n');
      if (t[key]) el.textContent = t[key];
    });
    document.querySelectorAll('[data-i18n-ph]').forEach(function (el) {
      var key = el.getAttribute('data-i18n-ph');
      if (t[key]) el.placeholder = t[key];
    });
    document.querySelectorAll('[data-i18n-aria]').forEach(function (el) {
      var key = el.getAttribute('data-i18n-aria');
      if (t[key]) el.setAttribute('aria-label', t[key]);
    });
  }

  // Örnek veri: gerçek arama sonra sites/apis (group/popular, group/list) ile bağlanacak.
  var SERVERS = [
    { name: 'Erişilebilirlik Topluluğu', desc: 'Ekran okuyucu ve klavye dostu sohbet.' },
    { name: 'Oyun Meydanı', desc: 'Birlikte oyun ve etkinlikler.' },
    { name: 'Kod ve Tasarım', desc: 'Projeler, geri bildirim ve yardımlaşma.' }
  ];

  function renderCards() {
    var grid = document.getElementById('serverGrid');
    if (!grid) return;
    grid.innerHTML = '';
    SERVERS.forEach(function (s) {
      var card = document.createElement('article');
      card.className = 'server-card';
      var h = document.createElement('h2'); h.textContent = s.name;
      var p = document.createElement('p'); p.textContent = s.desc;
      card.appendChild(h); card.appendChild(p);
      grid.appendChild(card);
    });
  }

  // --- Katıl dropdown: ESC + dışarı tıklama, aria-expanded senkronu, odak yönetimi ---
  var btn = document.getElementById('joinButton');
  var panel = document.getElementById('joinPanel');
  var input = document.getElementById('serverSearch');
  var state = document.getElementById('serverState');
  var list = document.getElementById('serverList');
  var timer = null;

  function openPanel() {
    panel.hidden = false;
    btn.setAttribute('aria-expanded', 'true');
    input.focus();
    // Panel ekran dışına taşmasın: düğmeye göre sola/dayalı olarak konumla, viewport sınırı içinde kal.
    var rect = btn.getBoundingClientRect();
    var pw = Math.min(340, Math.floor(window.innerWidth * 0.9));
    panel.style.width = pw + 'px';
    var left = rect.left;
    if (left + pw > window.innerWidth - 8) {
      left = window.innerWidth - pw - 8;
    }
    if (left < 8) left = 8;
    panel.style.left = left + 'px';
    panel.style.top = (rect.bottom + 8) + 'px';
    panel.style.right = 'auto';
  }
  function closePanel(refocus) {
    panel.hidden = true;
    btn.setAttribute('aria-expanded', 'false');
    if (refocus) btn.focus();
  }
  if (btn && panel) {
    btn.addEventListener('click', function () {
      if (panel.hidden) openPanel(); else closePanel(false);
    });
    document.addEventListener('click', function (e) {
      if (!panel.hidden && !panel.contains(e.target) && !btn.contains(e.target)) closePanel(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !panel.hidden) closePanel(true);
    });

    // Boş durum ≠ sonuç yok: <2 karakter = istem, debounced arama = loading, sonra sonuç/sonuçsuz.
    input.addEventListener('input', function () {
      clearTimeout(timer);
      var q = input.value.trim().toLocaleLowerCase('tr');
      list.innerHTML = '';
      if (q.length < 2) {
        state.textContent = t.searchPrompt || '';
        state.hidden = false;
        return;
      }
      state.textContent = t.searching || '';
      state.hidden = false;
      timer = setTimeout(function () {
        var found = SERVERS.filter(function (s) {
          return s.name.toLocaleLowerCase('tr').indexOf(q) !== -1;
        });
        if (!found.length) {
          state.textContent = t.noResult || '';
          state.hidden = false;
          return;
        }
        state.hidden = true;
        found.forEach(function (s) {
          var li = document.createElement('li');
          var b = document.createElement('button');
          b.type = 'button'; b.setAttribute('role', 'menuitem');
          b.textContent = s.name;
          li.appendChild(b);
          list.appendChild(li);
        });
      }, 300);
    });
  }

  // --- Ayarlar modalı (native <dialog>: ESC + backdrop) ---
  // Örnek kullanıcı: nick_name_change_time 0 = hiç değiştirilmedi (gerçek alan: install/db.sql `user`).
  // Backend bağlantısında değer sites/apis user alanından gelecek.
  var SAMPLE_NICK_NAME_CHANGE_TIME = 0;
  var settingsBtn = document.getElementById('settingsButton');
  var settingsDialog = document.getElementById('settingsDialog');
  var settingsForm = document.getElementById('settingsForm');
  var settingsCancel = document.getElementById('settingsCancel');
  var nameChangedEl = document.getElementById('nameChangedAt');
  var saveState = document.getElementById('saveState');

  function formatNameChanged(ts) {
    // 0/null/boş = epoch sayılmaz (UI-BUGS D: "57 yıl önce" hatası).
    if (!ts) return t.neverChanged || 'Daha önce değiştirilmedi';
    // Varsayım: saniye cinsinden unix zaman; >=1e12 ise milisaniye say.
    var ms = ts >= 1e12 ? ts : ts * 1000;
    var d = new Date(ms);
    return isNaN(d.getTime()) ? (t.neverChanged || '') : d.toLocaleString('tr-TR');
  }

  if (settingsBtn && settingsDialog) {
    if (nameChangedEl) nameChangedEl.textContent = formatNameChanged(SAMPLE_NICK_NAME_CHANGE_TIME);
    settingsBtn.addEventListener('click', function () {
      if (typeof settingsDialog.showModal === 'function') settingsDialog.showModal();
      else settingsDialog.setAttribute('open', '');
      var first = settingsDialog.querySelector('input, textarea');
      if (first) first.focus();
    });
    settingsDialog.addEventListener('click', function (e) {
      if (e.target === settingsDialog) settingsDialog.close();
    });
    settingsDialog.addEventListener('close', function () {
      settingsBtn.focus();
    });
    if (settingsCancel) {
      settingsCancel.addEventListener('click', function () { settingsDialog.close(); });
    }
    // Cookie okuma yardımcıısı (auth session token'ı için).
    function getCookie(name) {
      var m = document.cookie.match('(?:^|; )' + name.replace(/([\.$?*|{}\(\)\[\]\\\/\+^])/g, '\\$1') + '=([^;]*)');
      return m ? decodeURIComponent(m[1]) : null;
    }

    // Ayarları API'ye gönderir (POST /!api/user/set_profile).
    function saveSettings(data, cb) {
      var token = getCookie('auth_session');
      if (!token) {
        if (cb) cb({ ok: false, code: 'unauthorized', message: t.err_auth || 'Oturum açmanız gerekiyor.' });
        return;
      }
      var body = { data: data };
      fetch('http://127.0.0.1:8080/!api/user/set/profile', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      })
        .then(function (r) { return r.json().then(function (j) { return { status: r.status, json: j }; }); })
        .then(function (res) {
          if (res.status === 200 && res.json.status === 'success') {
            if (cb) cb({ ok: true, message: res.json.message || t.saved });
          } else if (res.status === 422) {
            if (cb) cb({ ok: false, code: 'validation', message: t.err_saved || 'Kaydedilemedi.' });
          } else if (res.status === 401) {
            if (cb) cb({ ok: false, code: 'unauthorized', message: t.err_auth || 'Oturum açmanız gerekiyor.' });
          } else {
            if (cb) cb({ ok: false, code: 'error', message: (res.json && res.json.message) || t.err_saved || 'Kaydedilemedi.' });
          }
        })
        .catch(function () {
          if (cb) cb({ ok: false, code: 'network', message: t.err_saved || 'Kaydedilemedi.' });
        });
    }

    if (settingsForm) {
      settingsForm.addEventListener('submit', function (e) {
        e.preventDefault();
        if (saveState) { saveState.textContent = t.saving || 'Kaydediliyor…'; saveState.hidden = false; saveState.style.color = ''; }
        var usernameEl = document.getElementById('settingsUsername');
        var aboutEl = document.getElementById('settingsAbout');
        var data = {};
        if (usernameEl) data.name = usernameEl.value.trim();
        if (aboutEl) data.about_me = aboutEl.value.trim();
        saveSettings(data, function (res) {
          if (saveState) {
            saveState.textContent = res.message;
            saveState.hidden = false;
            saveState.style.color = res.ok ? 'var(--em-amber)' : '#e8836a';
          }
          if (res.ok && settingsDialog) settingsDialog.close();
        });
      });
    }
  }

  // --- Profil sayfası ve kullanıcı menüsü popup'ı (UI-BUGS B ve C) ---
  var profileBtn = document.getElementById('profileButton');
  var userMenuDialog = document.getElementById('userMenuDialog');
  var homePage = document.getElementById('homePage');
  var profilePage = document.getElementById('profilePage');
  var backToHome = document.getElementById('backToHome');
  var menuGoProfile = document.getElementById('menuGoProfile');
  var foundedGrid = document.getElementById('foundedGrid');
  var foundedEmpty = document.getElementById('foundedEmpty');

  var FOUNDED = [
    { name: 'Erişilebilirlik Topluluğu', desc: 'Sunucu sahibi olarak kuruldu.' },
    { name: 'Kod ve Tasarım', desc: 'Kendi kurduğun ilk sunucu.' }
  ];

  function showPage(page) {
    if (!homePage || !profilePage) return;
    if (page === 'profile') {
      homePage.hidden = true; profilePage.hidden = false;
      profilePage.focus();
      window.scrollTo(0, 0);
    } else {
      homePage.hidden = false; profilePage.hidden = true;
      if (profileBtn) profileBtn.focus();
    }
  }
  if (backToHome) backToHome.addEventListener('click', function () { showPage('home'); });

  function renderFounded() {
    if (!foundedGrid || !foundedEmpty) return;
    foundedGrid.innerHTML = '';
    if (!FOUNDED.length) { foundedEmpty.hidden = false; return; }
    foundedEmpty.hidden = true;
    FOUNDED.forEach(function (s) {
      var card = document.createElement('article');
      card.className = 'server-card';
      var h = document.createElement('h2'); h.textContent = s.name;
      var p = document.createElement('p'); p.textContent = s.desc;
      card.appendChild(h); card.appendChild(p);
      foundedGrid.appendChild(card);
    });
  }

  function openUserMenu() {
    if (!userMenuDialog) return;
    if (typeof userMenuDialog.showModal === 'function') userMenuDialog.showModal();
    else userMenuDialog.setAttribute('open', '');
    if (profileBtn) profileBtn.setAttribute('aria-expanded', 'true');
  }
  function closeUserMenu() {
    if (!userMenuDialog) return;
    userMenuDialog.close();
    if (profileBtn) profileBtn.setAttribute('aria-expanded', 'false');
    if (profileBtn) profileBtn.focus();
  }
  if (profileBtn && userMenuDialog) {
    profileBtn.addEventListener('click', function () {
      if (userMenuDialog.open) closeUserMenu(); else openUserMenu();
    });
    userMenuDialog.addEventListener('click', function (e) {
      if (e.target === userMenuDialog) closeUserMenu();
    });
    userMenuDialog.addEventListener('cancel', function () { closeUserMenu(); });
    userMenuDialog.addEventListener('close', function () {
      if (profileBtn) profileBtn.setAttribute('aria-expanded', 'false');
      profileBtn.focus();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && userMenuDialog && userMenuDialog.open) closeUserMenu();
    });
  }
  if (menuGoProfile) {
    menuGoProfile.addEventListener('click', function () { closeUserMenu(); showPage('profile'); });
  }

  renderFounded();

  applyI18n();
  renderCards();
})();
