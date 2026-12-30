# HANDOFF — 7. Dilim: CRTY SECURITY FORTRESS

**Tarih:** 30 Aralık 2026
**Dal:** `tasarim-gecisi`
**Son commit:** `740881f` — `guvenlik: CRTY SECURITY FORTRESS - tam yigin guvenlik denetimi ve duzeltmeleri` (origin/tasarim-gecisi'ne push edildi)
**Önceki dilim:** `9753565` — 6. dilim (topluluk RBAC v1)
**`main` durumu:** Dokunulmadı; yalnızca kullanıcı açıkça isterse ilerletilir.

Bu dosya, 7. dilimin devir teslim notudur. Secret değeri, parola veya token
içermez; yalnızca anahtar adları ve dosya yolları verilir.

---

## 1. Neler tamamlandı

- **Tam yığın güvenlik denetimi** yapıldı: Go servisleri (`apis`, `app`,
  `online`, `access`, `direct`, `cable`, `auth`), Rendex ön yüzü, PHP uçları
  (`meet/v2.5/abuse`, `meet/v2.8`), `router.js`, `server.ps1`, `deploy.bat`,
  `phalanx-master`, Rust `safety-engine`, `install/db.sql`, yapılandırma ve
  örnek dosyalar.
- **31 bulgu düzeltildi** (`SEC-7-01` … `SEC-7-31`). Öne çıkanlar:
  - Gömülü MySQL DSN'leri kaldırıldı; DB kullanan 6 Go servisi (`apis`,
    `app`, `online`, `direct`, `cable`, `auth`) yalnızca `MYSQL_DSN`
    ortam değişkeninden okur, yoksa başlamaz (fail-closed). `access` stateless.
  - `sites.rar` git index'inden çıkarıldı, `.gitignore` genişletildi,
    `deploy.bat` staged secret guard'ı eklendi.
  - `/!direct-signal` için `DIRECT_SIGNAL_SECRET` + `X-Signal-Secret`
    sabit zamanlı doğrulama (anahtar yoksa 401); `Signal()` 3 sn timeout ve
    loopback hedefi.
  - WebPush endpoint allowlist + 10 sn timeout + redirect engeli;
    `IsValidURL` CGNAT/kısa IP/localhost engelleri.
  - İstemci IP başlıklarına yalnız loopback/özel ağdaki remote için güven
    (`isTrustedProxyRemote`; `apis`, `direct`, `online`, `cable`).
  - Upload: oturum + CSRF + `Limiter("upload", 30/60)` + topluluk yetkisi +
    2 MiB gövde tavanı + `.webp` RIFF/WEBP magic-byte; `.svg` sanitize.
  - 2FA kapısı (`2fa required`), `clearPrivateSecrets`, parola sıfırlama
    `FOR UPDATE` + atomik tek kullanım + limiter, kayıt/doğrulama limiter'ları,
    `Limiter` `GET_LOCK` ile atomik ve fail-closed.
  - OAuth: `oauth_state` HttpOnly nonce + dönüş host'u bağı, Google
    `google_nonce` + RS256/JWKS/`kid`/`iss`/`aud`/`exp`/`sub`/`email_verified`,
    Kick PKCE (`kick_verifier` tek kullanımlık), `safeReturnHost`, `fail()`
    HTML kaçışı + `nosniff`; JWKS cache 1 saat.
  - `Func_Permission_Channel` içindeki platform moderatörü god-mode kaldırıldı;
    `cable` sabit topluluk rollerini tanır (`admin → 7`, `moderator → 5`,
    açık yasak listesi öncelikli).
  - XSS: `Posts.html` önizleme `EscapeHTML`, `ServersPanel.Escape` +
    `encodeURIComponent`, SSR başlık kaçışı, tema `Theme.Sanitize` +
    `textContent` + onay öncesi uygulamama, uygulama iframe'i `sandbox` +
    `referrerpolicy="origin"`, PHP TURN JSON `json_encode(JSON_HEX_*)`.
  - CSRF: `csrf_token` çerezi + `X-CSRF-Token` (`/!apis` toplu dağıtıcısı ve
    `/!upload`; Bearer istemciler ve oturum öncesi uçlar muaf). Frontend
    `Route.api` başlığı otomatik gönderir.
  - Çıkışta `auth_session` + `TopluyoACCESS` çerezlerinin silinmesi
    (`logoutShouldClearCookies` + `clearAuthSessionCookies`; hem doğrudan
    `/!api/user/logout` hem `/!apis` yolu).
  - SQL: `List_Users` placeholder, `Can_Read_Channel_IDS` `FIND_IN_SET(?)`,
    `Route_Channel_Options_Set` parametreli, `escapeLike`, sayfa üst sınırı
    100000, `rows.Close()` hata kontrolü.
  - PHP/statik: `meet/v2.5/abuse` yeniden yazıldı (MIME/boyut/rastgele ad/
    `htmlspecialchars`), `rendex.php` CLI-only, `router.js` dot segment +
    MIME allowlist + realpath containment + `nosniff`/`Referrer-Policy`.
  - Rust `safety-engine` 1 MiB girdi tavanı + aşım testi.
  - `phalanx-master` placeholder/16 karakter altı secret reddi, env override,
    boş YAML değerleri.
  - Tüm Go `http.Server`'larda `ReadHeaderTimeout 10s`, `IdleTimeout 120s`,
    `MaxHeaderBytes 1 MiB`; güvenlik başlıkları/CORS/SSR kaçışı/timeout'lar.

## 2. Dokümanlar

Yeni:
- `docs/SECURITY-AUDIT.md` — `SEC-7-01`…`31`, kalan riskler `R-01`…`R-16`,
  operasyon planı, doğrulama kayıtları (§5).
- `docs/SECURITY-THREAT-MODEL.md` — varlıklar, aktörler, güven sınırları,
  T1–T7 tehdit/kontrol tabloları.
- `docs/SECURITY-ARCHITECTURE.md` — mevcut güvenlik mimarisi.
- `docs/SECURITY-ASSET-INVENTORY.md` — servis/tablo/secret adı envanteri
  (değer yok).

Güncellenen:
- `docs/AUTHORIZATION.md` — 7. dilim güvenlik notları.
- `docs/COMMUNITY-AUTHORIZATION.md` — `cable` sabit roller, `/!direct-signal`
  secret, CSRF kapsamı, bilinen sınırlar.
- `docs/BRIEF-IMPLEMENTATION-MAP.md` — §14 dilim 7 tablosu.

## 3. Doğrulama özeti (29 Aralık 2026, final kod)

Ayrıntı ve komutlar: `docs/SECURITY-AUDIT.md` §5.

- `go build ./...`: 8/8 paket (`apis`, `app`, `online`, `access`, `direct`,
  `cable`, `auth`, `phalanx-master`) exit 0.
- `apis` tam paket testi (gerçek MariaDB scratch DB): **PASS** —
  `ok api.topluyo.com 298.789s`.
- `direct` PASS (24.182s), `online` PASS (0.165s), `auth` PASS (0.186s),
  `cable` PASS (18.046s), `phalanx-master` tüm paketler PASS.
- `cargo test -p safety-engine`: lib 10/10 + bin 2/2 PASS.
- `php -l`: 3/3 dosya temiz.
- `node --check`: 4/4 bundle OK; `frontend/build` ↔ `backend/public` hash
  eşitliği doğrulandı (`_views.js` `AB220D311B9AA506…`, `_scripts.js`
  `7F251EBFC22D33BD…`).
- Yerel HTTP smoke (`http://127.0.0.1:8080`, yeni `.bin` ikilileri):
  - `GET /` 200; `csrf_token` çerezi; CSP-Report-Only ve güvenlik başlıkları.
  - `/!apis` eksik/yanlış CSRF → `error / csrf token invalid`; doğru → `success`.
  - `/!upload` başlıksız → `csrf token invalid`.
  - Login `success` + HttpOnly `auth_session`; `/!apis` logout → iki
    `Set-Cookie` silme (`Max-Age=0`); sonraki istek `user not logined`.
  - `/!direct-signal` secret yok/yanlış → 401.
  - `/!cdn/.env`, `/!cdn/%2e%2e/.env`, `/!cdn/.git/config`,
    `/!pro/meet/v2.8/index.php`, `/!pro/meet/v2.5/abuse/index.php` → 404.
- `sites/*/*.exe` geçici build artıkları silindi; `.bin/*.exe` güncellendi.

**Yapılmayan/kanıtlanmayan:** tarayıcı DOM tabanlı XSS/tema smoke'u (Playwright
vb. altyapı yok), yük/DoS testi, `router.js` ve `Signal` timeout otomatik
birim testi, üretim altyapısı değişiklikleri.

## 4. Git durumu ve dokunulmayan kullanıcı değişiklikleri

- `740881f` commit'i `origin/tasarim-gecisi`'ne push edildi (51 dosya).
- `main` dalına dokunulmadı.
- Kullanıcının paralel (commit edilmemiş) değişiklikleri **stage edilmedi**,
  çalışma ağacında olduğu gibi bırakıldı:
  - `App/docs/PROJECT-STATE.md`, `App/docs/RUST-MIGRATION.md`
  - `crates/Cargo.lock`, `crates/api`, `crates/core`, `crates/server`,
    `crates/store`, `crates/.cargo/`, `crates/.editorconfig`, `crates/deny.toml`,
    `crates/rust-toolchain.toml` (yalnızca `crates/safety-engine/src/main.rs`
    dilim 7 kapsamındaki 1 MiB değişikliği commit'e dahil edildi)
  - `desktop/`, `desktop-gpui/`, `.github/`, `screenshots/`
  - `App/awesome-rust-main/`, `App/rust-lang-force.md`
  - `CRTY_SECURITY_FORTRESS.md`, `RUST-CALISMA-RAPORU.pdf`, `asd.txt`,
    `rs_build.bat`
- `sites.rar` commit'te index'ten silindi (`D`), ancak **diskte duruyor** ve
  **git geçmişinde** yer alıyor.

## 5. Kalan işler / operasyon planı (öncelik sırası)

1. **Secret rotasyonu (kritik, kullanıcı onayı gerekir):**
   - MariaDB kullanıcı parolaları (özellikle eski `master` ve varsa diğerleri);
     servis başına ayrı en az yetkili kullanıcı.
   - `sites/auth.topluyo.com/.env` içindeki `GOOGLE_CLIENT_SECRET`,
     `KICK_CLIENT_SECRET`, `IMAGEKIT_PRIVATE_KEY` (ve varsa public/ID).
   - Üretimde `DIRECT_SIGNAL_SECRET` kalıcı rastgele değer olarak süreç
     ortamına verilmeli (`server.ps1` yerelde her açılışta üretir).
   - `phalanx-master` kullanılacaksa `PHALANX_ADMIN_TOKEN`,
     `PHALANX_CHALLENGE_SECRET` yalnızca ortamdan.
   - DB'deki VAPID özel anahtarlarının yenilenmesi değerlendirilmeli.
2. **`sites.rar` geçmiş temizliği:**
   - Diskten kaldırma (onayla), `git log --all -- sites.rar` ile kapsam tespiti,
     `git filter-repo`/BFG ile geçmişten silme, `tasarim-gecisi` ve gerekiyorsa
     `main` için force-push koordinasyonu.
3. **Cloudflare:** origin'i yalnız Cloudflare IP'lerine açma (AOP/mTLS),
   `3001/3021/3031/3041/3051/3061/30301/8079` portlarını public erişime
   kapatma; WAF, Bot Fight/Managed Challenge, rate limit (`/!api/user/login`,
   `/register`, `/pass`, `/!auth/*`, `/!upload`, `/!online`, `/!direct`,
   `/!cable`, `/!apis`), TLS 1.2+, HSTS; CSP raporlarını topladıktan sonra
   enforce planı.
4. **cPanel/PHP:** `display_errors=Off`, `expose_php=Off`, `allow_url_fopen=Off`
   (gerekirse istisna), `open_basedir`, `disable_functions`; `abuse`/`meet`
   dizinlerinde PHP çalıştırmayı kapatma (`.htaccess`/`php.ini`); upload
   dizinini ayrı konuma taşıma; `public.turn.json` izinlerini kısıtlama.
5. **Veritabanı:** `root` yerine servis başına kullanıcı; `FILE`, `SUPER`,
   `GRANT` yok; audit tablolarında uygulama kullanıcısından `DELETE`/`UPDATE`
   kısıtı; şifreli yedek.
6. **İzleme/yanıt:** 401/403/429, CSRF reddi, `Limiter` hatası, OAuth hata
   sayfası, upload hatası, şüpheli `X-Signal-Secret` denemesi için log/alert;
   olay halinde `session` temizliğiyle tüm oturumları iptal prosedürü.
7. **Bağımlılık taraması:** Bu dilimde bağımlılık CVE taraması yapılmadı;
   GitHub, varsayılan dal (`main`) için 2 orta önem dereceli Dependabot
   uyarısı raporluyor — ayrıca incelenmeli (`main`'e dokunmadan).

## 6. Kalan riskler (özet)

Ayrıntı: `docs/SECURITY-AUDIT.md` §3 (`R-01`…`R-16`).

- **R-01 (Yüksek):** Tekil `POST /!api/<ad>` handler'ları CSRF çift gönderim
  kontrolünü çağırmıyor; yalnız `/!apis` ve `/!upload` kapsıyor.
- **R-02 (Kritik):** `sites.rar` geçmişinde secret var; rotasyon ve geçmiş
  temizliği yapılmadı.
- **R-03 (Yüksek):** 1 yıllık oturum, rotasyon/idle/absolute timeout yok;
  `session.token` DB'de düz metin; OAuth token'ı URL fragment'ında.
- **R-04 (Orta):** Login IP başına sınırlı; hesap bazlı kilit yok, e-posta
  varlığı/timing sızabilir.
- **R-05 (Orta):** CSP yalnız Report-Only.
- **R-06 (Orta):** Tema sanitizer regex tabanlı (tam CSS parser değil).
- **R-07 (Orta):** `meet/v2.8` legacy diğer `innerHTML` kullanımları
  denetlenmedi.
- **R-08 (Orta):** `meet/v2.5/abuse` PHP katmanında oturum doğrulaması yok;
  cPanel sertleştirmesi operasyon işi.
- **R-09 (Orta):** `pass_user` e-posta üreticisi depo dışı; Cloudflare/cPanel/
  firewall/DNS/yedek yapılandırmaları depo dışı.
- **R-10 (Orta):** `logout` CSRF muafiyeti ve login CSRF (giriş zorlama) riski.
- **R-11 (Orta):** `phalanx-master` yerel akışta etkin değil; uçtan uca trafik
  altında test edilmedi.
- **R-12 (Orta):** Yük/DoS testi yapılmadı; `Limiter` `GET_LOCK` 2 sn gecikmesi
  yoğun yükte kuyruk oluşturabilir.
- **R-13 (Orta):** `Signal` timeout/`cable` server ayarları için otomatik
  birim testi yok; `router.js` davranışı HTTP smoke ile doğrulandı.
- **R-14 (Düşük):** `go vet` apis'te önceden var olan uyarılar (ilgisiz).
- **R-15 (Orta):** `webhook` alanı yalnız URL doğrulamalı; sunucu tarafı çağrı
  yok, eklenirse DNS rebinding/TLS sonrası IP kontrolü gerekir.
- **R-16 (Orta):** XSS düzeltmeleri için otomatik DOM testi yok; bu dilimde
  tarayıcı DOM smoke'u koşulmadı.

## 7. Devam etmek için komutlar

```powershell
cd D:\Games\Projeler\engelsizmeydan

# Yerel yığın (MariaDB + Go servisleri + router; :8080)
cmd /c "call local_server.bat"
cmd /c "call local_stop.bat"

# Go testleri (go: C:\Program Files\Go\bin\go.exe)
cd sites\apis.topluyo.com\Build;  & "C:\Program Files\Go\bin\go.exe" test -count=1 -timeout 20m ./...
cd sites\direct.topluyo.com;      & "C:\Program Files\Go\bin\go.exe" test -count=1 ./...
cd sites\online.topluyo.com;      & "C:\Program Files\Go\bin\go.exe" test -count=1 ./...
cd sites\auth.topluyo.com;        & "C:\Program Files\Go\bin\go.exe" test -count=1 ./...
cd sites\cable.topluyo.com;       & "C:\Program Files\Go\bin\go.exe" test -count=1 ./...
cd phalanx-master;                & "C:\Program Files\Go\bin\go.exe" test -count=1 ./...
cd crates;                        cargo test -p safety-engine

# PHP / bundle
php -l sites\pro.topluyo.com\meet\v2.5\abuse\index.php
php -l sites\pro.topluyo.com\meet\v2.8\index.php
php -l sites\app.topluyo.com\frontend\rendex.php
node --check sites\app.topluyo.com\frontend\build\_views.js
node --check sites\app.topluyo.com\frontend\build\_scripts.js
node --check sites\app.topluyo.com\backend\public\_views.js
node --check sites\app.topluyo.com\backend\public\_scripts.js
```

Notlar:
- Test DB'si `root@127.0.0.1:3306` erişimi gerektirir; yoksa DB testleri
  `t.Skip` ile atlanır. `apis` testleri scratch DB'ler kullanır.
- Servisler `MYSQL_DSN` yoksa başlamaz; gerçek değerler yalnızca git dışı
  `.env.local` / `sites/auth.topluyo.com/.env` dosyalarındadır.
- `frontend/build/_*.js` ile `backend/public/_*.js` birebir eşit tutulmalıdır.
- Demo hesaplarla giriş testi yapılabilir; parola bu dosyaya yazılmaz.
- Yeni bir secret eklenirse yalnızca adı `docs/SECURITY-ASSET-INVENTORY.md` ve
  `.env.example`'a eklenir; gerçek değer commit edilmez.

## 8. Sonraki dilim için öneriler

1. R-01: tekil `/!api/<ad>` handler'larına ortak CSRF middleware'i veya tüm
   istemci çağrılarını `/!apis`'e taşıma.
2. R-03: kısa ömürlü oturum + rotasyon/idle timeout + token hash'leme.
3. R-02/§5.1: secret rotasyonu ve `sites.rar` geçmiş temizliği (onayla).
4. R-05: CSP ihlal raporlarını toplayıp enforce'a alma.
5. R-16: Playwright/benzeri DOM XSS + tema + upload smoke testleri.
6. Bağımlılık taraması ve GitHub Dependabot uyarılarının incelenmesi.
