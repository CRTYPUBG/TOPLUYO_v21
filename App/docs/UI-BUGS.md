# Bilinen Arayüz Hataları — `App/` (statik iskelet)

Kök: `docs/UI-BUGS.md` (kök projeye ait). Bu dosya `App/` içindeki statik kodla ilgili hata durumlarını özetler.
Kök nedenler tahmindir; kodda doğrulanmıştır.

## A. Header "Katıl" dropdown'u — [x] düzeltildi
- Panel viewport sınırı içinde kalıyor (düğmeye göre JS konumlama, ekran dışına taşmaz).
- Arama yapılmadan "Sunucu bulunamadı" görünmüyor (<2 karakter = istem, 300 ms debounce, loading → sonuç/sonuçsuz).
- ESC + dışarı tıklama + `aria-expanded`/`aria-haspopup` senkronu var.
- Topbar mobilde sarılıyor (`flex-wrap`).
- 401 kontrolü Go API katmanında; statik kodda simulate edilemez.

## B. Sol alt kullanıcı menüsü (profil popup'ı) — [x] düzeltildi
- `#userMenuDialog` eklendi: banner 17:6 + avatar üst üste binmesi düzeltildi.
- Menü öğeleri eşit boyutta.
- ESC + dışarı tıklama + `aria-expanded`/`aria-haspopup`/`role="menu"` senkronu var.
- Kök `docs/UI-BUGS.md`'de bu popup'a ait iki hata `[x]` olarak işaretli; doğrulama bekliyor.

## C. Profil sayfası — [x] düzeltildi
- `#profilePage`: ortalanmış max-width kolon (720px).
- "Kurucusu Olduğu Sunucular" ikonlu, tıklanabilir sunucu kartları.
- Geri butonu var. Backend bağlantısı henüz yok.

## D. Ayarlar modalı ("Bilgi") — [x] düzeltildi
- Başlık "Bilgi" → "Ayarlar" (i18n).
- "Kaydet" butonu sticky footer'da (kesilmiyor).
- Zaman damgası 0/null = epoch hatası düzeltildi: "Daha önce değiştirilmedi" gösterilir (UI-BUGS D).
- `POST /!api/user/set/profile` (Go `apis` 30301, `router.js` 8080 üzerinden) `auth_session` cookie ile çağrılır; 401/422/ağ hataları yakalanır.
- `file://` üzerinden test edildiğinde cookie yoktur, bu normal.

## E. Ana sayfa içerik kırpılması — [x] düzeltildi
- `server-card` başlık/metin `overflow-wrap: break-word`, `min-width: 0` korundu.
- `backdrop-filter`/`clip-path` kullanılmıyor; `main` scroll sadece içerik içinde.
- `topbar`/`server-grid` kırpılma yok.

## Sıradaki işler
- `App/docs/PROJECT-STATE.md` ile kök `docs/PROJECT-STATE.md` senkronize etmek.
- Rust baseline ölçümü yapıldı (`RUST-MIGRATION.md`), ilk Rust dilimi tamamlandı (`crates/api/src/lib.rs`).
