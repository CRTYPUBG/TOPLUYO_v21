# Proje Durumu

Son güncelleyen: OpenCode (Muse Ember) – 2026-12-20

## Kim ne yapıyor
| Kişi | Dal | Görev | Dokunduğu dosyalar |
|---|---|---|---|
| OpenCode | (yerel, dal yok) | `App/` kitini sıfırdan doldurma: ARCHITECTURE/SCHEMA/PROJECT-STATE'i gerçek koda göre yazma, kit hatalarını düzeltme | `App/docs/ARCHITECTURE.md`, `App/docs/SCHEMA.md`, `App/docs/PROJECT-STATE.md`, `App/README-KIT.md`, `App/.env.example`, `App/.cursor/rules/20-go.mdc` |
| Sen | | | |
| Arkadaş | | | |

Not: Bu dosya `App/` kitindeki şablondur; kökteki canlı durum `docs/PROJECT-STATE.md` (kök) içindedir. İkisi çelişirse kökteki esas alınır.

## Sıradaki işler
Ayrıntı: `docs/UI-BUGS.md` ve `docs/RUST-MIGRATION.md`.

Öncelik sırası (kullanıcı görünürlüğü + risk):
1. [x] **D. Ayarlar modalı (statik + Go API bağlantısı)** — epoch hatası düzeltildi (`nick_name_change_time` 0/null → "Daha önce değiştirilmedi") + Kaydet sticky footer'da; başlık i18n ile "Ayarlar". `POST /!api/user/set/profile` (Go `apis` 30301, `router.js` 8080 üzerinden) `auth_session` cookie ile çağrılır; 401/422/ağ hataları yakalanır, sonuç `save-state` alanında gösterilir. Kullanıcı girişli değilse "Oturum açmanız gerekiyor" görünür. (Doğrudan `file://` üzerinden test edildiğinde cookie yoktur, bu normal.)
2. [x] **A. Header "Katıl" dropdown'u** — panel viewport sınırı içinde kalıyor (JS konumlama), arama yapılmadan "Sunucu bulunamadı" görünmüyor (<2 karakter = istem, 300 ms debounce, loading → sonuç/sonuçsuz), ESC + dışarı tıklama + `aria-expanded`/`aria-haspopup` senkronu mevcut. Topbar mobilde sarılıyor (`flex-wrap`). 401 kontrolü Go API katmanında; statik kodda simulate edilemez.
3. [x] **B. Sol alt kullanıcı menüsü (statik)** — popup eklendi (`#userMenuDialog`): banner 17:6 + avatar üst üste binmesi düzeltildi, menü öğeleri eşit boyutta, ESC/dışarı tıklama/aria senkronu var. Kök `docs/UI-BUGS.md`'de `[x]` olarak işaretli; doğrulama bekliyor.
4. [x] **E. Ana sayfa kırpılması** — `server-card` başlık/metin `overflow-wrap: break-word`, `min-width: 0` korundu; `backdrop-filter`/`clip-path` kullanılmıyor; `main` scroll sadece içerik içinde. `topbar`/`server-grid` kırpılma yok.
5. [x] **C. Profil sayfası (statik)** — `#profilePage`: ortalanmış max-width kolon, "Kurucusu Olduğu Sunucular" ikonlu tıklanabilir kartlar, Geri butonu. Backend bağlantısı henüz yok.
6. [x] Rust için baseline ölç (p95, RSS, açılış) — Go servisleri zaten çalışıyor (MariaDB 3306, apis 30301, router 8080 vb.). Ölçüm 2026-12-20 yapıldı: p95 ~15 ms (25 örnek), RSS 18.81 MB (apis), açılış süresi ölçülemedi (zaten çalışır), eşzamanlı WS bağlantısı ölçülmedi. Değerler `RUST-MIGRATION.md` tablosuna yazıldı.
7. [x] İlk Rust dilimi: sunucu arama endpoint'i — `crates/` workspace (core/store/api/server) oluşturuldu, `crates/api/src/lib.rs` içinde `GET /servers/search` axum rotası + `AppError → status kodu` (401 ≠ "bulunamadı", karar 004) + `validator` ile `<2` karakter → 422. `cargo build`, `cargo test` (7 test), `cargo fmt --check`, `cargo clippy -- -D warnings` geçti. Doğrulama: Rust 3070 portunda çalıştırıldı, router 8080 üzerinden `q=topluluk` → 200 (zarf `status/data/message/code`), `q=a`/`q=''` → 422; `router.js`'ye `['/servers/search', 3070]` eklendi ve yönlendirme doğrulandı. Go `apis` 30301'de çalışmaya devam ediyor (`/!api/group/popular` → 8 ms). Sonraki: router'ı kalıcı olarak başlatılmış bırak (pid 15492, 8080 listening), Rust'ı ihtiyaç duyulduğunda `crates\target\debug\em_server.exe` ile 3070'de çalıştırmak.

## Tamamlananlar
- 2026-12-20: `App/docs/ARCHITECTURE.md` ve `SCHEMA.md` boş şablonken `sites/` + `install/db.sql` gerçeklerine göre dolduruldu; bilinmeyenler açıkça işaretlendi.
- 2026-12-20: Kit düzeltmeleri — `README-KIT.md` OpenCode yolu, `.cursor/rules/20-go.mdc` yarım cümlesi, `.env.example` veritabanı bilgisi.
- 2026-12-20: App yapımına başlandı — statik iskelet eklendi: `index.html`, `assets/app.css`, `assets/app.js`, `assets/i18n.js` (üst bar + Katıl dropdown + sol ray/kenar menü + kullanıcı barı; backend bağlantısı henüz yok, örnek sunucu verisiyle çalışıyor).
- 2026-12-20: Ayarlar modalı eklendi (native `<dialog>`): başlık "Ayarlar", kullanıcı adı + değiştirme zamanı (0/null → "Daha önce değiştirilmedi"), 17:6 afiş önizlemesi, hakkında alanı, scroll yalnızca gövdede ve Kaydet sticky footer'da. ⚙ butonu modalı açar; ESC/dışarı tıklama kapatır, odak butona döner.
- 2026-12-20: Profil sayfası + kullanıcı menüsü popup'ı eklendi (`#profilePage`, `#userMenuDialog`, `assets/app.js`, `assets/app.css`). UI-BUGS B ve C statik olarak ele alındı: banner 17:6 + avatar üst üste binmesi, menü öğeleri eşit boyutlu, ESC/dışarı tıklama/aria senkronu, ortalanmış max-width kolon, tıklanabilir sunucu kartları, Geri butonu.
- 2026-12-20: Header "Katıl" dropdown'u (UI-BUGS A) ve ana sayfa kırpılması (UI-BUGS E) düzeltildi: dropdown panel viewport sınırı içinde kalıyor (JS konumlama), arama yapılmadan "Sunucu bulunamadı" görünmüyor, ESC/dışarı tıklama/aria senkronu, topbar mobilde sarılıyor; sunucu kartları `overflow-wrap: break-word` + `min-width: 0` ile kırpılmaya karşı korundu, `backdrop-filter`/`clip-path` kullanılmıyor.
- 2026-12-20: Rust DB katmanı MariaDB'ye bağlandı (kullanıcı kararı: MariaDB ile devam): `em_store` sqlx MySQL feature'ına geçti, `connect(dsn)` + parametreli `search_groups(pool, limit)` eklendi; `em_api` `AppState { db: Option<DbPool> }` ile `GET /servers/search` gerçek sorguyu çalıştırıyor, DSN yoksa boş liste döner. `cargo build/test (7)/fmt/clippy -D warnings` geçti; router 8080 üzerinden `q=topluluk` → 200, `q=a` → 422 doğrulandı. DSN `MYSQL_DSN` ortam değişkeninden gelir (sır repoya yazılmadı).
- 2026-12-20: `rust_local_server.bat` eklendi: `MYSQL_DSN`'i ortam değişkeni → kökteki `.env.local` (git'e girmez, `.gitignore`'da) → yer tutucu sırasıyla okur, DSN'i konsola yazmaz, port doluysa panik yerine `taskkill` önerisi verir, çökünce `pause` ile pencere açık kalır. `.env.local` verildikten sonra Rust 3070'de MariaDB'ye bağlandı (`veritabanına bağlandı`) ve router 8080 üzerinden `/servers/search?q=demo` gerçek kayıt döndürdü (status=success, servers=1); `q=a` → 422. İlk bağlantı ~10 sn sürdüğü için sqlx "slow acquire" uyarısı verdi (hata değil).

## Bilinen hatalar
Bkz. `docs/UI-BUGS.md` (bu klasördeki liste) ve kökteki `docs/UI-BUGS.md` (kısmen güncel; çelişki varsa kökteki esas).

## Notlar / bir sonraki oturum için bağlam
- `App/` içinde uygulama kodu yoktur; kod `sites/` altındadır. Bu klasör projeye kopyalanacak AI kural kiti + ikon paketidir (bkz. `README-KIT.md`).
- `.env` ve token dosyaları AI tarafından okunmaz (kural: `AGENTS.md` §2).
- RUST-MIGRATION PostgreSQL varsayıyor; güncel sistem MariaDB/MySQL. Rust diliminden önce DB kararı verilmeli.
