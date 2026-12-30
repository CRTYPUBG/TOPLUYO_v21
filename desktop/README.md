# Masaüstü Uygulaması (Tauri 2)

Engelsiz Meydan'ın masaüstü kabuğu: Rust + WebView2 (Tauri 2). Arayüz olarak
`App/` klasöründeki statik iskeleti gösterir (`frontendDist`), yani web ve masaüstü
aynı HTML/CSS/JS'i paylaşır.

## Geliştirme
```bat
cd desktop\src-tauri
cargo run
```

## Paketleme (kurulum dosyası)
`tauri` CLI gerekir:
```bat
cargo install tauri-cli --version "^2"
cd desktop\src-tauri
cargo tauri build
```

## Yapı
- `src-tauri/tauri.conf.json` — pencere (1280×800, min 360×640), frontendDist, ikonlar
- `src-tauri/src/main.rs` — ince `main()` (Tauri builder)
- `src-tauri/capabilities/default.json` — Tauri 2 yetki tanımı
- İkonlar: `App/app-icons/desktop/` kaynağından kopyalandı
