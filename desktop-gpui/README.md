# Masaüstü Uygulaması (GPUI)

Zed'in GPU hızlandırmalı Rust UI çerçevesi **GPUI 0.3** ile yerli masaüstü kabuk.
WebView2/WebView kullanmaz; arayüz Rust öğeleriyle çizilir (AccessKit ile erişilebilirlik).

> `desktop/` klasöründeki Tauri (WebView2) uygulaması ayrı olarak korunuyor.

## Önemli sınır
GPUI bir **yerli UI araç takımıdır**, tarayıcı motoru değildir: `http://127.0.0.1:8080/`
adresindeki HTML arayüzünü **gösteremez**. Web içeriği göstermek gerekirse Tauri/WebView2
(`desktop/`) veya Servo tabanlı bir runtime gerekir. Arayüz burada yeniden, yerli olarak yazılır.

## Çalıştırma
```bat
cd desktop-gpui
cargo run
```

## Yapı
- `src/main.rs` — `Meydan` görünümü: üst bar (marka + "Katıl"), sunucu kartları (tıklanabilir),
  seçili sunucu bilgisi, alt kullanıcı barı. Amber/mürekkep tema belirteçleri.
- Pencere: "Engelsiz Meydan", 1280×800, `TitlebarOptions` ile başlık.
- Erişilebilirlik: etkileşimli öğelerde `role(Role::Button)`, `aria_label`, `tab_stop(true)`.

## Bilinen sınırlar
- HTML/CSS/JS arayüzü bu kabukta gösterilemez (yerli UI).
- Metin girişi (arama alanı) henüz yok; GPUI'de input entity gerektirir.
- Kullanıcı verisi statiktir ("Misafir"); backend bağlantısı yok.
