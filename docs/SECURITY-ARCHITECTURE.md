# SECURITY ARCHITECTURE

Engelsiz Meydan / Topluyo güvenlik mimarisi (7. dilim — CRTY SECURITY FORTRESS).
Bu belge **mevcut kodda doğrulanan** yapıyı anlatır; üretim altyapısında (Cloudflare,
cPanel, firewall, DNS) yapılması gereken ama bu depodan doğrulanamayan/uygulanamayan
noktalar açıkça belirtilir. İlgili belgeler:
[Tehdit Modeli](SECURITY-THREAT-MODEL.md), [Güvenlik Denetimi](SECURITY-AUDIT.md),
[Varlık Envanteri](SECURITY-ASSET-INVENTORY.md),
[Yetkilendirme](AUTHORIZATION.md), [Topluluk Yetkilendirme](COMMUNITY-AUTHORIZATION.md).

## 1. Bileşenler ve bağlantı noktaları

Yerel çalışma düzeni (`server.ps1`, `router.js`):

| Bileşen | Teknoloji | Port | Görev |
|---|---|---:|---|
| `router.js` | Node.js (stdlib) | 8080 | Ön yönlendirme + statik dosya sunumu (`/!cdn`, `/!pro`, `/`) |
| `app` | Go (`sites/app.topluyo.com/backend`) | 3001 | Rendex HTML sayfaları, statik varlıklar, SSR, CSRF çerezi |
| `apis` | Go (`sites/apis.topluyo.com/Build`) | 30301 | Ana API (`/!api`, `/!apis`, `/!upload`) |
| `online` | Go | 3021 | Çevrimiçi kullanıcı/kanal takibi (WebSocket, `/!online`) |
| `access` | Go | 3031 | Oturum/erişim ucu (`/!access`) |
| `direct` | Go | 3041 | Mesajlaşma WebSocket + `/!direct-signal` (iç sinyal) |
| `cable` | Go | 3051 | Sesli kanal WebSocket (`/!cable`) |
| `auth` | Go | 3061 | OAuth/OIDC (Google, Kick) (`/!auth`) |
| `safety-engine` | Rust (crate) | stdin/stdout | Mesaj analizi (safety-engine) |
| `phalanx-master` | Go | 8079 (opsiyonel) | L7 ters vekil / DDoS koruması |
| MariaDB | MariaDB/MySQL | 3306 | Kalıcı veri |
| `pro` | PHP/cPanel | — | Meet v2.5 abuse upload, Meet v2.8 arayüzü |

`router.js` `/!api` ve `/!apis` isteklerini `apis`e, `/!upload`u `apis`e, `/!online`,
`/!access`, `/!direct`, `/!cable`, `/!auth` isteklerini ilgili servise yönlendirir;
diğer istekler `app` (3001) tarafından karşılanır. 8080 dışındaki portlar yerel
kurulumda loopback/özel ağ dışına açılmamalıdır; üretimde bu portların public
erişimi firewall/Cloudflare ile kapatılmalıdır (operasyon adımı, bu depoda değil).

## 2. Güven sınırları

1. **İnternet / Cloudflare → origin:** TLS, WAF, DDoS ve rate limit Cloudflare
   tarafındadır; origin doğrudan erişime kapalı olmalıdır. Bu depoda Cloudflare
   yapılandırması yoktur; uygulama katmanı bu korumaya tek başına güvenmez.
2. **Tarayıcı → `app` / `router`:** HTML, statik dosya, CSP-Report-Only ve diğer
   güvenlik başlıkları `app` backend `MainPage` içinde üretilir.
3. **Tarayıcı → `apis`:** Oturum çerezleri (`auth_session` HttpOnly, `TopluyoACCESS`),
   `Authorization: Bearer`, `csrf_token` çift gönderim çerezi ve `X-CSRF-Token` başlığı.
4. **`apis` → `direct`:** `/!direct-signal` yalnızca `DIRECT_SIGNAL_SECRET` ve
   `X-Signal-Secret` sabit zamanlı karşılaştırmasıyla kabul edilir; anahtar yoksa
   uç 401 (fail-closed) döner.
5. **Servisler → MariaDB:** DSN yalnızca `MYSQL_DSN` ortam değişkeninden okunur;
   değişken yoksa servis başlamaz (fail-closed). Kod içinde gömülü DSN yoktur.
6. **`apis` → `safety-engine`:** stdin/stdout üzerinden JSON; Rust tarafı 1 MiB
   üstü girdiyi reddeder, Go tarafı ayrıca zaman aşımı uygular.
7. **`apis`/`app` → dış servisler:** ImageKit yükleme, WebPush gönderimi, Google/Kick
   OAuth token uçları; her biri zaman aşımı ve hedef doğrulamasına tabidir.
8. **PHP/cPanel → dosya sistemi:** Meet v2.5 abuse upload'ı yalnızca sınırlı boyut,
   izinli MIME/uzantı ve rastgele ad ile yazar; `.htaccess`/`php.ini` script çalıştırma
   engeli cPanel operasyon adımıdır (bu depoda değil).

## 3. Kimlik doğrulama ve oturum

- **Parola girişi:** `Route_User_Login`, IP başına `Limiter` ile sınırlanır; 2FA
  kayıtlıysa (`DATA2fa` dolu) kod olmadan parola girişi reddedilir (`2fa required`).
  2FA doğrulaması `Route_User_2FA_Verify` (5 deneme / 600 sn) ile yapılır.
- **Kayıt/doğrulama:** `Route_User_Register` (3 / 3600 sn), `Route_User_Register_Verify`
  (10 / 600 sn); kod tek kullanımlık (`claimed < 1` atomik koşulu).
- **Parola sıfırlama (`pass`):** `Route_User_Pass` 5 / 600 sn, `FOR UPDATE` kilidi,
  engelli hesap kontrolü ve tek kullanımlık kod silme ile çalışır.
- **Oturum çerezi:** `auth_session` HttpOnly + SameSite=Lax; `TopluyoACCESS` OAuth
  oturumu. `clearAuthSessionCookies` tam çıkışta iki çerezi de `MaxAge=-1` ile siler
  (karar `logoutShouldClearCookies`; hem doğrudan `/!api/user/logout` hem `/!apis`
  toplu dağıtıcısı çağırır); tek cihaz/`other`/`other_id` çıkışlarında yalnız hedef
  oturum silinir.
- **Gizli alan temizliği:** `clearPrivateSecrets` yanıtlardan `pass`, `2fa` ve
  `email_verify_code` alanlarını temizler.
- **OAuth state/nonce:** `auth` servisi `oauth_state` çerezinde nonce + dönüş host'unu
  (base64url) HttpOnly olarak saklar; callback'te hem URL `state` hem çerezdeki host
  birebir eşleşmelidir (tek kullanımlık, state host değiştirme engelli). Google
  akışında ayrıca `google_nonce` çerezi + yetki URL'inde `nonce` parametresi vardır;
  `id_token` içindeki `nonce` sabit zamanlı karşılaştırılır.
- **Google ID token:** RS256, `kid` + `kty=RSA`, `use` boş veya `sig`, `alg` boş veya
  `RS256` filtresi; `iss`, `aud`, `exp`, `sub` ve `email_verified=true` zorunludur.
- **Kick:** PKCE (`kick_verifier` tek kullanımlık, HttpOnly) ve state doğrulaması.
- **Yönlendirme güvenliği:** `safeReturnHost` yalnız bilinen/izinli host'ları kabul
  eder; OAuth hata sayfası `html.EscapeString` ve `nosniff` ile döner.

## 4. Yetkilendirme

- **Platform RBAC:** `platform_user_roles` (`member`/`moderator`/`admin`), `Is_Admin`,
  `Is_Moderator`; son admin koruması, kendini yükseltme engeli ve audit kaydı
  (`platform_role_audit`) transaction içindedir. Bkz. [AUTHORIZATION.md](AUTHORIZATION.md).
- **Topluluk RBAC:** `community_user_roles` (`admin`/`moderator`; sahiplik
  `group.owner_id`'den türetilir), `Get_Community_Role`, `Can_View/Send/Control_Channel`,
  `Can_Manage_*`, `Change_Community_Role`, `Transfer_Community_Ownership`,
  `Set_Community_Member_Restricted`; hepsi fail-closed. Bkz.
  [COMMUNITY-AUTHORIZATION.md](COMMUNITY-AUTHORIZATION.md).
- **Kanal izni:** `Func_Permission_Channel` sabit rol + özel rol birleşimi; platform
  moderatörü **artık** topluluk kanallarında otomatik yetki almaz.
- **WebSocket:** `direct` ve `online` abonelikleri `CanSubscribeChannel` /
  `CanViewGroupWS` ile; `cable` `TOPLUYO_User_Permission_IN_Channel` sabit rolleri
  tanır (`admin → 7`, `moderator → 5`, açık yasak listesi önceliklidir).
- **Dosya yükleme:** `/!upload` oturum + CSRF + `Limiter("upload")` + topluluk/yetki
  kontrolü ister; `.webp` için RIFF/WEBP magic-byte doğrulanır, `.svg` sanitize edilir.

## 5. İstek güvenliği (CSRF, CORS, başlıklar, boyut)

- **CSRF:** `app` her sayfada `csrf_token` çerezini üretir (JS okuyabilir, SameSite=Lax,
  Secure HTTPS'te). `apis` `/!apis` toplu dağıtıcısında ve `/!upload`ta
  `checkCSRF(r, api)` çalışır: `Authorization: Bearer` yoksa çerezdeki token ile
  `X-CSRF-Token` başlığı sabit zamanlı karşılaştırılır. `login`, `register`,
  `register/verify`, `pass`, `qr/get`, `qr/set`, `logout` oturum-öncesi/çıkış uçları
  olarak muaf tutulur. Frontend `Route.api` başlığı otomatik gönderir.
  **Kapsam sınırı:** tekil `/!api/<ad>` handler'ları bu kontrolü ayrıca çağırmaz;
  tarayıcılar için SameSite=Lax birincil savunmadır (bkz. denetim raporu kalan riskler).
- **CORS:** `apis` yalnızca aynı host origin'ine `Access-Control-Allow-Origin` +
  `Allow-Credentials` döner; diğer origin'ler için başlık verilmez.
- **Güvenlik başlıkları:** `apis` yanıtlarında `X-Content-Type-Options: nosniff`,
  `Referrer-Policy: no-referrer`, `X-Frame-Options: DENY`; `app` sayfalarında
  `nosniff`, `strict-origin-when-cross-origin`, `X-Frame-Options: SAMEORIGIN`,
  `Permissions-Policy` ve CSP `Content-Security-Policy-Report-Only` (henüz zorunlu
  değil); statik dosya sunumunda `nosniff` + `Referrer-Policy`.
- **Boyut/zaman aşımı:** tüm Go servislerinde `ReadHeaderTimeout 10s`,
  `IdleTimeout 120s`, `MaxHeaderBytes 1 MiB`; `safety-engine` 1 MiB girdi tavanı;
  `app` backend dış çağrılarında 5s timeout; `auth` OAuth çağrılarında 10s + 1 MiB
  okuma sınırı; ImageKit 25s; WebPush 10s + yönlendirme engeli.
- **Güvenilir proxy IP:** `apis`, `direct`, `online`, `cable` içinde
  `isTrustedProxyRemote(RemoteAddr)` loopback/özel ağ değilse `CF-Connecting-IP`,
  `X-Forwarded-For`, `X-Real-IP` başlıkları yok sayılır ve `RemoteAddr` kullanılır;
  başlık değeri geçerli IP değilse yine `RemoteAddr`e düşülür.

## 6. Tarayıcı ve Rendex güvenliği

- **XSS:** `Posts.html` yanıt önizlemesinde `DecodeHTML` sonrası `EscapeHTML`
  uygulanır; `ServersPanel.Filter` sunucu adı/nick/görsel/sayı değerlerini
  `Components.ServersPanel.Escape` ile kaçışlar ve nick'i `encodeURIComponent` ile
  URL'e koyar.
- **Tema CSS'i:** `Market_App.html` tema yükleme akışı önce onay ister; onay öncesi
  CSS uygulanmaz. `Theme.Sanitize` yorumları, ters bölü kaçışlarını, `@import`,
  `@namespace`, dış `url(...)`, `expression(`, `javascript:`/`vbscript:`,
  `-moz-binding` ve `behavior:` kullanımlarını temizler; `Theme.Apply` CSS'i
  `textContent` ile `<style>` öğesine yazar (innerHTML kullanılmaz). Profil formu
  canlı önizlemesi de `Theme.Save` üzerinden aynı sanitizer'dan geçer.
- **Uygulama iframe'i:** Kanal içi üçüncü taraf uygulama iframe'i `sandbox`
  (`allow-scripts allow-same-origin allow-forms allow-popups
  allow-popups-to-escape-sandbox allow-modals allow-downloads allow-presentation`)
  ve `referrerpolicy="origin"` ile yüklenir.
- **Statik dosya servisi (`router.js`):** nokta ile başlayan segmentler (.env, .git)
  ve MIME tablosunda olmayan uzantılar (.php vb.) 404; `realpath` ile symlink kök
  dışına çıkma engellenir; `nosniff` + `Referrer-Policy`.
- **Bundle disiplini:** `frontend/build/_views.js`, `_scripts.js` ile
  `backend/public/` kopyaları birebir aynı tutulur; `node --check` ile doğrulanır.
  `rendex.php` yalnızca CLI'dan çalışır (web'den çağrılırsa 404).

## 7. Veritabanı ve SQL

- Tüm kullanıcı girdileri prepared statement parametreleriyle bağlanır;
  `LIKE` aramalarında `escapeLike` kullanılır (`List_SearchUser`, `List_Market`,
  admin ve topluluk aramaları).
- `List_Users([]int)` ve `Can_Read_Channel_IDS` gibi dinamik `IN`/`FIND_IN_SET`
  sorguları parametreli/`SplitInt` doğrulamalıdır.
- Sayfalama üst sınırı 100000; `defer rows.Close()` hata kontrolünden sonra çağrılır.
- `Limiter` sayım+kayıt işlemini `GET_LOCK("limiter:<namespace>:<uid>", 2)` ile
  serileştirir; hata/`GET_LOCK` alınamazsa istek reddedilir (fail-closed).
- Runtime DSN'i `MYSQL_DSN` ile verilir; üretimde her servis için least-privilege DB
  kullanıcısı ayrılması operasyon adımıdır (bu depoda değil).

## 8. Secret ve yapılandırma yönetimi

- Depoda gizli değerler tutulmaz; `.gitignore` `.env`, `.env.*` (`.env.example`
  hariç), `.cloudflared-token.txt`, `sites.rar`, `.env.local` kurallarını içerir.
- Yerel `server.ps1` `.env.local` ve `sites/auth.topluyo.com/.env` dosyalarını
  ortama yükler; eksikse `MYSQL_DSN` olmadan servisler başlamaz.
- `App/.env.example` yalnızca yer tutucu değerler ve açıklama yorumları içerir;
  gerçek `JWT_SECRET`/`MYSQL_DSN` değerleri `.env` dosyasına yazılır, commit edilmez.
- `deploy.bat` staged dosyalar arasında `.env`, `.cloudflared-token.txt` veya
  `sites.rar` varsa commit/push öncesi durur.
- `phalanx-master` config dosyalarında token/secret boştur; değerler
  `PHALANX_ADMIN_TOKEN` / `PHALANX_CHALLENGE_SECRET` ortam değişkenleriyle verilir,
  yer tutucu (`change-me*`) veya 16 karakterden kısa değerler reddedilir.
- Meet v2.8 `/web/config/public.turn.json` ham gömmek yerine `json_decode` +
  `json_encode(JSON_HEX_*)` ile kaçışlanarak gömülür.

## 9. Doğrulanamayan / operasyon gerektiren noktalar

- Cloudflare WAF/rate limit/bot kuralları, origin IP allowlist (AOP/mTLS), DNS
  proxy durumu, cPanel `php.ini`, `.htaccess`, firewall ve yedek şifreleme bu
  depodan erişilemez; bunlar için [SECURITY-AUDIT.md](SECURITY-AUDIT.md) içinde
  operasyon planı vardır.
- Daha önce depoya girmiş secret'ların rotasyonu ve git geçmişi temizliği
  yapılmamıştır (kullanıcı onayı gerekir).
- CSP şu anda yalnızca `Report-Only` moddadır; zorlayıcı moda alınmadan önce
  tarayıcıda ihlal raporları toplanmalıdır.
