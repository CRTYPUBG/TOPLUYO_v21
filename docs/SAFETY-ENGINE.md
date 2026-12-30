# Safety Engine · JSON Protokolü (sürüm 1)

Rust tabanlı içerik güvenliği motoru ve Go entegrasyonu.

## Amaç ve sınırlar

`crates/safety-engine`, metni normalize eder ve moderatöre yardımcı olacak
spam/tekrar sinyalleri üretir. **Karar mercii değildir**: hiçbir hesabı
otomatik kapatmaz, ceza üretmez. Çıktı yalnızca sinyal ve 0-100 arası bir
yardımcı puandır.

Motor çökerse veya yapılandırılmamışsa ana Go uygulaması çalışmaya devam eder;
ilgili uç nokta yalnızca hata mesajı döner.

## Bileşenler

| Bileşen | Yol | Açıklama |
|---|---|---|
| Rust kütüphanesi | `crates/safety-engine/src/lib.rs` | Normalizasyon, sinyal üretimi, protokol |
| CLI | `crates/safety-engine/src/main.rs` | stdin JSON → stdout JSON |
| Go istemcisi | `sites/apis.topluyo.com/Build/safety_engine.go` | 400 ms zaman aşımı, hata toleransı |
| API ucu | `POST /!api/safety/analyze` | Giriş yapmış kullanıcılar |

## İstek (Go → Rust)

`stdin` üzerinden tek bir JSON nesnesi:

```json
{
  "version": "1",
  "text": "analiz edilecek metin",
  "config": {
    "max_links": 3,
    "max_mentions": 8,
    "max_repeated_chars": 12,
    "min_words_for_repeat": 6,
    "unique_word_ratio": 0.45,
    "max_text_chars": 10000
  }
}
```

- `version` ve `config` isteğe bağlıdır; varsayılan sürüm `"1"`dir.
- `config` verilmezse yukarıdaki varsayılanlar kullanılır.
- `max_text_chars` aşılırsa analiz reddedilir (varsayılan 10 000 karakter).

## Yanıt (Rust → Go)

Başarılı:

```json
{
  "version": "1",
  "ok": true,
  "result": {
    "version": "1",
    "score": 23,
    "flags": ["link_spam", "repeated_text"],
    "signals": [
      { "code": "link_spam", "score": 20, "detail": "4 baglanti (esik 3)" },
      { "code": "repeated_text", "score": 3, "detail": "benzersiz kelime orani 0.42 (esik 0.45)" }
    ],
    "normalized_length": 95,
    "link_count": 4,
    "mention_count": 0
  }
}
```

Hatalı:

```json
{ "version": "1", "ok": false, "error": "metin cok uzun: 10001 > 10000" }
```

CLI hatalarda bile geçerli JSON yazar ve **0** ile çıkar; böylece çağıran
süreç çıktıyı her zaman ayrıştırabilir.

## Sinyaller

| Kod | Anlam | Varsayılan eşik |
|---|---|---|
| `link_spam` | Çok sayıda bağlantı | > 3 |
| `mention_spam` | Çok sayıda `@mention` | > 8 |
| `char_flood` | Aynı karakterin uzun tekrarı | > 12 |
| `repeated_text` | Benzersiz kelime oranı düşük | < 0.45 (≥6 kelime) |
| `zero_width` | Görünmez genişliksiz karakter | her zaman +10 |
| `excessive_caps` | Harflerin %70'inden fazlası büyük | ≥12 harf |

`score`, sinyal puanlarının toplamıdır ve 100 ile sınırlıdır.

## Go entegrasyonu

- Ortam değişkeni: `SAFETY_ENGINE_BIN` (çalıştırılabilir dosya yolu).
  `server.ps1`, `crates/target/{release,debug}/safety-engine.exe` varsa bunu
  otomatik ayarlar.
- `SafetyAnalyze(text)` 400 ms zaman aşımıyla süreci çalıştırır; motor yoksa,
  zaman aşımına uğrarsa veya geçersiz JSON dönerse hata döner.
- API: `POST /!api/safety/analyze` gövdesi `{"text":"..."}`. Oturum
  gereklidir. Motor kullanılamıyorsa `safety engine unavailable` döner.
- Toplu uçta (`/!apis`) da `{"api":"/!api/safety/analyze","data":{"text":"..."}}`
  şeklinde çağrılabilir (CSRF belirteci gerekir).

## Çalıştırma ve test

```sh
# Rust testleri
cd crates && cargo test -p safety-engine

# CLI denemesi
echo '{"version":"1","text":"merhaba"}' | crates/target/debug/safety-engine.exe

# Go derleme
cd sites/apis.topluyo.com/Build && go build ./...

# API (oturum belirteci ile)
curl -H "Authorization: Bearer <token>" -H "Content-Type: application/json" \
  -d '{"text":"deneme"}' http://127.0.0.1:8080/!api/safety/analyze
```

## Sürümleme

- `version` alanı protokol sürümüdür. Desteklenmeyen sürüm `ok:false` ile
  reddedilir.
- Geriye uyumlu olmayan değişiklikte sürüm artırılır; Go istemcisi ve bu
  belge aynı commit'te güncellenir.
