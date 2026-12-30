# Rust Geçiş Planı

## Kurallar
1. Önce ölç (baseline), sonra yaz. Ölçümsüz yeniden yazma yapılmaz.
2. Big-bang yok: her adımda tek sınır (endpoint/modül) taşınır, eski sistem çalışır durumda kalır.
3. Darboğaz DB veya ağsa Rust çözmez; önce asıl nedeni düzelt.
4. Crate eklemeden önce son sürüm tarihi, indirme sayısı, lisans ve `cargo tree` ağırlığına bak. Sürümleri uydurma, `cargo add` kullan.

## Baseline (doldurulacak)
| Metrik | Şu anki Go | Hedef |
|---|---|---|
| Açılış süresi | ölçülmedi (zaten çalışır durumda) | — |
| p95 gecikme (arama endpoint'i) | ~15 ms (25 örnek, authsız /!api/group/popular, 2026-12-20) | Go'dan daha iyi veya eşit |
| RSS bellek | 18.81 MB (apis, Private Memory) | Go'dan daha iyi veya eşit |
| Eşzamanlı WebSocket bağlantı | ölçülmedi | — |

Rust release ölçümü (2026-12-21, `/servers/search`, 100 istek, MariaDB bağlı): ortalama 1.01 ms, p95 1.37 ms.
Not: Go satırı `group/popular` (daha ağır JOIN) üzerinden ölçüldüğü için birebir karşılaştırma değil, yön göstergesidir.

## Stack
| Katman | Crate |
|---|---|
| Runtime | `tokio` |
| Web | `axum` (+ ws), `tower`, `tower-http` |
| DB | `sqlx` (PostgreSQL) |
| Cache/presence | `redis` + `deadpool-redis` |
| Serileştirme | `serde`, `serde_json` |
| Hata | `thiserror` (kütüphane), `anyhow` (uygulama) |
| Güvenlik | `argon2`, `jsonwebtoken`, `secrecy`, `zeroize`, `totp-rs` |
| Log | `tracing`, `tracing-subscriber` |
| Doğrulama | `validator` |
| ID/zaman | `uuid`, `time` |
| Görsel | `image` (yalnızca sunucuda işlenecekse) |

## Kurulum
```bash
cargo add tokio --features full
cargo add axum --features ws,macros
cargo add tower tower-http --features tower-http/cors,tower-http/compression-gzip,tower-http/trace,tower-http/timeout
cargo add sqlx --features runtime-tokio,tls-rustls,postgres,uuid,time,migrate
cargo add redis --features tokio-comp,connection-manager
cargo add serde --features derive
cargo add serde_json thiserror anyhow argon2 jsonwebtoken validator secrecy dotenvy tokio-util
cargo add tracing tracing-subscriber --features tracing-subscriber/env-filter,tracing-subscriber/json
cargo add uuid --features v4,serde
cargo add time --features serde
```

## Önerilen workspace
```
crates/
  core/    # saf mantık, I/O yok
  store/   # sqlx + redis
  api/     # axum route + WebSocket
  server/  # ince main()
web/       # mevcut HTML/CSS/JS
```

## Dilimler (her biri ≤ 1 gün, ölçülebilir çıkış kriteri)
1. [ ] Baseline ölç
2. [ ] Sözleşme testi: sunucu arama endpoint'i (Go'ya karşı)
3. [ ] Rust `/servers/search` + `AppError → status kodu` (401 ≠ "bulunamadı")
4. [ ] Proxy ile sadece bu route Rust'a, ikisini karşılaştır
5. [ ] Profil API (`name_changed_at: Option<OffsetDateTime>` → JSON `null`)
6. [ ] WebSocket / presence
7. [ ] PHP ve Shell parçalarını kaldır veya taşı

## Anti-pattern'ler
- `Arc<Mutex<_>>` her yerde; async içinde bloklayan çağrı; borrow checker'ı susturmak için her şeyi clone'lamak.
- Arayüzü ilk adımda Rust'a çevirmek.
- Debug build ile hız ölçmek.
