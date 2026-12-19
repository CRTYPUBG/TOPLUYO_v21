# Mimari

> Bu dosyayı gerçek duruma göre doldurun. AI bunu doğru kabul eder; yanlış yazmayın.

## Amaç
Engelsiz Meydan: erişilebilirlik odaklı, Discord benzeri topluluk ve sohbet uygulaması.

## Tech stack (şu an)
| Katman | Teknoloji | Not |
|---|---|---|
| Frontend | JavaScript, HTML, CSS | (framework var mı? yazın) |
| Backend | Go | (router/framework: yazın) |
| Yardımcı | PHP, Shell | Küçük parçalar, ayrıntı: (yazın) |
| Veritabanı | (doldurulacak) | |
| Gerçek zamanlı | (WebSocket? doldurulacak) | |

## Hedef stack (kademeli)
Backend → Rust (`tokio`, `axum`, `sqlx`, `serde`, `tracing`). Ayrıntı: `RUST-MIGRATION.md`.

## Klasör yapısı
```
(proje ağacını buraya yapıştırın: tree -L 2 -I node_modules)
```

## Önemli akışlar
- Kimlik doğrulama: (doldurulacak)
- Mesajlaşma / WebSocket: (doldurulacak)
- Dosya yükleme (avatar, banner ≤ 110KB): (doldurulacak)
- Çevrimiçi durumu (presence): (doldurulacak)

## Tema ve UI kuralları
- Karanlık tema, CSS değişkenleri: (dosya yolu yazın)
- Ana renk: sarı/amber vurgu. i18n dosyası: (yol yazın)
