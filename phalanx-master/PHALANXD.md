# phalanxd - L7 DDoS Koruma ve Reverse Proxy

`phalanxd`, Türkiye odaklı bir sosyal medya platformu (Topluyo) önünde çalışan,
Go ile yazılmış bir L7 DDoS koruma katmanı ve ters vekil sunucudur.
Harici bağımlılık kullanmaz: yalnızca Go standart kütüphanesi.

Eski `phalanx` daemon'ları (`collectord`, `detectord`, `viewer`, `service`)
`legacy/` altında korunmuştur; modern `phalanxd` ile birlikte derlenmezler
(`legacy/go.mod`).

## Mimari

```
Istemci
  │  (Cloudflare tuneli / yuk dengeleyici)
  ▼
┌──────────────────────────────────────────────────────┐
│ phalanxd (:8079)                                     │
│                                                      │
│ 1. Gercek IP cozumleme   → yalnizca guvenilir proxy   │
│    (CGNAT dostu)            CIDR'larindan baslik kabul│
│ 2. Beyaz liste           → dogrudan gecis             │
│ 3. Jail/ban kontrolu     → kademeli ban               │
│ 4. Bot dogrulama         → ters DNS (Googlebot vb.)  │
│ 5. Hibrit parmak izi     → IP + UA + dil + oturum     │
│ 6. Uc nokta rate limit   → shard'li token bucket      │
│ 7. Suphe puani           → azalan puan + PoW         │
│                        challenge / jail              │
│ 8. Govde ve baglanti     → MaxBytesReader, WS limiti  │
│    sinirlari                                        │
│ 9. Reverse proxy        → upstream (:8080)            │
└──────────────────────────────────────────────────────┘
  │
  ▼
Topluyo uygulamasi (app :3001, router :8080, API :30301, WS servisleri)
```

## Klasör yapısı

```
phalanx-master/
├─ cmd/phalanxd/main.go            # giriş noktası
├─ internal/
│  ├─ config/                      # mini YAML cozucu + yapılandırma
│  ├─ netutil/                     # gerçek IP çözümleme, beyaz liste
│  ├─ limiter/                     # shard'li bellek içi + minimal Redis limiter
│  ├─ guard/                       # parmak izi, puanlama, jail
│  ├─ challenge/                   # PoW challenge + imzalı çerez
│  ├─ botverify/                   # ters DNS bot doğrulama
│  ├─ metrics/                     # JSON + Prometheus metrikleri
│  ├─ admin/                       # yerel yönetim ucu
│  └─ proxy/                       # korumalı reverse proxy
├─ config.yaml                     # varsayılan yapılandırma
├─ config.docker.yaml              # Docker için upstream host.docker.internal
├─ Dockerfile / docker-compose.yml
├─ scripts/start.ps1 | start.sh
└─ legacy/                         # eski phalanx daemon'ları (ayrı modül)
```

## Öne çıkan özellikler

- **CGNAT koruması**: Yalnızca ham IP'ye göre bloklama yapılmaz; IP + User-Agent +
  dil + `Sec-CH-UA` + oturum bilgisinden hibrit parmak izi üretilir. Ban öncelikle
  parmak izine uygulanır, IP yalnızca paylaşımlı IP saldırı eşiği aşılırsa banlanır.
- **Başlık sahteciliği engeli**: `X-Forwarded-For`, `CF-Connecting-IP`,
  `True-Client-IP`, `X-Real-IP` yalnızca `trusted_proxies` içindeki CIDR'lardan
  geliyorsa dikkate alınır; upstream'e her zaman temizlenmiş gerçek IP iletilir.
- **Uç nokta bazlı politikalar**: `/login`, `/register`, `/otp` çok sıkı;
  okuma uçları yüksek burst; yazma/medya orta; WebSocket ayrı.
- **Dağıtık veya bellek içi rate limit**: `rate_limit.redis` doluysa minimal RESP
  istemcisi ile Redis kullanılır, boşsa 64 shard'lı kilit-dostu bellek içi
  token bucket + periyodik GC.
- **PoW challenge**: Şüpheli istemciye hafif bir SHA-256 proof-of-work sayfası
  gösterilir; çözüm imzalı, HttpOnly çerezle ödüllendirilir (IP + parmak izine bağlı).
- **Kademeli jail**: 1dk → 15dk → 1saat → 24saat; `reset_after` süresi dolunca sıfırlanır.
- **Kaynak koruması**: `ReadHeaderTimeout`, `ReadTimeout`, `WriteTimeout`,
  `IdleTimeout`, `MaxHeaderBytes`, `http.MaxBytesReader`, WebSocket eşzamanlı
  bağlantı sınırı.
- **Gözlemlenebilirlik**: `/metrics` (JSON) ve `/metrics/prometheus` (Prometheus
  text), anlık ban/puan görünümü, korumalı ban/beyaz liste yönetimi.

## Yapılandırma

Tüm ayarlar `config.yaml` üzerinden yönetilir (tam liste ve açıklamalar dosyada).
Önemli anahtarlar:

| Anahtar | Açıklama |
| --- | --- |
| `listen` / `upstream` | Proxy dinleme adresi ve korunacak uygulama |
| `trusted_proxies` | Gerçek IP başlıklarına güvenilecek CIDR'lar |
| `real_ip_headers` | Denenecek başlık sırası |
| `whitelist` | Hiç engellenmeyecek adres/CIDR'lar |
| `rate_limit.policies` | Yol grubu başına hız/burst/ceza |
| `rate_limit.redis` | Boşsa bellek içi limiter |
| `scoring.*` | Challenge/ban eşikleri ve puan azalma yarı ömrü |
| `challenge.*` | PoW zorluğu, çerez adı, gizli anahtar |
| `jail.levels` | Kademeli ban süreleri |
| `websocket.*` | IP başına eşzamanlı bağlantı, upgrade hızı |

## Çalıştırma

### Doğrudan (geliştirme)

Windows:
```powershell
powershell -ExecutionPolicy Bypass -File scripts\start.ps1
```
Linux/macOS:
```sh
./scripts/start.sh
```
veya:
```sh
go run ./cmd/phalanxd -config config.yaml
```

Proxy `:8079`'da dinler, `http://127.0.0.1:8080`'e yönlendirir. Topluyo arayüzü:
http://127.0.0.1:8079/

### Docker

```sh
docker compose up -d --build
docker compose logs -f phalanxd
docker compose down
```
`config.docker.yaml` içinde upstream `http://host.docker.internal:8080`'dir;
konteynerden makinedeki uygulamaya ulaşmak için `extra_hosts` tanımlıdır.

### Production (Topluyo ile)

1. Uygulama stack'i mevcut portlarında çalışsın (router :8080).
2. `phalanxd`'yi `:8079` (veya 443/80 önünde) başlatın.
3. Cloudflare tüneli / yük dengeleyicinin hedefini `localhost:8079` yapın.
4. Yönetim ucunu (`127.0.0.1:9099`) asla dışarı açmayın.

## Yönetim uçları

Varsayılan olarak `127.0.0.1:9099` üzerinde dinler. Değiştiren uçlar için
`Authorization: Bearer <admin.token>` gerekir.

```bash
# Sağlık ve metrikler
curl http://127.0.0.1:9099/health
curl http://127.0.0.1:9099/metrics
curl http://127.0.0.1:9099/metrics/prometheus

# Aktif banlar ve puanlar
curl http://127.0.0.1:9099/jail
curl http://127.0.0.1:9099/scores

# Manuel ban / unban (10 dakika)
curl -X POST -H "Authorization: Bearer change-me-local-token" \
     -d '{"key":"1.2.3.4","seconds":600}' http://127.0.0.1:9099/ban
curl -X POST -H "Authorization: Bearer change-me-local-token" \
     -d '{"key":"1.2.3.4"}' http://127.0.0.1:9099/unban

# Beyaz listeye ekle / çıkar
curl -X POST -H "Authorization: Bearer change-me-local-token" \
     -d '{"cidr":"88.255.0.0/16"}' http://127.0.0.1:9099/whitelist
curl -X DELETE -H "Authorization: Bearer change-me-local-token" \
     "http://127.0.0.1:9099/whitelist?cidr=88.255.0.0/16"
```

## Yük / saldırı testi

Kurulum:
```sh
go install github.com/rakyll/hey@latest
sudo apt-get install wrk     # veya: brew install wrk
```

Normal yük testi (proxy üzerinden):
```sh
hey -n 20000 -c 200 http://127.0.0.1:8079/
wrk -t4 -c200 -d30s http://127.0.0.1:8079/
```

Rate limit / challenge davranışını görmek için (auth ucu, sıkı politika):
```sh
hey -n 100 -c 20 -m POST \
  -H "Content-Type: application/json" \
  -d '{"email":"x@y.z","pass":"x"}' \
  http://127.0.0.1:8079/!api/user/login
```
Yanıtlarda `429`, challenge HTML'i veya `403` (ban) görülür.

Gövde sınırı testi:
```bash
head -c 2000000 /dev/zero | curl -X POST --data-binary @- http://127.0.0.1:8079/
# beklenen: 413
```

Test sırasında metrikleri izleyin:
```bash
watch -n1 "curl -s http://127.0.0.1:9099/metrics"
```

## Sınırlar

- WebSocket bağlantıları tünellendiği için bu katmanda bağlantı sayısı ve upgrade
  hızı sınırlandırılır; tek tek WS mesajlarının hızı uygulama tarafında (cable /
  online servisleri) sınırlandırılmalıdır. Mesaj seviyesinde sınır gerekirse
  phalanxd bir WS çerçeve ayrıştırıcıyla genişletilebilir.
- Redis limiter sabit pencere kullanır (token bucket için Redis Lua gerekir);
  bellek içi limiter tam token bucket'tır.
- Ters DNS bot doğrulaması yalnızca UA'sı bot iddia eden isteklerde çalışır ve
  DNS erişimi gerektirir.

## Testler

```sh
go test ./...
go vet ./...
```

Kapsam: YAML çözümleme, gerçek IP/başlık sahteciliği, token bucket, parmak izi,
puan azalması, jail kademesi, PoW doğrulama, çerez bağlama ve uçtan uca proxy
davranışları (rate limit, ban, gövde sınırı, challenge, upstream başlıkları).
