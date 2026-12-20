# DESIGN.md — Engelsiz Meydan Tasarım Sistemi

> Bu dosya tasarımın **tek ana belgesidir** ve `engelsiz-meydan-design` skill'inin `references/` klasöründen üretilir
> (`python3 scripts/build_design_md.py`). Elle düzenleme yerine ilgili referans dosyasını düzenleyip yeniden üretin.
> Bu belge önceki `DESIGN.md` sürümlerinin (shadcn "Animated Hero" ve ilk sistem taslağı) yerine geçer.

**Çalışan kaynaklar:** `assets/tokens.css` (belirteçler, 3 tema) · `assets/components.css` (bileşenler) · `assets/js/ui.js` (davranış) ·
`assets/icons/` (702 ikon) · `assets/brand/` (logo, favicon) · `assets/hero/` · `assets/examples/` (13 çalışan sayfa).
**Denetim:** `scripts/lint_design.py` · `scripts/check_contrast.py`.

## İçindekiler
- [1. Temeller](#1-temeller)
- [2. Bileşenler](#2-bileşenler)
- [3. Sayfalar](#3-sayfalar)
- [4. Erişilebilirlik](#4-erişilebilirlik)
- [5. İçerik ve ses](#5-i̇çerik-ve-ses)
- [6. İkonlar ve marka](#6-i̇konlar-ve-marka)
- [7. Entegrasyon](#7-entegrasyon)


---

## 1. Temeller

### İçindekiler
1. Marka ve ilkeler
2. Renk ve temalar
3. Tipografi
4. Boşluk, köşe, gölge, katman
5. Yerleşim ve kesme noktaları
6. Hareket

### 1. Marka ve ilkeler
- Ad: **Engelsiz Meydan**. Tema adı **"Topluyo Kraft"**: sıcak amber (`#F2B233`) + mürekkep (`#131210`).
- Kimlik: gülümseyen kare yüz (`assets/brand/logo.svg`). Göz ve ağız `#1A1508`, zemin `#F2B233`, köşe yarıçapı kenarın %25'i.
- **İlkeler (neden önemli):**
  1. *Erişilebilirlik markanın kendisidir.* Ürün adı "engelsiz"; her ekran WCAG 2.2 AA'yı geçmeli. Bu yüzden kontrast, odak ve klavye kuralları pazarlık konusu değildir.
  2. *Sıcak ve sakin.* Amber tek vurgu rengidir; her yerde kullanılırsa vurgu olmaktan çıkar.
  3. *Tek kaynak.* Renk, ölçü, ikon hep belirteçlerden ve sprite'tan gelir; böylece tema değişince hiçbir şey kırılmaz.
  4. *Az ama net.* Düz yüzeyler, ince kenarlıklar, belirgin tek bir birincil eylem.

### 2. Renk ve temalar
Tüm değerler `assets/tokens.css` içindedir. Ham hex yazma, değişken kullan.

| Rol | Değişken (koyu değer) | Kullanım |
|---|---|---|
| Vurgu zemini | `--em-amber` `#F2B233` | Birincil düğme, etkin sekme, rozet |
| Vurgu metni | `--em-accent-text` | Amber renkli METİN/ikon. Açık temada koyulaşır |
| Amber üstü metin | `--em-on-amber` `#1A1508` | Amber zeminde yazı |
| Uygulama zemini | `--em-bg` `#131210` | Sayfa |
| Pencere/panel | `--em-surface-dialog` `#191714` | Ayarlar, auth kartı |
| Popup | `--em-surface-popup` `#1A1815` | Kullanıcı menüsü |
| Kart | `--em-surface-card` `#262421` | Kart, menü grubu, composer |
| Form alanı | `--em-surface-input` `#141211` | Input |
| Çizgi | `--em-border` `#2D2B27`, `--em-border-strong` `#43413E` | Süs kenarlık |
| Form kenarı | `--em-border-input` `#726F69` | 3:1 şartı (WCAG 1.4.11) |
| Metin | `--em-text` `#F4F1EA`, `--em-text-2` `#CBC8C2`, `--em-text-muted` `#9C998F` | Ana, ikincil, soluk |
| Tehlike | `--em-danger` (dolgu/ikon), `--em-danger-text` (metin) | Engelle, sil, çıkış |
| Başarı | `--em-success`, `--em-success-text` | Onay |

**Kurallar**
- Amber *zemin* ise üstüne `--em-on-amber`; amber *yazı* ise `--em-accent-text` kullan (açık temada amber yazı kontrastı yetmez).
- Anlam yalnızca renkle verilmez: tehlike = kırmızı + ikon/metin ("Engelle"), başarı = yeşil + onay ikonu.
- Soluk metin `--em-text-muted`'tan açık değerde olmalı; ölçülen eski `#86837E` kartta 4.1:1 verdiği için bırakıldı.
- Ham `#00FF00` onay rengi kullanılmaz (`--em-success`).

**Temalar:** `dark` (varsayılan), `light`, `contrast` (yüksek karşıtlık). `<html data-theme="...">`. `assets/js/ui.js` seçimi `localStorage["em-theme"]` içinde saklar, "sistem" tercihini `prefers-color-scheme` ile çözer, `<meta name="theme-color">` değerini günceller. Yeni renk ekleyince **üç temada da** tanımla ve `python3 scripts/check_contrast.py` çalıştır.

### 3. Tipografi
- Başlık/marka: **Space Grotesk** (`--em-font-display`), 600-700. Hero başlığı 400, `letter-spacing:-0.04em`.
- Gövde/UI: `--em-font-body` (Nunito, ardından Space Grotesk). Ekran görüntülerinde gövde metni yuvarlak hatlı görünüyor; kodda hangi fontun yüklendiğini `!INDEX/index.go.html` içinden doğrula.
- Ölçek (boyut/satır): xs 12/16 · sm 13/18 · **md 14/20 (menü, liste)** · **base 16/24 (gövde, form)** · lg 18/26 · xl 20/28 · 2xl 24/32 · 3xl 32/38 · 4xl 40/44 · display `clamp(40px,8vw,72px)`.
- Form alanları ve mobil gövde **en az 16 px** (iOS odakta yakınlaştırmasın).
- Satır uzunluğu: okuma sütunu `--em-reading-max` (680 px) aşmaz.
- Tek `h1` her sayfada; başlık seviyeleri atlanmaz.

### 4. Boşluk, köşe, gölge, katman
- Boşluk 4 px tabanı: 4 8 12 16 20 24 32 40 48 64 80 120 (`--em-space-*`).
- Köşe: xs 6 · sm 8 · **md 10 (düğme)** · **lg 12 (alan, rail düğmesi)** · **xl 16 (kart, popup)** · 2xl 24 (pencere) · full · **brand 25% (avatar, logo)**.
- **Avatar her yerde yuvarlak köşeli kare (%25)**, daire değil. (Kullanıcı menüsünde şu an daire görünüyor; düzeltilmeli.)
- Gölge: popup `--em-shadow-popup`, pencere `--em-shadow-dialog`, toast `--em-shadow-toast`. Yüksek karşıtlık temada gölge yerine 1-2 px beyaz çerçeve.
- Katman: sticky 10 · rail 20 · header 30 · dropdown 40 · popup 50 · dialog 60 · toast 70 · tooltip 80. Ham `z-index` yazma.

### 5. Yerleşim ve kesme noktaları
- Uygulama iskeleti: header 48 · sol ray 56 (düğme 40, aralık 14) · alt dock 48 · mobil tabbar 56.
- Sütunlar: kanal/DM listesi 280, sağ üye paneli 240, içerik en çok 1200, akış 680, popup 300, pencere 920.
- Kesme noktaları (sabit yaz): **xs ≤479 · sm 480-767 · md 768-1023 · lg 1024-1279 · xl ≥1280.** Test genişlikleri 360 / 390 / 768 / 1280.
- ≤1023: üye paneli gizlenir. ≤767: ray çekmeceye, dock tabbar'a dönüşür; DM ve Ayarlar tek görünümlü olur; pencere tam ekran.
- Grid çocuklarında `minmax(0,1fr)` kullan; yoksa içerik kapsayıcıyı taşırır (en sık görülen hata).
- Dokunmatik hedef: `--em-hit` 40, kaba işaretçide 44. İki hedef arası en az 8 px.

### 6. Hareket
- Süre: fast 120 · normal 200 · slow 320 · hero 700 ms. Eğri `--em-ease`.
- Yalnızca `transform` ve `opacity` canlandır.
- `prefers-reduced-motion: reduce` altında geçişler fiilen kapanır (components.css bunu uygular). Kendi animasyonunu da bu bloğa uydur.
- Otomatik dönen/kayan içerik (hero kelimesi gibi) 5 sn'den uzun sürerse durdurulabilir olmalı; hero sekme gizliyken ve azaltılmış harekette durur.


---

## 2. Bileşenler

Hepsi `assets/components.css` içindedir; canlı hâli `assets/examples/components.html`. Sınıf adı `em-bileşen__parça--varyant`.
Davranış (menü, pencere, sekme, anahtar, tema, çekmece) `assets/js/ui.js` ile gelir; semantiği aşağıda.

### İçindekiler
Düğme · Form · Rozet/çip/avatar · Kart/uyarı/boş durum · Kullanıcı menüsü · Pencere (Ayarlar) · Sekme · İskelet (shell) · Gönderi/composer · Liste/DM · Sunucu kartı/profil · Toast · İkon

### Düğme `.em-btn`
- Varyant: `--primary` (amber, sayfada **tek** birincil eylem), `--secondary`, `--ghost`, `--quiet`, `--danger`.
- Boyut: `--sm` 32 · varsayılan 40/44 · `--lg` 48. `--block` tam genişlik. `--icon` kare.
- Yalnızca ikonlu düğmede **`aria-label` zorunlu**. Yükleniyor: `aria-busy="true"`. Devre dışı: `disabled` veya `aria-disabled="true"`.
- Bağlantı gibi çalışan düğme `<a class="em-btn">`; eylem yapan `<button type="button">`.
- Tehlike eylemi onay ister (pencere ya da geri alma toast'ı).

### Form
- `<div class="em-field"><label class="em-field__label" for="id">Kullanıcı adı</label><input class="em-input" id="id"></div>`
- Etiket kenarlığın üstüne oturur; görsel büyük harf, DOM'da normal yazılır. Zemin `--em-field-surface` ile eşleşir: kart üzerinde `em-field--card`, popup'ta `em-field--popup`, sayfada `em-field--bg`.
- Yardım/hata: `.em-field__hint`, `.em-field__error` + `aria-describedby`; hatalı alan `aria-invalid="true"`. Hata metni ikon + yazı içerir.
- `autocomplete` ve `inputmode` doldur (e-posta, `one-time-code`, `new-password`).
- Anahtar: `<button role="switch" aria-checked aria-labelledby>`. Onay kutusu/radyo: `.em-check`, `.em-radio` + `.em-choice` etiket satırı.
- Doğrulama kodu: `.em-code` içinde 6 `.em-input`, her birine `aria-label="N. hane"`, ilkine `autocomplete="one-time-code"`.
- Arama: `.em-search` (ikon + `type="search"` + gizli etiket).

### Rozet / çip / avatar
- `.em-badge` (`--amber`, `--danger`, `--success`, `--count`). Okunmamış sayısı görsel; erişilebilir adı bağlantı etiketine yaz ("Mesajlar, 3 okunmamış").
- `.em-chip[aria-pressed]` filtre; seçili = amber zemin.
- `.em-avatar` boyut `xs 24 · sm 32 · 40 · lg 72 · xl 96`. Durum noktası `__status` (`--idle --dnd --off`). Fotoğraf yoksa `assets/brand/avatar-default.svg`. Anlamlıysa `alt`, süsse `alt=""`.

### Kart / uyarı / boş durum / iskelet
- `.em-card` (16 px köşe, 1 px kenarlık). `.em-alert--info|success|warning|danger` (`role="status"`, hata için `role="alert"`; renk + ikon + başlık).
- `.em-empty` her liste için zorunlu: ikon, başlık, tek cümle açıklama, (varsa) eylem.
- `.em-skeleton` yükleniyor durumu; kapsayıcıya `aria-busy="true"`.

### Kullanıcı menüsü `.em-popup`
- Yapı: `.em-profile` (afiş 96, avatar 72 binik, ad, kod, "Profili düzenle") → `.em-menu-group` (kart) → düz gruplar → "Çıkış yap".
- Satır `.em-menu-item`: 40 px, `padding 0 12`, 14 px, ikon + metin, alt menü oku `margin-left:auto`. Tehlike: `--danger`.
- Anlamsal: kapsayıcı `role="menu"`, satırlar `role="menuitem"`, gruplar `role="group"`, tetikleyicide `aria-haspopup="menu" aria-expanded aria-controls`. Ok tuşları, ESC, dışarı tıklama, odağın tetikleyiciye dönmesi `ui.js`'te.
- Seçici tuzağı: satırları `> div:not([user-profile-actions])` gibi seçerken kapsayıcıya `display:flex` verme (yatay dizilim hatası bundan çıkmıştı).

### Pencere `.em-scrim > .em-dialog`
- `role="dialog" aria-modal="true" aria-labelledby`. Açılınca arka plan `inert`, odak içeri, Tab hapsi, ESC kapatır, odak açana döner. Dışarı tıklama kapatır.
- Ayarlar: başlık çubuğu (başlık + `x`), sol menü `.em-nav-item` (ikon + başlık + `--em-text-muted` alt başlık; seçili = `aria-current="page"`, amber sol çubuk), sağ içerik `.em-dialog__content`.
- Mobil (≤767): tam ekran, tek görünüm (`data-view="menu|content"`), başlıkta geri düğmesi. `.em-dialog--sm` alt sayfa (bottom sheet) olur.
- Form düzeni: `.em-form-section` (en çok 560 px), satır `.em-form-row` (başlık + alt başlık + denetim), birincil eylem sağ altta `Kaydet`.

### Sekme / segment
- `.em-tabs` + `.em-tab[role=tab][aria-selected][aria-controls]`, paneller `role="tabpanel"`; ok tuşları/Home/End `ui.js`'te. Seçili = amber alt çizgi. `.em-segment` tema gibi 2-4 seçenek için.

### İskelet `.em-shell`
- `header` · `nav.em-rail` · `main.em-main` · `footer.em-dock` (mobilde `nav.em-tabbar`). Ray düğmeleri `<a>`/`<button>`, etkin = `aria-current="page"` (amber çerçeve + sol çubuk). Market ray ikonu `.em-rail__btn--bare`.
- `main` her sayfada `id="main" tabindex="-1"`; sayfa başında `.em-skip-link`.
- Kanal sayfası `.em-main--split` + `.em-channel` (başlık/akış/composer) + `.em-members`.

### Gönderi / composer
- `.em-post`: avatar 40, ad (`--em-text`, bağlantı), meta (soluk), metin 16/1.55, medya (**`alt` zorunlu**), tepkiler `.em-reaction[aria-pressed]`, hover araç çubuğu `role="toolbar"` (mobilde gizli; uzun basma/⋯ menüsü kullan).
- Yanıt: `.em-post__reply` (üstte bağlantı çizgisi + ad + kesik metin, tıklayınca o gönderiye kaydırır).
- `.em-composer`: yanıt önizlemesi (kapatılabilir), `<label class="em-sr-only">` + `textarea`, ek/emoji/gönder. Odakta amber halka.

### Liste / DM
- `.em-list-item` (56 px): avatar, başlık, önizleme, zaman; okunmamış `data-unread`; etkin `aria-current`.
- `.em-dm[data-view="list|chat"]`: ≥768 iki sütun, mobil tek görünüm + `.em-dm__back`.

### Sunucu kartı / profil
- `.em-server-card` (afiş 17:6, binik ikon, ad, 2 satır açıklama, üye/çevrimiçi, Katıl). Katıldı = `aria-disabled` + onay ikonu.
- `.em-cover` (17:6, en çok 240 px) + `.em-userhead` (avatar xl binik, ad, eylemler).

### Toast `.em-toast-region`
- `role="status" aria-live="polite"`; `EM.toast(msg,{type})`; 4 sn. Kritik hata toast'a bırakılmaz, sayfada `.em-alert` olarak kalır.

### İkon `.em-icon`
- `<svg class="em-icon" aria-hidden="true"><use href="#i-house"/></svg>`. Boyut `--sm 16 · 20 · --lg 24 · --xl 32`. Renk `currentColor`; `--amber`, `--danger`, `--success`, `--muted`.


---

## 3. Sayfalar

Her sayfanın canlı örneği `assets/examples/<ad>.html`. Yeni sayfa yazarken önce ilgili örneği aç, aynı iskeleti kullan.
**Durum notu:** "Belgelendi" = repo dosyalarında/ekran görüntülerinde var. "Varsayım" = tasarım önerisi, kodla karşılaştır.

### İçindekiler
Ortak kurallar · Landing · Giriş/Kayıt · Doğrulama kodu · Kanal (ana sayfa) · DM · Profil · Keşfet (Katıl) · Market · Ayarlar · Kullanıcı menüsü · Durumlar (boş/hata/404/bakım) · Bildirimler/Arama

### Ortak kurallar (her sayfa)
1. `<html lang="tr">`, `<meta viewport … viewport-fit=cover>`, `<meta name="theme-color">`, erken tema betiği (flash'ı önler).
2. Tek `h1`; `main#main[tabindex=-1]`; `.em-skip-link`; sayfa bölgeleri landmark (`header`, `nav`, `main`, `aside`, `footer`).
3. Üç durum her zaman tasarlanır: **yükleniyor** (iskelet), **boş** (`.em-empty`), **hata** (`.em-alert--danger` + yeniden dene).
4. Mobilde 360 px'te yatay kaydırma yok; ana eylemler başparmak erişiminde (altta).
5. Veri gelmeden `undefined`/`null`/`•••` ekrana basılmaz: iskelet göster, veri yoksa boş durum göster. (Ekran görüntülerinde bu hatalar vardı.)

### Landing (`landing.html`) · Varsayım
Bölgeler: üst çubuk (marka, tema/kontrast düğmesi, **Giriş yap**) → hero (animasyonlu kelime) → "Neden Engelsiz Meydan?" 3 kart → popüler sunucular → son çağrı bandı → alt bilgi (gizlilik, koşullar, erişilebilirlik bildirimi).
- Hero: `assets/hero/`. Rozet, `h1`, açıklama, iki düğme (ghost + birincil `--lg`). Dönen kelime `aria-hidden`, `h1`'in `aria-label`'ı tam cümleyi taşır.
- Tek birincil eylem: "Giriş yap / Ücretsiz katıl".

### Giriş / Kayıt (`auth.html`) · Belgelendi: e-posta sekmeleri, doğrulama kodu, QR, Google, Kick
- Ortada tek kart (≤440 px), marka, `h1` "Meydana hoş geldin", sekmeler **Giriş | Kayıt**.
- Giriş: e-posta, parola, "Parolamı unuttum", birincil **Giriş yap**, ayırıcı "veya", Google / Kick / QR düğmeleri (`--ghost --lg --block`).
- Kayıt: e-posta, kullanıcı adı, parola (+ ipucu), koşul onayı, **Hesap oluştur**.
- Sağlayıcı logoları markanın kendi yönergesine göre eklenir (bu sette yok).
- Hata: alanın altında `.em-field__error`; genel hata `.em-alert--danger[role=alert]`.

### Doğrulama kodu (`auth-code.html`) · Belgelendi
`h1` "Kodu gir", e-posta adresi vurgulu, 6 haneli `.em-code`, hata `alert`, **Doğrula**, "Yeniden gönder (42 sn)". Yapıştırma tüm haneleri doldurur; hane dolunca sonrakine geçer, Backspace geri gider.

### Kanal / ana sayfa (`app-channel.html`) · Belgelendi
İskelet + `em-main--split`: `.em-channel` (sayfa başlığı `# kanal` + konu + sabitle/ara; akış; composer) ve sağda `.em-members` (Çevrimiçi / Çevrimdışı gruplar).
- Gönderi: yanıt çizgisi, tepkiler, hover araçları, medya (alt metin), bağlam menüsü (Yanıtla, Tepki ekle, Metni kopyala, Gönderi hakkında, Uygulamalar, Bağlantıyı kopyala/paylaş, Mesajı bildir, Düzenle/Sil, ID kopyala).
- Yeni mesaj geldiğinde "Yeni mesajlar" çipi ile alta kaydırma önerilir; `aria-live` ile gürültü yaratılmaz.

### DM tam sayfa (`dm.html`) · Belgelendi
Solda sohbet listesi (arama, yeni mesaj), sağda konuşma (başlık: geri[mobil], avatar+durum, sesli/görüntülü arama, ⋯; akış; composer). Mobilde tek görünüm. Kitap açılır penceresi yalnız bağlam menülerinden açılan mesajlar içindir.
Sıradaki iş (DEV-PLAN): mesaj menüsü (yanıt, tepki, ilet, okunmadı işaretle, hatırlatıcı).

### Profil (`profile.html`) · Belgelendi: afiş 17:6, kullanıcı sayfası
Afiş → avatar xl (binik) + ad + `@kod` + eylemler (Mesaj gönder birincil, Arkadaş ekle, ⋯) → hakkımda → sekmeler **Gönderiler | Medya | Sunucular** → akış.
Kendi profilinde birincil eylem "Profili düzenle".

### Keşfet / Sunucular paneli "Katıl" (`servers.html`) · Belgelendi: arama + popüler sunucular
`h1`, arama, kategori çipleri (`aria-pressed`), "Popüler sunucular" `.em-grid` kartlar. Sonuç yoksa boş durum "Sonuç bulunamadı". ESC ve aria etiketleri korunur.

### Market (`market.html`) · Varsayım (market ikonu belgelendi)
Turbo bandı (amber yumuşak zemin) → ürün ızgarası (ikon alanı, ad, 2 satır açıklama, fiyat `--em-accent-text`, **Satın al**). Para birimi `₺`, binlik ayraç Türkçe. Satın alma öncesi onay penceresi.

### Ayarlar (`settings.html`) · Belgelendi
Pencere, 10 bölüm: Profilim, Hesaplar, Güvenlik, İzinler, Engellenen kullanıcılar, Cihazlar, Bildirimler, Kısayollar, Tema, Geliştirici konsolu.
- Profilim: avatar, Kullanıcı adı, Kod adı (+ değiştirme zamanı ipucu, onay ikonlu), Afiş (17:6, en çok 110 KB), Hakkımda, **Kaydet**.
- Tema: segment **Koyu | Açık | Yüksek karşıtlık | Sistem**.
- Bölüm başlığı (`h2`) bölüm açılınca odağı alır.

### Kullanıcı menüsü (`user-menu.html`) · Belgelendi
Dock'taki profil düğmesinden (mobilde tabbar "Profil") açılır. İçerik ve sıra: bkz. components.md → Kullanıcı menüsü. Kısa ekranda kaydırılabilir (`max-height`), ekran dışına taşmaz.

### Durumlar (`states.html`, `maintenance.html`)
- Boş: ikon karosu + başlık + cümle (+ eylem). Yükleniyor: iskelet. Hata: alert + yeniden dene. 404: "Bu sayfa meydanda yok" + ana sayfaya dön.
- Bakım (Cloudflare Worker, 503): tam sayfa, marka, `h1` "Kısa bir bakımdayız", güven verici cümle, **Yeniden dene**.

### Bildirimler / Arama · Varsayım
Bildirimler: dock/tabbar çanından açılan sağ panel (mobilde tam sayfa), listeyi `.em-list-item` ile; "Tümünü okundu işaretle". Arama: `Ctrl+K` ile açılan `.em-dialog--sm`, `type=search`, sonuç grupları (Kişiler, Sunucular, Mesajlar), ok tuşlarıyla gezinme.


---

## 4. Erişilebilirlik

Neden: ürün "Engelsiz" adını taşıyor. Aşağıdakiler ekibin "yaparsak güzel olur" listesi değil, çıkış şartıdır.

### İçindekiler
Kontrast · Klavye ve odak · Anlamsal yapı · İsimlendirme · Hareket · Medya · Formlar · Dokunmatik · Temalar · Çıkış kontrol listesi

### Kontrast
- Metin ≥ 4.5:1 (büyük metin ≥ 3:1), arayüz bileşeni/ikon/kenar ≥ 3:1 (form kenarı `--em-border-input`).
- Her yeni renk için **`python3 scripts/check_contrast.py`**; üç tema da geçmeli.
- Renk tek başına anlam taşımaz (ikon + yazı ekle).

### Klavye ve odak
- Her etkileşimli öğe Tab ile erişilir, mantıksal sırada. Odak halkası `3px var(--em-focus)`, `outline-offset:2px`; `outline:none` yasak (yerine görünür başka odak ver).
- Sayfa başında "Ana içeriğe geç". Pencere: odak hapsi, ESC, odak açana döner. Menü: ok tuşları. Sekme: ok/Home/End.
- Kısayollar (Ctrl+K vb.) tek karakterli olmamalı; Ayarlar → Kısayollar'da listelenir.
- Sürükle-bırak ve hover-only eylemlerin klavye/dokunma karşılığı olmalı (hover araç çubuğu `:focus-within` ile de açılır; mobilde ⋯ menüsü).

### Anlamsal yapı
- Landmark'lar, tek `h1`, sıralı başlıklar. Liste = `ul/ol`. Gönderi = `article`. Zaman = `<time>`.
- `lang="tr"`; farklı dildeki metne `lang` ver.

### İsimlendirme
- Yalnızca ikonlu düğme/bağlantı: `aria-label` (Türkçe, eylem fiili: "Ayarları kapat").
- Süs ikonu `aria-hidden="true"`. Görsel: anlamlıysa `alt`, süsse `alt=""`. **Kullanıcı görsel yüklerken alt metin alanı sun.**
- Durum: `aria-expanded`, `aria-pressed`, `aria-current`, `aria-selected`, `aria-checked`, `aria-busy`, `aria-invalid` doğru yönetilir.
- Dinamik güncelleme: toast `role=status`, hata `role=alert`. Sık değişen sayaçlar duyurulmaz.

### Hareket
- `prefers-reduced-motion` saygı; parlama/flaş yok (saniyede 3'ten fazla yanıp sönme yasak).
- Otomatik hareket durdurulabilir/sekme gizliyken durur.

### Medya
- Video/ses: altyazı ve transkript seçeneği; otomatik oynatma yok. Ses kanallarında konuşan kişi görsel olarak da belirtilir.

### Formlar
- Her alan görünür/programatik etiketli; hata alanın yanında ve `aria-describedby` ile bağlı; `autocomplete` doldurulur.
- Zorunlu alanı yalnızca `*` ile bırakma: "(zorunlu)" yaz ya da tümü zorunluysa belirt.
- Zaman aşımı/yeniden doğrulama varsa kullanıcıyı önceden uyar.

### Dokunmatik
- Hedef ≥ 44 px (kaba işaretçide `--em-hit`), min 24 px asla altına inmez; hedefler arası boşluk ≥ 8 px.
- Tek parmakla yapılabilir: çoklu dokunuş/yol çizme jesti tek seçenek olmaz.

### Temalar
- `dark`, `light`, `contrast`. Sistem tercihi izlenir; kullanıcı seçimi kalıcıdır. `forced-colors` (Windows yüksek karşıtlık) bloğu components.css'te var; yeni bileşende sınır ve odak sistem renklerine düşmeli.
- 200% yakınlaştırmada ve 320 px genişlikte içerik kaybolmaz, yatay kaydırma olmaz.

### Çıkış kontrol listesi
- [ ] `python3 scripts/lint_design.py <klasör>` hatasız
- [ ] `python3 scripts/check_contrast.py` geçti
- [ ] Yalnızca klavye ile tüm akış tamamlanıyor
- [ ] Ekran okuyucu (NVDA/VoiceOver/TalkBack) ile başlık, eylem ve durum doğru okunuyor
- [ ] 360 / 768 / 1280 px'te taşma yok, 200% yakınlaştırmada kullanılabilir
- [ ] Üç temada ve azaltılmış harekette gözle kontrol edildi


---

## 5. İçerik ve ses

- **Hitap: "sen"** (samimi meydan dili): "Sunucular kur, arkadaşlarınla yaz." Mevcut ürün karışık kullanıyor ("seçebilirsin" ve "değiştirebilirsiniz"); tek dile çek. Karar değişirse yalnızca bu dosyayı ve metinleri güncelle.
- Kısa, etken, somut. Eylem düğmesi fiille başlar: **Kaydet, Katıl, Giriş yap, Gönder**. "Tamam/Evet" yerine ne olacağını yaz ("Oturumu kapat").
- Büyük/küçük harf: cümle düzeni ("Profili düzenle"). Başlıklarda her kelime büyük yapma. İngilizce "I" sorunu: Türkçe büyük harf `İ/I` farkına dikkat; CSS `text-transform:uppercase` kullanılacaksa `lang="tr"` şart (etiketlerde kullanılıyor).
- Ek yazımı: kesme işareti `’` (`ID’sini`, `Ayşe’ye`). Tırnak “ ”. Tarih `20 Aralık 2026`, saat `14.05`, para `₺99`, büyük sayı `2,4 B`.
- Hata mesajı: ne oldu + ne yapmalı. "Mesaj gönderilemedi. Tekrar dene." Kullanıcıyı suçlama, teknik kod gösterme.
- Boş durum: neden boş + ilk adım. "Henüz medya yok. Paylaşılan görseller burada görünür."
- Başarı: kısa onay ("Kaydedildi", "Bağlantı kopyalandı").
- Tehlikeli eylem: sonucu açık yaz ("Bu kullanıcıyı engelle"). Geri alınamıyorsa söyle.
- Emoji süstür, anlamı tek başına taşımaz; mesaj metnine ekleme.
- Yer tutucu `Ayşe Demir`, `@aysedemir`, `ornek@eposta.com` kullan; gerçek kişi/veri uydurma.
- Erişilebilirlik dili: "engelli kullanıcılar" yerine "ekran okuyucu kullananlar", "altyazı isteyenler" gibi eylem/ihtiyaç odaklı yaz.


---

## 6. İkonlar ve marka

### UI ikonları (`assets/icons/`)
- **702 ikon, 14 kategori**: `sprite.svg` (`#i-<ad>`), `icons.json` (ad, kategori, etiket). Kaynak Lucide (ISC/MIT; `LICENSE-lucide.txt` pakette kalır) + 4 özel: `em-logo`, `em-market`, `em-turbo`, `eye-lock`.
- Stil: 24 ızgara, çizgi, `currentColor`, uçlar yuvarlak, kalınlık `--em-icon-stroke` (1.75).
- **Başka ikon seti karıştırma.** Yeni ikon gerekirse `icons.json`'da ara (Türkçe karşılıklı etiketler için ad + İngilizce etiket), yoksa aynı çizgi diliyle ekle.
- Hangi yerde hangi ikon: `assets/icons/ICON-MAP.md` (72 yerleşim: üst/alt çubuk, ray, kullanıcı menüsü, ayarlar, gönderi menüsü, DM, kanal). Örnek: Profil `user-round`, Bahset `at-sign`, Yok say `eye-lock`, Engelle `ban`, Güvenlik `user-round-key`, Cihazlar `monitor-smartphone`, Geliştirici `square-terminal`, Çıkış `power`.
- Boyut: ray 20 (40 kutu), menü satırı 20, alt çubuk 24, küçük işaret 16.
- Sprite kullanımı: dış dosya `<use href="/icons/ui/sprite.svg#i-house">` (aynı köken) ya da kullanılan sembolleri sayfaya satır içi göm (`scripts/build_examples.py` bunu yapar).
- Marka logoları (Google, Kick…) bu sette yok; kendi yönergeleriyle ayrıca eklenir.

### Marka ikonu (`assets/brand/`)
- Tek kaynak: `logo.svg` (yuvarlak köşeli). `logo-square.svg` tam kenar (iOS/Android/mağaza; platform köşeyi keser). `favicon.svg`, `safari-pinned-tab.svg` (tek renk), `market.svg` (gülen çanta, saydam), `turbo.svg` (şimşek; tasarımı tahmin, mevcut logoyla karşılaştır), `avatar-default.svg`.
- Renkler yalnızca `#F2B233` ve `#1A1508`. Oran, yüz, renk değiştirilmez. Küçük boyutta yazı eklenmez. Boş alan = genişliğin %25'i.
- `head-snippet.html`, `site.webmanifest`, `browserconfig.xml`: web için hazır (yolları `/icons/` varsayar; router `/!cdn` kullanıyorsa güncelle).
- **Tüm platform ikonlarını yeniden üret:** `python3 scripts/build_brand_icons.py <çıktı-klasörü>` → web favicon (ICO/PNG), apple-touch, Android (mipmap + adaptif + monokrom + Play 512), iOS AppIcon.appiconset, Windows .ico, macOS .icns, Linux hicolor, Tauri/Electron adları. Gerekir: `cairosvg`, `Pillow`.
- Android adaptif: arka plan `#F2B233`, ön plan yalnızca yüz (108 dp tuval, güvenli alan içinde). iOS/Play: opak tam kenar. macOS: 1024 tuvalde 824 gövde.


---

## 7. Entegrasyon

Bu proje React/Tailwind/shadcn **değildir**. Bileşenler vanilla HTML/CSS/JS'tir; eski "shadcn animated-hero" belgesi geçersizdir.

### Yığın
Frontend düz HTML/CSS/JS parçaları, `php frontend/rendex.php` ile birleştirilir. Backend Go (`public/` gömülü). Koruma `phalanxd` (:8079). DB MariaDB. Servisler: API 30301, online 3021, access 3031, direct 3041, cable 3051, auth 3061, uygulama 3001, router 8080.

### Dosyaları yerleştirme
1. `assets/tokens.css`, `assets/components.css`, `assets/js/ui.js` → frontend'in statik/bundled yoluna. Bileşen başına dosya kuralı: `Main/<Bileşen>/<Bileşen>.html|css|js`.
2. `assets/icons/sprite.svg` → `/icons/ui/sprite.svg` (veya sayfaya satır içi). `assets/brand/*` → `/icons/` (`head-snippet.html` içeriğini `!INDEX/index.go.html` `<head>`e ekle).
3. Hero: `assets/hero/` (HTML parçası + CSS + JS). `rendex.php`'nin dosya birleştirme sırasını koddan doğrula (tokens.css en başta).
4. Erken tema betiğini `<head>`e koy (examples'taki satır) ve `<meta name="theme-color">` ekle.
5. Derle: çıktı `frontend/build/` ve `backend/public/` altında **birebir aynı** (`build.sh` kopyalar). Windows'ta `rendex.php` sırası Linux'tan farklı olabilir: splice betikleri `D:\tmp\opencode\`. Frontend değişince `go build -o D:\tmp\opencode\topluyo-app.exe .` + yığını yeniden başlat.
6. Mevcut simge/renkleri `ICON-MAP.md` ve `tokens.css`'e göre değiştir; eski ham renkleri `lint_design.py` ile bul.

### Doğrulama
- `python3 scripts/check_contrast.py` · `python3 scripts/lint_design.py <klasör>` · `python3 scripts/build_examples.py` (örnekleri yenile).
- Gözle: 360/390/768/1280, üç tema, azaltılmış hareket, klavye ile gezinme.

### Açık sorular (kodla doğrula)
- Gövde fontu gerçekten Nunito mu? (`!INDEX/index.go.html`)
- Kullanıcı menüsü avatarı neden daire? (marka kuralı: %25 kare)
- `rendex.php` birleştirme sırası ve `/!cdn` statik yolu.
- Turbo ikonunun mevcut tasarımı. Köşe yarıçapları ve gölge değerlerinin koddaki karşılığı.
- Ay/sunucu rail'inde sunucu ikonlarının gerçek davranışı (sürükle-sırala var mı?).
