# Engelsiz Meydan – AI Çalışma Kuralları

Bu dosya, projede çalışan tüm AI araçlarının (Claude Code, Cursor, Copilot, Windsurf, Cline, OpenCode, Gemini) ve iki geliştiricinin ortak kuralıdır. Yanıtları **Türkçe** ver; kod, değişken adı, komut ve crate/paket adları İngilizce kalsın.

## 1. Proje
- Discord benzeri topluluk/sohbet uygulaması: sunucular, arkadaşlar, çevrimiçi durumu, DM, profil (avatar/banner/hakkımda), ayarlar modalı, cihaz bağlama, tema.
- Arayüz dili Türkçe. Uygulama erişilebilirlik odaklıdır ("Engelsiz Meydan"): klavye, ekran okuyucu ve kontrast ikinci planda kalmaz.
- Dil dağılımı: JavaScript %60, Go %23, HTML %11, CSS %5, PHP %1, Shell <%1.
- Hedef: backend'i **kademeli** olarak Rust'a taşımak (bkz. `docs/RUST-MIGRATION.md`). Arayüz (HTML/CSS/JS) şimdilik kalır.
- Güncel durum için önce `docs/PROJECT-STATE.md`, mimari için `docs/ARCHITECTURE.md`, alınmış kararlar için `docs/DECISIONS.md` oku.

## 2. Halüsinasyon ve güvenlik kuralları (en önemli)
1. Bir dosyayı **okumadan** düzenleme. Var olduğundan emin olmadığın dosya, fonksiyon, endpoint veya paketi uydurma; ara, bulamazsan sor.
2. Bağımlılık eklemeden önce `package.json`, `go.mod`, `Cargo.toml` dosyalarına bak. Yeni bağımlılık gerekiyorsa gerekçesini yaz ve onay iste. Sürüm numarası uydurma.
3. Fast-moving kütüphanelerin API'sini ezberden yazma; resmi dokümana bak.
4. Emin olmadığın şeyi **varsayım** olarak açıkça işaretle. Tahmini kök neden ile doğrulanmış kök nedeni ayır.
5. `.env`, anahtar, token, parola, kullanıcı verisi dosyalarını okuma, loglama, commit etme. Sadece `.env.example` kullan.
6. Çalışan kodu bozma. İstenmeyen refactor yapma. Minimal diff üret.
7. Yıkıcı komut (`rm -rf`, `git reset --hard`, `DROP TABLE`, force push) çalıştırmadan önce onay iste.

## 3. Çalışma akışı
1. Görevi tek cümleyle yeniden yaz, belirsizse en fazla bir soru sor.
2. İlgili dosyaları oku, kök nedeni bul, sonra çöz.
3. Küçük ve test edilebilir adımlarla ilerle.
4. Bitirince: ne değişti, nasıl test edilir, varsayımlar. Sonra `docs/PROJECT-STATE.md` dosyasını güncelle.
5. Mimari bir karar aldıysan `docs/DECISIONS.md` dosyasına ekle (neden, elenen alternatifler).

## 4. Frontend (HTML/CSS/JS)
- Renkleri **CSS değişkenlerinden** al, sabit renk yazma. Mevcut tema değişkenlerini ve sınıf adlandırmasını koru.
- Yeni kütüphane ekleme; önce vanilla çöz.
- Açılır öğeler (dropdown, popup, modal): `position` ata elementine göre hizala, ekran dışına taşmasın, dışarı tıklama ve **ESC** ile kapansın, `aria-expanded` / `aria-haspopup` / `role` ekle, odak yönetimi yap, `z-index` katmanlarını tek yerde tanımla.
- `overflow: hidden`, `transform`, `filter`, `backdrop-filter` ata elementlerde içerik kırpabilir veya yeni stacking context açar. Bu yüzden önce ata zincirini kontrol et.
- Flex/grid çocuklarında `min-width: 0` unutma (yatay taşmanın klasik nedeni). Negatif margin ve sabit yükseklikten kaçın.
- Modallarda scroll sadece içerik alanında olsun, eylem butonları (Kaydet) sticky footer'da tam görünsün. Mobilde `100dvh` kullan.
- Scrollbar: ince ve temaya uygun (`scrollbar-width: thin`, `scrollbar-color`, `::-webkit-scrollbar`).
- Dar ekranda (≤ 644px) tek kolon, liste → detay + "Geri" düzeni.
- Boş durum, yükleniyor, hata ve "sonuç yok" durumları **ayrı** gösterilir. Arama için ~300 ms debounce.
- Test genişlikleri: 360, 644, 768, 900, 1280px+. Chrome ve Edge.
- Zaman damgası `0`/`null`/boş ise epoch (1970) olarak hesaplama; "Daha önce değiştirilmedi" gibi bir metin göster.
- Metinler i18n dosyasından gelir; sabit metin gömme.

## 5. Backend (Go, geçiş sürecinde)
- Hata yönetimini ve doğru HTTP status kodlarını koru: yetkisiz → 401, yasak → 403, yok → 404, doğrulama → 422/400. Yetkisiz yanıt "bulunamadı" gibi görünmesin.
- SQL'de parametreli sorgu kullan, input'u sınırda doğrula.
- Opsiyonel alanlar için NULL/zero-value'yu JSON'da `null` olarak dön.
- PHP ve Shell dosyalarına sadece görevle doğrudan ilgiliyse dokun.

## 6. Rust kuralları
- Big-bang yok. Bir sınırı (endpoint, modül) seç, sözleşme testi yaz, Rust'ta uygula, eski sistemle yan yana çalıştır, ölç, sonra geçir.
- Önce **baseline ölç** (p95 gecikme, RSS, açılış süresi). Ölçümsüz yeniden yazma yapma.
- Varsayılan stack: `tokio`, `axum`, `sqlx`, `serde`, `tracing`, `thiserror`/`anyhow`. Ayrıntı: `docs/RUST-MIGRATION.md`.
- Dış girdide `unwrap()` yok. `unsafe` için `// SAFETY:` yorumu ve test şart.
- CI minimumu: `cargo fmt --check`, `cargo clippy -- -D warnings`, `cargo test`, `cargo audit`.
- Benchmark'ı her zaman `--release` ile yap.

## 7. Git ve iş birliği
- Doğrudan `main`'e push yok. Dal adı: `feat/…`, `fix/…`, `chore/…`. Commit: `tip: kısa açıklama` (ör. `fix: modal kaydet butonu kesilmesi`).
- Başlamadan önce `git pull`, bitirince `PROJECT-STATE.md` güncelle, PR aç. Ayrıntı: `CONTRIBUTING.md`.
- Aynı dosyada iki kişi aynı anda çalışmasın; `PROJECT-STATE.md` içindeki "Kim ne yapıyor" tablosuna yaz.

## 8. Yanıt formatı
1. Kök neden (dosya ve satır ile)
2. Değişen kısımların diff'i
3. Test adımları
4. Varsayımlar ve emin olunmayan noktalar
