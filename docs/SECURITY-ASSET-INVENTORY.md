# SECURITY ASSET INVENTORY

Engelsiz Meydan / Topluyo 7. dilim (CRTY SECURITY FORTRESS) varlık envanteri.
**Yalnızca anahtar adları ve dosya yolları listelenir; hiçbir secret değeri bu
belgeye yazılmaz.** Değerler git dışı `.env` / `.env.local` dosyalarında veya
süreç ortamındadır (bkz. §7).

İlgili belgeler: [Mimari](SECURITY-ARCHITECTURE.md),
[Tehdit Modeli](SECURITY-THREAT-MODEL.md), [Denetim](SECURITY-AUDIT.md).

## 1. Hizmetler ve portlar

| Varlık | Yol | Port / çalışma | Veri erişimi |
|---|---|---|---|
| Yerel router | `router.js` | 8080 (HTTP) | Statik dosyalar (`.storage/cdn.topluyo.com`, `sites/pro.topluyo.com`), servis proxy |
| Uygulama backend | `sites/app.topluyo.com/backend` | 3001 | `apis`e HTTP; SSR; `csrf_token` çerezi |
| Ana API | `sites/apis.topluyo.com/Build` | 30301 (`/!api`, `/!apis`, `/!upload`) | MariaDB, ImageKit, WebPush, `direct` sinyali, `safety-engine` |
| Online | `sites/online.topluyo.com` | 3021 (`/!online` WebSocket) | MariaDB (`online`, `session`, izin tabloları) |
| Access | `sites/access.topluyo.com` | 3031 (`/!access`) | Stateless; `TopluyoACCESS` çerez bayrağı |
| Direct | `sites/direct.topluyo.com` | 3041 (`/!direct`, `/!direct-signal`, WebSocket) | MariaDB, bellek içi oda |
| Cable | `sites/cable.topluyo.com` | 3051 (`/!cable` WebSocket) | MariaDB, Unix socket log |
| Auth | `sites/auth.topluyo.com` | 3061 (`/!auth/*`) | MariaDB, Google/Kick OAuth |
| Safety engine | `crates/safety-engine` | stdin/stdout | Girdi metni (1 MiB tavan) |
| Phalanx | `phalanx-master` | varsayılan devre dışı (opsiyonel) | Ters vekil / challenge |
| PHP uçları | `sites/pro.topluyo.com` | cPanel | `abuse` upload, Meet v2.8 arayüzü |
| MariaDB | yerel 3306 | — | Tüm kalıcı veri |

## 2. Veri sınıflandırması

| Sınıf | Örnekler | Saklama yeri | Koruma |
|---|---|---|---|
| **Çok gizli** (secret) | DB parolaları, OAuth client secret'ları, ImageKit private key, VAPID private key, `DIRECT_SIGNAL_SECRET`, phalanx token/secret, `.cloudflared-token.txt` | `.env`, `.env.local`, süreç ortamı, `session.vapid_private_key` (DB) | Repo dışı + gitignore; erişim yalnız sunucu/süreç |
| **Hassas kişisel** | E-posta, telefon, parola özeti (`user.pass`), 2FA sırrı (`user.2fa`), doğrulama kodları, oturum token'ları | MariaDB `user`, `session`, `token`, `pass`, `pass_user`, `reset_password`, `socket_token`, `login_qr` | Parola özeti (hash), `clearPrivateSecrets`, DB erişim kontrolü |
| **Özel içerik** | Özel kanal gönderileri, DM/mesajlar, şikâyetler (`abuse`), üyelik/roller | `post`, `message`, `abuse`, `group`, `member`, `community_user_roles`, `platform_user_roles` | RBAC + WS denetimi + audit |
| **Kişisel / profil** | Ad, nick, avatar, biyografi, sosyal bağlantılar, uygulama tanımları | `user`, `app`, `app_revision`, yüklenen dosyalar | Profil gizlilik ayarları, XSS kaçışı |
| **İç denetim** | Rol değişiklikleri, gerekçeleri | `platform_role_audit`, `community_role_audit` | Yalnız admin/moderatör API; uygulama düzeyinde salt okunur |
| **Türetilmiş / düşük** | Çevrimiçi listesi (`online`), limit sayaçları (`limit`), bildirimler | MariaDB | Hız sınırı, periyodik temizlik |
| **Yapılandırma** | `.env.example`, `server.ps1`, `router.js`, `phalanx config*.yaml` | Repo | Secret içermez (placeholder/boş) |

## 3. Veritabanı tabloları (`install/db.sql` + canlı şema)

Toplam 46 tablo:

- **Kimlik / oturum:** `user`, `session`, `token`, `socket_token`, `login_qr`,
  `pass`, `pass_user`, `reset_password`, `auth`, `email_list`
- **Topluluk / üyelik / yetki:** `group`, `member`, `group_joinlist`, `role`,
  `crew`, `team`, `platform_user_roles`, `platform_role_audit`,
  `community_user_roles`, `community_role_audit`, `badge`, `badge_log`
- **İçerik / iletişim:** `channel`, `post`, `post_log`, `post_reaction`,
  `post_seen`, `message`, `notification`, `notifications`, `mention`,
  `favorite`, `follow`, `block`, `abuse`, `nick_name_log`, `title`
- **Uygulama / market:** `app`, `app_revision`, `app_comment`, `app_library`,
  `app_type`, `library`
- **Diğer:** `limit`, `online`, `turbo_transfer_history`

Hassas kolonlar (özet): `user.pass`, `user.2fa`, `user.email`, `user.phone`,
`user.email_verify_code`, `session.token`, `session.vapid_private_key`,
`session.push_endpoint`, `token.token`, `pass_user.pass_code`,
`reset_password.password/token`, `login_qr.*`, `app_revision.webhook`.

> **Not:** `install/db.sql` şema referansıdır; canlı şemada ek kolon/tablolar
> olabilir (ör. 5/6. dilim migration'ları uygulanmıştır). Üretim veritabanı bu
> denetimde sorgulanmadı.

## 4. Çerezler, token'lar ve istemci tarafı saklama

| Ad | Yer | Amaç | Bayraklar / ömür |
|---|---|---|---|
| `auth_session` | Tarayıcı (API) | Ana oturum | HttpOnly, SameSite=Lax; çıkışta `MaxAge=-1` |
| `TopluyoACCESS` | Tarayıcı | OAuth/access oturumu | `access` servisi 30×12 gün; `EXIT` ile silinir |
| `csrf_token` | Tarayıcı (JS okur) | CSRF çift gönderim | SameSite=Lax, 1 yıl, HTTPS'te Secure; `X-CSRF-Token` ile eşleşir |
| `oauth_state` | Tarayıcı (auth) | OAuth state + dönüş host'u | HttpOnly, SameSite=Lax, 10 dk, path `/!auth/!login/` |
| `google_nonce` | Tarayıcı (auth) | Google ID token nonce | HttpOnly, SameSite=Lax, 10 dk |
| `kick_verifier` | Tarayıcı (auth) | Kick PKCE verifier | HttpOnly, SameSite=Lax, 10 dk, tek kullanımlık |
| Tema CSS | `localStorage("my_topluyo_theme")` | Kullanıcı teması | `Theme.Sanitize` sonrası `textContent` |
| Oturum token'ları | URL/DB | `access` 64/128 hex | DB'de düz metin; rotasyon yok (kalan risk) |

## 5. Gizli anahtar / ortam değişkeni adları

Yalnızca adlar; değerler yazılmadı.

| Anahtar | Kullanıldığı yer | Not |
|---|---|---|
| `MYSQL_DSN` | DB kullanan 6 Go servisi (`apis`, `app`, `online`, `direct`, `cable`, `auth`), `server.ps1`, `.env.local` | Yoksa servis başlamaz (fail-closed); `access` stateless olduğundan okumaz |
| `DIRECT_SIGNAL_SECRET` | `apis` (`Signal`), `direct` (`directSignalHandler`), `server.ps1` | Yerelde her açılışta rastgele; üretimde kalıcı |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | `sites/auth.topluyo.com` | `sites/auth.topluyo.com/.env` (gitignored) |
| `KICK_CLIENT_ID`, `KICK_CLIENT_SECRET` | `sites/auth.topluyo.com` | Aynı dosya |
| `IMAGEKIT_PUBLIC_KEY`, `IMAGEKIT_PRIVATE_KEY`, `IMAGEKIT_URL_ENDPOINT`, `IMAGEKIT_ID` | `apis` (`Upload`, `UploadToImageKit`, `IsImageKitEnabled`); auth `.env` içinde de listelenmiş | Değerler sunucuda |
| `AUTH_BASE`, `PORT` | `auth`; diğer servisler `port=` argümanı | Hassas değil |
| `UPLOAD_PATH` | `apis` (yerel CDN yedek yolu) | Varsayılan proje `.storage` altı |
| `PHALANX_ADMIN_TOKEN`, `PHALANX_CHALLENGE_SECRET` | `phalanx-master` config | YAML'da boş; placeholder/16 karakter altı reddedilir |
| `VAPID` anahtarları (private/public) | DB `session` kolonları — `VAPIDKey()` | Çerez değil, oturum başına üretilir/saklanır |
| `CLOUDFLARED_TOKEN` / `.cloudflared-token.txt` | `server.ps1` (tünel) | gitignored; değer yazılmadı |
| `App/.env.example` örnekleri | `APP_ENV`, `PORT`, `MYSQL_DSN`, `JWT_SECRET`, `MAX_BANNER_KB`, `RUST_LOG` | Yalnız placeholder |

Secret içeren / içerebilecek dosyalar (git dışı tutulmalı):
`sites/auth.topluyo.com/.env`, `.env.local`, `.cloudflared-token.txt`,
`App/.env` (varsa), `sites.rar` (tarihsel arşiv; index'ten çıkarıldı, diskte
durabilir — kalan risk).

## 6. Dış entegrasyonlar ve ağ hedefleri

| Hedef | Amaç | Kontroller |
|---|---|---|
| `accounts.google.com`, `oauth2.googleapis.com`, `www.googleapis.com/oauth2/v3/certs` | Google OAuth + ID token | 10 sn timeout, 1 MiB okuma, JWKS 1 saat cache, RS256/claim doğrulaması |
| Kick OAuth/token/userinfo | Kick girişi | PKCE, state, 10 sn timeout, HTTP durum kontrolü |
| `api.imagekit.io` | Görsel yükleme | HTTPS, 25 sn timeout, boyut tavanı, magic-byte |
| WebPush sağlayıcıları (`fcm.googleapis.com`, `updates.push.services.mozilla.com`, `web.push.apple.com`, `*.notify.windows.com`) | Push bildirimi | Kesin host allowlist, HTTPS, 10 sn timeout, redirect yok |
| `direct` (`127.0.0.1:3041`) | İç sinyal | Paylaşımlı secret, 3 sn timeout |
| `apis` (`127.0.0.1:30301`) | `app` SSR verisi | 5 sn timeout (`GetJson`) |
| MariaDB (`127.0.0.1:3306`) | Kalıcı veri | `MYSQL_DSN`, fail-closed |
| `safety-engine` (stdin/stdout) | İçerik analizi | 1 MiB tavan, Go tarafında 5 sn timeout |

## 7. Hassas dosya ve dizinler

| Yol | İçerik | Git durumu |
|---|---|---|
| `sites/auth.topluyo.com/.env` | Google/Kick/ImageKit anahtarları | `.gitignore` (takip dışı) |
| `.env.local` | `MYSQL_DSN` | `.gitignore` (takip dışı) |
| `.cloudflared-token.txt` | Cloudflare tünel token'ı | `.gitignore` (takip dışı) |
| `sites.rar` | Eski arşiv; içinde auth `.env` | Index'ten çıkarıldı; geçmişte var (kalan risk) |
| `sites/pro.topluyo.com/meet/v2.8/.../public.turn.json` | TURN yapılandırması | Sunucuda; JSON güvenli gömülür |
| `sites/pro.topluyo.com/meet/v2.5/abuse/` hedef dizini (`/web/sites/abuse.topluyo.com/meet/`) | Yüklenen abuse görselleri | Sunucu dosya sistemi |
| `.storage/cdn.topluyo.com`, yüklenen dosyalar | Kullanıcı içeriği | Yerel disk / ImageKit |
| `sites/app.topluyo.com/backend/public/_*.js`, `frontend/build/_*.js` | Üretilmiş bundle'lar | Repo (birebir eşit tutulur) |
| `.bin/*.exe`, `sites/*/*.exe` | Yerel derleme çıktıları | Takip dışı; commit'e eklenmemeli |
| `install/db.sql` | Şema (secret yok) | Repo |

## 8. Bağımlılıklar (özet)

- **Go:** `go-sql-driver/mysql`, `gorilla/websocket`, `SherClockHolmes/webpush-go`
  (JWT/VAPID), standart kütüphane; `phalanx-master` kendi paketleri.
- **Rust:** `serde`, `serde_json` (`crates/safety-engine`).
- **PHP:** yalnız standart kütüphane (`finfo`, `json_*`, `random_bytes`).
- **Node:** yalnız stdlib (`router.js`).
- Bağımlılık güvenlik taraması bu dilimde yapılmadı (kalan risk; `go vet`
  sonuçları denetim raporunda).

## 9. Envanter bakım kuralları

1. Yeni bir secret eklendiğinde yalnız adı bu belgeye ve `.env.example`'a
   (placeholder ile) eklenir; gerçek değer commit edilmez.
2. Yeni bir dış hedef eklendiğinde timeout, boyut tavanı ve hedef allowlist
   kuralı tanımlanmadan kullanılmaz.
3. Yeni bir yükleme noktası oturum + yetki + boyut/MIME doğrulaması olmadan
   eklenmez.
4. Yeni tablo/kolon hassas veri içeriyorsa §2 ve §3 güncellenir; audit
   gerektiren işlemler aynı transaction'da yazılır.
