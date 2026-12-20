# Mimari

> Son güncelleme: 2026-12-20. Kaynak: `sites/` altındaki gerçek kod, `install/db.sql`, kökteki `router.js` / `server.ps1`. Bilinmeyen yerler "bilinmiyor" diye işaretlidir; uydurma yapılmadı.

## Amaç
Engelsiz Meydan: erişilebilirlik odaklı, Discord benzeri topluluk ve sohbet uygulaması.

## Tech stack (şu an)
| Katman | Teknoloji | Not |
|---|---|---|
| Frontend | Vanilla JavaScript, HTML, CSS | Framework yok (React/Tailwind değil). Kaynak `sites/app.topluyo.com/frontend/rendex/`; `rendex.php` derleyicisi (Blade-benzeri sözdizimi) `frontend/build/` üretir, `backend/public/` altına kopyalanır |
| Backend | Go | `sites/apis.topluyo.com` (API), `sites/app.topluyo.com/backend` (SSR + gömülü statik `embed`), `sites/auth|access|cable|direct|online.topluyo.com`. WS servisleri `gorilla/websocket` kullanır |
| Yardımcı | PHP, Shell | PHP yalnızca `rendex.php` derleyicisi; Shell `build.sh`/`rebuild.sh` (Linux yolları içerir, Windows'ta olduğu gibi çalışmaz) |
| Veritabanı | MariaDB/MySQL (3306) | `utf8mb4_unicode_ci`, 42 tablo; tanım kaynağı `install/db.sql`. `online` tablosu MEMORY engine |
| Gerçek zamanlı | WebSocket | `cable` (oda/sinyal), `direct` (hedefli dağıtım), `online` (presence). Hepsi kökteki `router.js` (8080) üzerinden WS upgrade ile proxy'lenir |
| Koruma | `phalanxd` (:8079) | `phalanx-master/` — Go stdlib-only L7 DDoS katmanı, upstream :8080. ⚠️ `server.ps1`/`server_baslat.bat` bunu başlatmaz; ayrıca çalıştırılmalı |

## Yerel portlar
| Servis | Port | Not |
|---|---|---|
| MariaDB | 3306 | `server.ps1` başlatır |
| app | 3001 | SSR + statik |
| apis | 30301 (yerel) / 3011 (üretim `install/router.json`) | Dikkat: iki değer çelişiyor, yerelde 30301 |
| online | 3021 | presence |
| access | 3031 | cookie köprüsü |
| direct | 3041 | |
| cable | 3051 | |
| auth | 3061 | Google/Kick OAuth |
| router | 8080 | `router.js`, tek giriş noktası |

## Hedef stack (kademeli)
Backend → Rust (`tokio`, `axum`, `sqlx`, `serde`, `tracing`). Ayrıntı: `RUST-MIGRATION.md`. Not: `RUST-MIGRATION.md` ve `.env.example` PostgreSQL varsayıyor; güncel sistem MariaDB/MySQL kullanıyor — Rust diliminde DB kararı ayrıca verilmelidir (bkz. `DECISIONS.md` 001).

## Klasör yapısı
```
sites/
  apis.topluyo.com/      Main/ (şablon) + Src/ (22 alan) + Build/main.go (üretim tek-dosya)
  app.topluyo.com/      frontend/rendex/ (kaynak) + build/ + backend/ (main.go, public/)
  auth.topluyo.com/      main.go (OAuth)
  access.topluyo.com/    main.go (cookie)
  cable.topluyo.com/     main.go, cable.go, user.go (WS odaları)
  direct.topluyo.com/    main.go (WS + /!direct-signal)
  online.topluyo.com/    main.go (presence)
  pro.topluyo.com/       meet/v2.5 + meet/v2.8 (statik WebRTC, backend yok)
phalanx-master/          cmd/phalanxd + internal/ (9 paket) + legacy/ (ayrı modül)
install/                 db.sql, router.json, install-db.sh, install-services.sh
Hero/                    vanilla hero bileşeni (bkz. kök ENTEGRASYON.md)
App/                     bu AI kural kiti + ikonlar (uygulama kodu değildir)
```

## Önemli akışlar
- Kimlik doğrulama: `auth` servisi Google/Kick OAuth → `session` tablosuna 1 yıllık token → `/#{"access":"…"}` yönlendirmesi → `access` servisi `.topluyo.com` alanına `TopluyoACCESS` cookie'si yazar.
- Mesajlaşma / WebSocket: Frontend `POST /!apis` ile toplu istek gönderir (yanıt zarfı bkz. `SCHEMA.md`); kanal içi sinyal `cable` WS (`!cable/!private/<channelID>`), küçük bildirimler `direct` (`!direct-signal`), WebRTC kurulumu meet sayfasında cable odası üzerinden.
- Dosya yükleme: `POST /!upload` (`apis/Src/_Utils/Upload.go`) — tip başına whitelist ve boyut limiti (banner en büyüğü, ~120 KB), yalnızca `.webp`/`.svg`, SVG `SanitizeSVG` ile temizlenir, sonuç CDN adresi döner.
- Çevrimiçi durumu (presence): `online` WS (`/!online`); ilk mesaj token, sonra `groupID,channelID`; konum `online` tablosuna yazılır, değişiklikler `$room.<channel>.<user>` yayınıyla duyurulur. Frontend ayrıca `group/online` polling yapar.
- Sayfa sunumu: `app` backend SSR'da `goja` ile `lang + _views.js` çalıştırıp sayfaları render eder (`#GoExplore`, `#GoUser`, `#GoGroup`).

## Tema ve UI kuralları
- Karanlık tema, CSS değişkenleri: `sites/app.topluyo.com/frontend/rendex/!/theme.css` (`--back` vb.)
- Ana renk: sarı/amber vurgu `#F2B233`, mürekkep `#131210` (ayrıntı: kök `DESIGN.md`)
- i18n: frontend dili `sites/app.topluyo.com/frontend/rendex/!Language/{tr,az,_.js}`; backend mesajları `sites/app.topluyo.com/frontend/language/tr.json`
- Font: Space Grotesk (`!INDEX/index.go.html`)
- Bkz. `AGENTS.md` §4 (frontend kuralları) ve kök `docs/UI-BUGS.md`.

## Bilinmeyenler
- `apis` tarafında canlıda `Build/main.go` mu `Src/`+`Main/` şablonu mu koştuğu kesin değil (DSN'ler farklı: unix socket ↔ TCP 3306).
- Üretim kurulum betiği `install/install-services.sh` içinde `auth` servisi yok; üretimde ayrıca kurulduğu varsayılıyor (doğrulanmadı).
- Rust baseline ölçümü yapılmadı (`RUST-MIGRATION.md` tablosu boş).
