# Veritabanı ve API Şeması

> Son güncelleme: 2026-12-20. Kaynak: `install/db.sql` (tablo tanımları) ve `sites/apis.topluyo.com/Build/main.go` (route listesi). Alan listeleri uzundur; tek doğru kaynak `install/db.sql`'dir, buraya yalnızca kritik alanlar özetlendi. Bilinmeyen alan uydurulmadı.
>
> ⚠️ Eski şablon bu dosyada `users (username, code_name, avatar, banner …)` diyordu; gerçek tabloda bu alanlar yok. Gerçek karşılıklar aşağıdadır.

## Tablolar (42 adet, `install/db.sql`)
`abuse, app, app_comment, app_library, app_revision, app_type, auth, badge, badge_log, block, channel, crew, email_list, favorite, follow, group, group_joinlist, library, limit, login_qr, member, mention, message, nick_name_log, notification, notifications, online, pass, pass_user, post, post_log, post_seen, post_reaction, reset_password, role, session, socket_token, team, title, token, turbo_transfer_history, user`

Tümü InnoDB + `utf8mb4_unicode_ci` (istisna: `online` = MEMORY).

### Kritik tablolar
| Tablo | Kritik alanlar | Not |
|---|---|---|
| `user` | `id, hash, name, nick, email, lang, image, background, about_me, kick_nick, pass, 2fa, 2fa_verify, email_verify, email_verify_code, email_verify_expire, email_verify_sent_at, last_seen, nick_name_change_time, status, badges, social_* (instagram/x/youtube/tiktok/kick/twitch/steam/github/linkedin/website), turbo, blocked, created_at` | Benzersiz: `email`, `nick`, `hash`. Eski şablondaki `username/code_name/avatar/banner/about` adları gerçekte `nick/image/background/about_me`. `email_verify_code` sha256 özeti tutar (eski düz metin kodlar geçiş için kabul edilir). `created_ip` bazı kayıtlarda `ip:port` tutar; ayırma ayrı iş |
| `group` | (bkz. `install/db.sql`) | `group_joinlist` ayrı tablo |
| `channel` | (bkz. `install/db.sql`) | Yetki alanları `cable/user.go` içinde hesaplanır |
| `member` | (bkz. `install/db.sql`) | |
| `message` | (bkz. `install/db.sql`) | ⚠️ `reply_to` alanı yok (DM mesaj menüsü işi bekliyor, bkz. kök `DEV-PLAN.md`) |
| `post` + `post_reaction` | `post.reply_to` mevcut | Gönderi tepkileri/yanıtları şemada var |
| `email_list` | `id, address, subject, body, sender, status, attempts, error, sent_at, created_at` | E-posta kuyruğu: `status` 0=kuyruk, 1=gönderildi, 2=hata; `KEY(status,id)` tüketim için. Eski `from` kolonu `sender` oldu |
| `session` | token + `vapid_*` alanları | 1 yıllık session token buradan. Yeni tokenlar 64 hex; eski 128 hex oturumlar süresi dolana kadar geçerli |
| `online` | (MEMORY engine) | presence; `online` servisi açılışta tabloyu boşaltır |

Alanların tam listesi için: `install/db.sql` (tek doğru kaynak).

## Endpoint'ler

### API deseni (`apis` servisi)
| Metot | Yol | Yetki | Not |
|---|---|---|---|
| POST | `/!api/<alan>/<eylem>` | session token | Tekli istek. Alanlar: user, group, channel, member, role, crew, post, message, market, badge, permission, friend, favorite, notification, abuse, park, team, turbo, pass, public, test |
| POST | `/!apis` | session token | Toplu: en fazla 30 istek `[{api, data}]`, cevaplar index→zarf map'i |
| GET | `/!api`, `/!api/` | — | Yalnızca API dokümantasyon sayfası (`api.html`) |
| POST | `/!upload` | session token | tip whitelist + boyut limiti, yalnızca `.webp`/`.svg` (bkz. `apis/Src/_Utils/Upload.go`) |

Örnek alan route'ları (`Build/main.go`): `group/add, del, founder, get, join, joinlist, leave, list, online, popular, set, set/home, set/permissions, set/profile, set/socials, sort`; `channel/add, del, detail, get, list, options/set, set, show, show/info, sort`; `badge/add, all, give, list`; `abuse/market, abuse/post`. Tam liste: `Build/main.go` içinde `mux.HandleFunc("/!api/…")`.

### Diğer servisler
| Metot | Yol | Servis |
|---|---|---|
| GET | `/!auth/!login/google/` + `…/callback`, `/!auth/!login/kick/` + `…/callback` | auth (3061) |
| POST | `/` (form: `access`) | access (3031) — cookie set/clear |
| WS | `/!cable/!public/<roomCODE>`, `/!cable/!private/<channelID>` | cable (3051) |
| WS | `/!direct`; GET `/!direct-signal?part=…&message=…` | direct (3041) |
| WS | `/!online` | online (3021) |

## Hata formatı (güncel)
`apis/Src/_Utils/Response.go` — tüm API yanıtları aynı zarfı kullanır:
```json
{ "status": "success | error", "data": null, "message": "", "code": "" }
```
Eski şablondaki `{ "error": "unauthorized" }` biçimi güncel değildir; Rust diliminde hata → status kodu eşlemesi tek noktada yapılacak (karar 004), ancak mevcut zarf ve HTTP davranışları sözleşme testiyle korunmalıdır.
