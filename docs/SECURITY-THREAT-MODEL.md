# SECURITY THREAT MODEL

Engelsiz Meydan / Topluyo — 7. dilim (CRTY SECURITY FORTRESS) tehdit modeli.
Bu belge **depodaki gerçek kod** ve yerel MariaDB üzerinde doğrulanabilen
kontrolleri esas alır; üretim altyapısı (Cloudflare, cPanel, firewall, DNS)
bu depodan denetlenemediği için ayrı bir "operasyon varsayımları" bölümünde
açıkça listelenmiştir.

İlgili belgeler: [Mimari](SECURITY-ARCHITECTURE.md),
[Denetim Raporu](SECURITY-AUDIT.md), [Varlık Envanteri](SECURITY-ASSET-INVENTORY.md),
[Yetkilendirme](AUTHORIZATION.md), [Topluluk Yetkilendirme](COMMUNITY-AUTHORIZATION.md).

## 1. Korunan varlıklar

| Varlık | Neden önemli | Birincil koruma |
|---|---|---|
| Kullanıcı hesapları (parola özeti, 2FA sırrı, oturum token'ları) | Hesap ele geçirme | Parola özeti + 2FA kapısı, HttpOnly çerez, `clearPrivateSecrets` |
| Mesajlar / özel kanal içerikleri | Gizlilik, taciz | Topluluk RBAC, WS abonelik denetimi, kanal izinleri |
| Topluluk yönetimi (roller, sahiplik) | Yetki yükseltme | `community_roles.go` fail-closed + audit + transaction |
| Platform yönetimi (admin rolleri) | Tüm sistem | `platform_roles.go`, son admin koruması, audit, CLI bootstrap |
| Dosya yüklemeleri (avatar, grup, uygulama) | Zararlı içerik dağıtımı, disk dolumu | Oturum + CSRF + hız sınırı + yetki + magic-byte |
| Secret'lar (DB DSN, OAuth client secret, ImageKit, VAPID, sinyal anahtarı) | Altyapı ele geçirme | Repo dışı `.env`, gitignore, deploy guard, fail-closed env |
| Veritabanı bütünlüğü | Silme/değiştirme, veri sızıntısı | Prepared statement, LIKE kaçışı, sayfalama tavanı, transaction |
| Tarayıcı oturumu (XSS/CSRF) | Hesap devri, eylem zorlama | Çıkış kaçışı, CSRF çift gönderim, CSP-Report-Only, SameSite |
| Hizmet sürekliliği (DoS) | Erişilebilirlik | `Limiter`, HTTP zaman aşımları/başlık tavanı, gövde tavanı, Cloudflare varsayımı |

## 2. Aktörler

| Aktör | Yetenek varsayımı |
|---|---|
| Anonim internet kullanıcısı | Kayıt/giriş uçları, herkese açık sayfalar, OAuth callback'leri |
| Normal üye (`member`) | Kendi oturumu, mesaj/şikâyet/topluluk katılımı, dosya yükleme |
| Topluluk yöneticisi/moderatörü | Bir topluluğun üye/kanal/rol yönetimi |
| Platform moderatörü | Platform moderasyon kuyruğu (topluluk yönetimi **değil**) |
| Platform admin | Rol yönetimi, audit görüntüleme |
| Kötü niyetli topluluk üyesi/yöneticisi | Diğer topluluklara veya platforma yatay/dikey geçiş denemesi |
| Dış servis / ağ saldırganı | Sahte IP başlıkları, SSRF hedefleri, DNS rebinding, yavaş istek |
| Yetkisiz yerel süreç | İç sinyal uçları, döngü portları (varsayım: aynı makine güvenilir) |

## 3. Güven sınırları ve varsayımlar

1. **Cloudflare → origin:** Üretimde origin yalnızca Cloudflare'e açık olmalı,
   TLS/WAF/DDoS/rate limit Cloudflare tarafında uygulanmalıdır. Bu depoda
   Cloudflare yapılandırması **yoktur**; uygulama, Cloudflare korumalarına
   güvenmeden kendi sınırlarını uygular.
2. **Yerel router (`router.js`) → servisler:** `server.ps1` portları yerelde
   dinletir; loopback/özel ağ dışına açılmamalıdır. `isTrustedProxyRemote`
   yalnızca bağlantı loopback/özel ağdaysa istemci IP başlıklarına güvenir.
3. **`apis` → `direct` sinyali:** Aynı makinede iki süreç; `/!direct-signal`
   `DIRECT_SIGNAL_SECRET` + `X-Signal-Secret` sabit zamanlı karşılaştırma ister,
   anahtar yoksa 401 döner (fail-closed).
4. **Servis → MariaDB:** DSN yalnızca `MYSQL_DSN` ortam değişkeninden gelir;
   yoksa servis başlamaz. Üretimde en az yetkili DB kullanıcısı operasyon
   sorumluluğudur.
5. **PHP/cPanel:** `pro.topluyo.com` ayrı barındırılır; `php.ini`, `.htaccess`,
   dosya izinleri ve `turn` yapılandırması bu depodan doğrulanamaz.
6. **Tarayıcı:** Modern, SameSite=Lax destekleyen tarayıcı varsayılır. Yine de
   CSRF savunması yalnızca SameSite'a bırakılmaz (toplu dağıtıcı ve upload'da
   çift gönderim denetimi vardır; tekil `POST /!api/*` rotaları için kapsam
   sınırı denetim raporundadır).
7. **Secret yönetimi:** Gerçek secret'lar yalnızca git dışı `.env` /
   `.env.local` dosyalarında ve süreç ortamındadır.

## 4. Tehditler ve kontroller

### T1 — Kimlik doğrulama ve oturum

| Tehdit | Kontrol (kanıt) | Kalan risk |
|---|---|---|
| 2FA açıkken kodsuz giriş | `Route_User_Login` 2FA kapısı (`main.go:10434-10438`), `TestLoginTwoFactorGate` | — |
| Parola sıfırlama kodunun tekrar kullanımı/yarış | `Route_User_Pass` `FOR UPDATE` + atomik kod silme + `Limiter(5/600)` (`main.go:10617`), `TestPassCodeSingleUse` | — |
| Kayıt doğrulama kodunun tekrar kullanımı | `Route_User_Register_Verify` `claimed < 1` koşulu + `Limiter(10/600)` (`main.go:10908`) | Ayrı yarış testi yok |
| Giriş/kayıt kaba kuvvet | `Limiter` (`main.go:8011`, `GET_LOCK` atomik, fail-closed) | Hesap kilitleme DoS; IP başına sayaç proxy arkasında doğru IP'ye bağlı |
| OAuth state fixation / dönüş host'u değiştirme | `oauth_state` HttpOnly çerez nonce + base64url(host), callback'te host eşleşmesi; `TestOAuthStateBindsHostAndIsSingleUse` (`auth/main.go:367`) | State süresi 10 dk |
| Google ID token sahteciliği / karıştırma | RS256 + `kid`, `kty/use/alg` filtresi, `iss/aud/exp/sub/email_verified/nonce`; `TestVerifyGoogleIDTokenKeyFilterAndClaims` (`auth/main.go:279`) | JWKS önbelleği 1 saat (anahtar rotasyonu gecikmesi) |
| Kick kod araya girme | PKCE `kick_verifier` HttpOnly + tek kullanımlık (`auth/main.go:555`) | — |
| Açık yönlendirme | `safeReturnHost` allowlist (`auth/main.go:144`), `TestSafeReturnHost` | — |
| OAuth hata sayfası XSS | `fail()` `html.EscapeString` + `nosniff` (`auth/main.go:684`) | — |
| Hassas alanların API yanıtında sızması | `clearPrivateSecrets` (`main.go:10196`), `TestClearPrivateSecrets` | — |
| Çıkışta çerezlerin kalması | `clearAuthSessionCookies` (`main.go:11930`) + `logoutShouldClearCookies`, hem doğrudan hem `/!apis` yolu; `TestLogoutClearsAuthCookies` + HTTP smoke | — |
| Oturum çerezi hırsızlığı | `auth_session` HttpOnly + SameSite=Lax; `TopluyoACCESS` | 1 yıllık ömür, rotasyon/idle timeout yok; token URL fragment'ında taşınıyor |
| Oturum token'ı biçim doğrulaması | `access` 64/128 hex dışını reddeder; `EXIT` `MaxAge=-1` (`access/main.go:47-80`) | Token'lar DB'de düz metin |

### T2 — Yetkilendirme

| Tehdit | Kontrol (kanıt) | Kalan risk |
|---|---|---|
| Platform moderatörünün topluluk kanallarında god-mode alması | `Func_Permission_Channel` içindeki `Is_Moderator → 7` kaldırıldı (`main.go:7803`); `TestCommunityCrossGroupAndPlatformIsolation` | — |
| Topluluklar arası yatay geçiş | `Get_Community_Role` grup bazlı; `Can_*` fonksiyonları; `TestCommunityCrossGroupAndPlatformIsolation` | — |
| Topluluk rol yükseltme / sahiplik devri yarışı | `FOR UPDATE`, hiyerarşi, audit rollback; `TestCommunityTransferConcurrent`, `TestCommunityAuditRollback` | — |
| Son admin'in kaldırılması / kendini yükseltme | `Change_Platform_Role` + `Can_Change_Platform_Role`; `TestSelfEscalationAndLastAdmin`, `TestConcurrentAdminRemoval` | — |
| WS aboneliğiyle özel kanal okuma | `direct` `CanSubscribeChannel`, `online` `CanViewGroupWS`; `TestCanSubscribeChannel` | — |
| Ses kanalında sabit rollerin tanınmaması | `cable/user.go` admin→7, moderator→5, yasak listesi öncelikli; `TestCableChannelPermissionFixedRoles` | Ses yetkisi hâlâ ayrı kopya; tam eşdeğerlik testi yalnız bilinen senaryolarda |
| Yetkisiz dosya yükleme | Oturum + CSRF + `Limiter("upload",30/60)` + topluluk yetkisi + `.webp` magic-byte (`main.go:12855`), `TestUploadRequiresAuthAndCommunityPermission` | `profile`/`banner` gibi kişisel türlerde ek topluluk kontrolü yok (kendi kullanıcısı) |
| İç sinyal ucuna yetkisiz erişim | `DIRECT_SIGNAL_SECRET` + sabit zamanlı `X-Signal-Secret`, anahtar yoksa 401 (`direct/main.go:278`), `TestDirectSignalSharedSecret` | Secret sızarsa yerel ağdan sinyal enjeksiyonu; rotasyon operasyon işi |
| İstemci `user_id` parametresiyle taklit | `/!api/permission/*` oturum kullanıcısını kullanır | Diğer uçlar için genel denetim bu dilimin kapsamı dışında kalanlar olabilir |

### T3 — Girdi işleme, XSS ve tarayıcı

| Tehdit | Kontrol (kanıt) | Kalan risk |
|---|---|---|
| Depolanmış XSS: gönderi önizlemesi | `Posts.html` `DecodeHTML` sonrası `EscapeHTML` (`Posts.html:51,338`), bundle senkronu | Otomatik DOM XSS testi yok; statik bundle doğrulaması |
| Depolanmış XSS: sunucu listesi | `Components.ServersPanel.Escape` + `encodeURIComponent` (`App.js:940-976`) | Aynı |
| Tema CSS'i ile veri sızıntısı/script | Onay öncesi uygulanmaz; `Theme.Sanitize` + `textContent` (`Decoder.js:14-45`, `Market_App.html:100`, `Form.Profile.html:238-246`) | Regex tabanlı sanitizer tam CSS parser değildir; yeni CSS vektörleri eklenebilir |
| Uygulama iframe'inin ana sayfaya erişimi | `sandbox` + `referrerpolicy="origin"` (`Channel.js:26-27`) | `allow-same-origin` + `allow-scripts` birlikte aynı kökende çalışan uygulamalar için gereklidir; barındırılan uygulama kökeni ayrık tutulmalı |
| SSR başlıklarında XSS | `PageTitle`/`PageDescription` `html.EscapeString` (`app/backend/main.go`) | — |
| PHP TURN JSON gömme XSS | `json_decode` + `json_encode(JSON_HEX_*)` (`meet/v2.8/index.php:86-89`) | Legacy v2.8'in diğer `innerHTML` kullanımları denetlenmedi |
| PHP abuse upload ile script çalıştırma | Uzantı/MIME allowlist, 5 MB, rastgele ad, `cleanId`; `htmlspecialchars` çıktı (`meet/v2.5/abuse/index.php`) | Uç PHP katmanında **kimlik doğrulamasız**; `.htaccess`/php.ini script engeli repo dışı |
| Statik dosya yol geçişi / .env sızıntısı | `router.js` dot segment + MIME allowlist + `realpath` containment + `nosniff` (`router.js:70-96`) | `.storage`/`.pro` altındaki mevcut dosya izinleri ayrıca denetlenmeli |
| `rendex.php`'nin web'den çağrılması | `php_sapi_name() !== 'cli'` → 404 (`rendex.php:6-7`) | — |

### T4 — SSRF, ağ ve kötüye kullanım

| Tehdit | Kontrol (kanıt) | Kalan risk |
|---|---|---|
| WebPush endpoint ile iç ağa istek | Yalnız HTTPS + kesin sağlayıcı host'ları (`fcm.googleapis.com`, `updates.push.services.mozilla.com`, `web.push.apple.com`, `*.notify.windows.com`); redirect izlenmez; 10 sn timeout (`main.go:7529-7600`), `TestIsValidPushEndpoint` | DNS rebinding sağlayıcı host'ları için geçerli değil (sabit sağlayıcılar) |
| URL alanları (`link`, `webhook`) ile iç hedef | `IsValidURL`: kullanıcı bilgisi yok, localhost/.local/.internal yok, özel/CGNAT/multicast/link-local/unspecified IP yok, kısa IP yok (`main.go:6059`), `TestIsValidURLBlocksPrivateTargets` | Sunucu tarafı webhook çağrısı varsa çözümleme anı DNS rebinding kontrolü ayrıca gerekir (bu depoda sunucu webhook çağrısı yok) |
| Sahte IP başlıklarıyla hız sınırı/identity atlatma | `isTrustedProxyRemote` loopback/özel ağ değilse başlıklar yok sayılır; `apis`, `direct`, `online`, `cable`; testler `TestFuncUserIPAddressTrust`, `TestDirectIPAddressTrust`, `TestOnlineIPAddressTrust`, `TestCableIPAddressTrust` | Cloudflare gerçek bağlantıyı sonlandırıyorsa origin remote loopback/özel ağ olmalı (üretim yerleşimi) |
| `Bot()`/`Signal()` çağrılarında askıda kalma | `Signal()` 3 sn timeout + `X-Signal-Secret` + 127.0.0.1; `Bot()` 5 sn timeout (`main.go:11204,12029`) | — |
| Yavaş istek / büyük başlık (DoS) | Tüm Go servislerinde `ReadHeaderTimeout 10s`, `IdleTimeout 120s`, `MaxHeaderBytes 1 MiB`; upload `MaxBytesReader 2 MiB` | Gövde tavanı tüm JSON uçlarında ayrıca yok; Cloudflare limiti varsayılır |
| Rust motoruna dev girdi | 1 MiB tavan, aşımda hata (`crates/safety-engine/src/main.rs`), `oversized_input_is_rejected` testi | — |
| Dış HTTP çağrılarında askıda kalma | `GetJson`/`mustJSON` 5 sn, OAuth 10 sn + 1 MiB, ImageKit 25 sn, WebPush 10 sn | — |

### T5 — Veritabanı ve SQL

| Tehdit | Kontrol (kanıt) | Kalan risk |
|---|---|---|
| Dinamik `IN` listesi enjeksiyonu | `List_Users([]int)` placeholder (`main.go:9929`) | — |
| `FIND_IN_SET` enjeksiyonu | `Can_Read_Channel_IDS` `FIND_IN_SET(?, ...)` (`main.go:2467`) | — |
| Kanal seçenekleri `CONCAT/REPLACE` enjeksiyonu | `Route_Channel_Options_Set` parametreli (`main.go:2865`) | — |
| `LIKE` joker enjeksiyonu | `escapeLike` (`main.go:8006`) aramalarda; `TestEscapeLike` | Tüm `LIKE` çağrılarının kapsamı testle tek tek doğrulanmadı; grep ile gözden geçirildi |
| Aşırı sayfalama ile yük | Sayfa üst sınırı 100000 (`pageSize`/limit) | Veritabanı sorgu maliyeti izleme operasyon işi |
| Bağlantı/rows sızıntısı | `defer rows.Close()` hata kontrolünden sonra | — |
| Zamanlama yarışıyla hız sınırı atlatma | `Limiter` `GET_LOCK("limiter:<ns>:<uid>", 2)` + hata fail-closed (`main.go:8011`) | `GET_LOCK` DB bağlantısı başına; bağlantı havuzu doygunluğunda 2 sn gecikme |

### T6 — Secret ve tedarik zinciri / yapılandırma

| Tehdit | Kontrol (kanıt) | Kalan risk |
|---|---|---|
| Kaynakta gömülü DSN/secret | 6 serviste `mysqlDSNFromEnv`; yoksa başlamaz; `phalanx-master` placeholder/min 16/env override (`config.go`, `placeholder_test.go`); `config*.yaml` boşaltıldı | Daha önce `sites.rar` içindeki `.env` git geçmişine girdi: **rotasyon ve geçmiş temizliği yapılmadı** |
| Secret'ların commit'lenmesi | `.gitignore` `.env`, `.env.*` (`.env.example` hariç), `.env.local`, `.cloudflared-token.txt`, `sites.rar`; `deploy.bat` staged dosya guard'ı | Guard yalnız `.bat` akışını korur; `git commit -a`/başka araçlar atlatabilir |
| `.env.example` yanlış yönlendirmesi | Yalnız placeholder; `MYSQL_DSN` yorumu ve farklı placeholder'lar | — |
| `phalanx-master` varsayılan token'ları | Boş/`change-me*`/16 karakter altı reddedilir; `TestLoadRejectsPlaceholderSecrets`, `TestValidateRejectsShortSecret`, `TestLoadProjectConfigRequiresSecretsFromEnv` | `phalanx-master` yerel varsayılan akışta devrede değil; üretimde etkinleştirilirse ters vekil güvenilir proxy zincirine eklenmeli |
| `sites.rar` dosyası diskte | Index'ten çıkarıldı (`git rm --cached`) | Çalışma dizininde hâlâ duruyor; kullanıcı onayıyla silinmeli/arşiv dışına alınmalı |

### T7 — Denetim ve yanıt

- **Audit:** platform rol değişiklikleri `platform_role_audit`, topluluk değişiklikleri
  `community_role_audit`; ikisi de aynı transaction'da yazılır (audit hatası → rollback).
- **Günlükleme:** hata durumları `log.Println` ile konsola yazılır; merkezi log/alert
  altyapısı repo dışıdır. Secret değerleri loglanmaz (DSN/log içerikleri gözden geçirildi).
- **Olay müdahalesi (operasyon):** secret rotasyonu (DB şifresi, OAuth client
  secret'ları, ImageKit anahtarları, VAPID, `DIRECT_SIGNAL_SECRET`, phalanx
  token'ları), oturum token'larının toplu iptali (`session` temizliği),
  Cloudflare erişim logu incelemesi.

## 5. Kapsam dışı ve kalan riskler (özet)

1. Üretim Cloudflare/WAF/rate limit/origin allowlist/cPanel/firewall/DNS/backup
   yapılandırmaları bu depoda yoktur ve değiştirilmedi.
2. 1 yıllık oturum + rotasyon/idle timeout yok; token'lar DB'de düz metin ve
   OAuth token'ı URL fragment'ında taşınıyor.
3. Tekil `POST /!api/<ad>` handler'ları CSRF çift gönderim kontrolünü ayrıca
   çağırmaz (yalnız toplu `/!apis` dağıtıcısı ve `/!upload` çağırır);
   SameSite=Lax birincil savunmadır. `logout` CSRF muafiyeti bilinçli tercih.
4. `login` hesap kilitleme (hesap bazlı) yerine IP başına sınır uygular; hesap
   bazlı kilit DoS riski nedeniyle eklenmedi; e-posta varlığı/timing sızabilir.
5. CSP yalnız `Report-Only`; zorlayıcı mod öncesi ihlal toplanmalı.
6. Tema CSS sanitizer regex tabanlıdır; tam CSS parser değildir.
7. `meet/v2.8` legacy kodun diğer `innerHTML` kullanımları bu dilimde denetlenmedi.
8. `meet/v2.5/abuse` PHP katmanında oturum doğrulaması yoktur; cPanel `.htaccess`
   ve `php.ini` sertleştirmesi operasyon işidir.
9. `pass_user` üreticisi (parola sıfırlama e-postası) bu depoda değildir.
10. `sites.rar` geçmişten silinmedi ve secret rotasyonu yapılmadı (kullanıcı onayı gerekir).
11. `phalanx-master` yerel varsayılan akışta etkin değil; testleri izole paket
    testleridir, uçtan uca trafik altında doğrulanmadı.
12. Yük testi/DoS testi yapılmadı (canlı altyapıya izinsiz yük bindirmemek için).
