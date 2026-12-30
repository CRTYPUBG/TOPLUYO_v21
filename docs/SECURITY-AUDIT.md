# SECURITY AUDIT — 7. dilim (CRTY SECURITY FORTRESS)

**Kapsam:** `sites/` (Go servisleri, Rendex ön yüzü, PHP uçları), `router.js`,
`server.ps1`, `deploy.bat`, `phalanx-master`, `crates/safety-engine`,
`install/db.sql`, yapılandırma/örnek dosyalar.
**Yöntem:** Kaynak kodu incelemesi, `git diff`/grep ile veri akışı takibi,
Go unit + gerçek MariaDB scratch DB testleri, `cargo test`, PHP lint, bundle
`node --check` ve hash eşitliği, yerel HTTP smoke testleri.
**Kısıt:** Üretim veritabanı, Cloudflare, cPanel, firewall, DNS ve canlı
altyapı üzerinde değişiklik/istismar/DoS testi yapılmadı. Gerçek kullanıcı
verisi ve hesap rolleri değiştirilmedi.

**Önem:** Kritik = doğrudan altyapı/hesap devri; Yüksek = yetki yükseltme, veri
sızıntısı veya uzaktan kod/istek yönlendirme; Orta = savunma derinliği,
hizmet sürekliliği veya sınırlı etki; Düşük = sıkılaştırma.

> Tüm "Düzeltildi" bulguları çalışma ağacındadır. Bu raporun sonundaki
> **Kalan Riskler** bölümü, bu dilimde kapatılmayan veya kapsam dışı kalan
> konuları açıkça listeler; hiçbir test edilmeyen özellik "güvenli/tamam"
> sayılmamıştır.

## 1. Özet tablo

| ID | Önem | Bulgu | Durum |
|---|---|---|---|
| SEC-7-01 | Kritik | Kaynakta gömülü MySQL DSN ve git'te takipli `sites.rar` içinde `.env` secret'ları | Düzeltildi (rotasyon/geçmiş temizliği operasyon) |
| SEC-7-02 | Kritik | Kimlik doğrulamasız `/!direct-signal` iç sinyal ucu | Düzeltildi |
| SEC-7-03 | Yüksek | WebPush endpoint ile SSRF (geniş host kabulü, redirect, timeout yok) | Düzeltildi |
| SEC-7-04 | Yüksek | `IsValidURL` özel/CGNAT/kısa IP atlatmaları | Düzeltildi |
| SEC-7-05 | Yüksek | İstemci IP başlığı sahteciliği (`CF-Connecting-IP`/`XFF`/`X-Real-IP`) | Düzeltildi |
| SEC-7-06 | Yüksek | `/!upload`: oturum/hız/yetki kontrolü eksik, zayıf dosya doğrulama | Düzeltildi |
| SEC-7-07 | Yüksek | 2FA açıkken kodsuz parola girişi | Düzeltildi |
| SEC-7-08 | Yüksek | Parola sıfırlama kodu yarışı/tekrar kullanımı, hız sınırı yok | Düzeltildi |
| SEC-7-09 | Yüksek | Platform moderatörüne topluluk kanallarında god-mode (`Is_Moderator → 7`) | Düzeltildi |
| SEC-7-10 | Yüksek | Gönderi önizlemesinde depolanmış XSS (`DecodeHTML` sonrası kaçış yok) | Düzeltildi |
| SEC-7-11 | Yüksek | Sunucu listesinde depolanmış XSS | Düzeltildi |
| SEC-7-12 | Yüksek | Tema CSS'inin onaysız/`innerHTML` ile uygulanması | Düzeltildi (regex sanitizer sınırlı) |
| SEC-7-13 | Orta | Üçüncü taraf uygulama iframe'i sandbox'sız | Düzeltildi |
| SEC-7-14 | Yüksek | OAuth state host bağlaması, Google nonce, Kick PKCE eksik | Düzeltildi |
| SEC-7-15 | Yüksek | Google ID token anahtar filtresi ve claim doğrulaması eksik | Düzeltildi |
| SEC-7-16 | Orta | OAuth `fail()` XSS, açık yönlendirme, zaman aşımı/okuma sınırı yok | Düzeltildi |
| SEC-7-17 | Yüksek | Kullanıcı API yanıtlarında `pass`/`2fa`/`email_verify_code` sızması | Düzeltildi |
| SEC-7-18 | Orta | Çıkışta oturum çerezlerinin silinmemesi (toplu `/!apis` yolu dahil) | Düzeltildi |
| SEC-7-19 | Orta | `Limiter` atomik olmayan sayım (yarışla atlatma) | Düzeltildi |
| SEC-7-20 | Yüksek | `/!apis` ve `/!upload` için CSRF doğrulaması yok | Düzeltildi (tekil rotalar kalan risk) |
| SEC-7-21 | Orta | Dinamik SQL (`IN`, `FIND_IN_SET`, `CONCAT`), `LIKE` jokerleri, sayfalama tavanı | Düzeltildi |
| SEC-7-22 | Orta | `phalanx-master` varsayılan/placeholder token ve secret'lar | Düzeltildi |
| SEC-7-23 | Orta | `router.js` dotfile/MIME/symlink yol güvenliği | Düzeltildi |
| SEC-7-24 | Orta | Güvenlik başlıkları/CORS, SSR XSS, HTTP zaman aşımı ve boyut tavanları | Düzeltildi |
| SEC-7-25 | Orta | `safety-engine` sınırsız stdin belleği | Düzeltildi |
| SEC-7-26 | Orta | `meet/v2.5/abuse` serbest dosya yükleme | Düzeltildi (PHP kimlik doğrulaması hâlâ yok) |
| SEC-7-27 | Orta | `meet/v2.8` TURN JSON ham gömme; `rendex.php` web'den çalışma | Düzeltildi |
| SEC-7-28 | Orta | `access` token biçimi ve `EXIT` çerez silme | Düzeltildi |
| SEC-7-29 | Orta | `Signal`/`Bot` iç çağrılarda secret/loopback/timeout eksikliği | Düzeltildi |
| SEC-7-30 | Orta | `cable` sabit topluluk rollerini tanımıyor (yetki tutarsızlığı) | Düzeltildi |
| SEC-7-31 | Orta | `deploy.bat` secret guard yok; `.env.example` yanıltıcı placeholder'lar | Düzeltildi |

## 2. Bulgu ayrıntıları

### SEC-7-01 — Gömülü DSN ve takipli secret arşivi (Kritik)

- **Yer:** `sites/*/main.go` (6 Go servisi), `sites/apis.topluyo.com/Build/main.go:97`
  (`mysqlDSNFromEnv`), `.gitignore:1-9`, `deploy.bat:17-19`, `sites.rar`.
- **Kanıt:** Servislerde `sql.Open("mysql", "master:master@tcp(...)")` biçiminde
  gömülü DSN vardı; `sites.rar` HEAD'de takipliydi ve içinde `auth` `.env`
  dosyası (Google/Kick/ImageKit anahtarları) bulunuyordu (değerler bu raporda
  gösterilmez).
- **Saldırı koşulu:** Depoya/arşive erişen herkes DB parolasına veya OAuth/
  ImageKit secret'larına sahip olur.
- **Etki:** Veritabanı erişimi, harici servis hesaplarının kötüye kullanımı.
- **Düzeltme:** Tüm servisler DSN'i yalnızca `MYSQL_DSN` ortam değişkeninden
  okur; yoksa fail-closed başlamaz. `sites/auth.topluyo.com/.env`,
  `.env.local`, `.cloudflared-token.txt`, `sites.rar` gitignore'a eklendi;
  `sites.rar` index'ten çıkarıldı (`git rm --cached`); `deploy.bat` staged
  hassas dosya guard'ı eklendi; `server.ps1` `.env.local` ve auth `.env`
  yükler; `App/.env.example` farklı placeholder'lar ve DSN yorumu içerir.
- **Test:** `go build ./...` tüm servisler; `go test` (scratch DB `MYSQL_DSN`
  ile başlar, yoksa skip); `git status` (secret dosyaları takip dışı).
- **Not:** Secret'ların rotasyonu ve `sites.rar`'ın git geçmişinden temizlenmesi
  yapılmadı (kullanıcı onayı gerektiren operasyon; bkz. Kalan Riskler).

### SEC-7-02 — Kimlik doğrulamasız `/!direct-signal` (Kritik)

- **Yer:** `sites/direct.topluyo.com/main.go:278` (`directSignalHandler`),
  `sites/apis.topluyo.com/Build/main.go:12029` (`Signal`),
  `server.ps1:127-128`.
- **Kanıt:** `direct` `/!direct-signal` ucu gelen gövdeyi doğrulama olmadan
  yayına aktarıyordu; yalnızca ağ konumuna güveniliyordu.
- **Saldırı koşulu:** `direct` portuna erişebilen herhangi bir istemci sahte
  sinyal/broadcast gövdesi gönderir.
- **Etki:** Yetkisiz mesaj/olay enjeksiyonu, istemcilere sahte bildirim.
- **Düzeltme:** `DIRECT_SIGNAL_SECRET` ortam değişkeni ve `X-Signal-Secret`
  başlığı sabit zamanlı (`subtle.ConstantTimeCompare`) karşılaştırılır; secret
  yoksa uç 401 (fail-closed). `Signal()` yalnızca `127.0.0.1`'e, başlıkla ve
  3 sn timeout ile gider; `server.ps1` her açılışta rastgele secret üretir.
- **Test:** `TestDirectSignalSharedSecret` (`sites/direct.topluyo.com/main_test.go:121`).

### SEC-7-03 — WebPush endpoint SSRF (Yüksek)

- **Yer:** `sites/apis.topluyo.com/Build/main.go:7529` (`IsValidPushEndpoint`),
  `:7550` (`CreateFCMSubscription`), `:7577` (`Send_Notification_ToSession`).
- **Kanıt:** Endpoint yalnızca `https://` ve boş olmayan host kontrolünden
  geçiyordu; geniş `*.googleapis.com`/`*.mozilla.com`/`*.microsoft.com` gibi
  son ekler veya iç hedefler sunucudan POST tetikleyebiliyordu. `CreateFCMSubscription`
  nil dönebiliyor, çağıranlar nil kontrolü yapmadan kullanıyordu; redirect
  izleniyor ve timeout yoktu.
- **Saldırı koşulu:** Kullanıcı kendi push endpoint'ini kaydeder; sunucu
  bildirim gönderirken hazırlanan URL'ye istek atar.
- **Etki:** İç ağ servislerine SSRF, askıda kalan isteklerle kaynak tüketimi.
- **Düzeltme:** Yalnız HTTPS + kesin sağlayıcı host'ları (`fcm.googleapis.com`,
  `updates.push.services.mozilla.com`, `web.push.apple.com`,
  `*.notify.windows.com`); IP literal/userinfo/büyük uzunluk reddi; redirect
  izlemeyen 10 sn timeout'lu client; nil/err kontrolü.
- **Test:** `TestIsValidPushEndpoint` (`security_test.go:16`) — `example.googleapis.com`,
  `evil.mozilla.com`, `evil.com`, HTTP, IP, userinfo, uzun URL reddi dahil.
- **Kalan risk:** `*.notify.windows.com` alt alan adı sağlayıcı kontrolündedir;
  sağlayıcı hesabı ele geçirilirse aynı sağlayıcı üzerinden istek gider.

### SEC-7-04 — `IsValidURL` SSRF atlatmaları (Yüksek)

- **Yer:** `sites/apis.topluyo.com/Build/main.go:6059`; kullanım `:6036` (`link`)
  ve `:6039` (`webhook`).
- **Kanıt:** `http://127.0.0.1`, `http://[::1]`, `localhost`, `.internal`,
  `100.64.0.0/10` (CGNAT), multicast ve `127.1`/`0x7f.1` gibi kısa IP yazımları
  eski kontrolden geçebiliyordu.
- **Saldırı koşulu:** Uygulama kaydı/güncellemesi sırasında kötü niyetli URL.
- **Etki:** URL daha sonra sunucu/istemci tarafından çağrılırsa iç ağa istek.
- **Düzeltme:** Yalnız `http`/`https`, userinfo yok; localhost/.local/.internal
  yok; özel/loopback/link-local/multicast/unspecified/CGNAT IP yok; tek etiketli
  host ve kısa IP yazımları yok (son etiket 2+ harfli alpha TLD).
- **Test:** `TestIsValidURLBlocksPrivateTargets` (`security_test.go:59`).
- **Not:** Bu depoda `webhook` alanını sunucu tarafında çağıran bir kod yoktur;
  yalnızca URL doğrulaması yapılır. Gelecekte sunucu çağrısı eklenirse DNS
  rebinding/TLS sonrası IP kontrolü ayrıca gerekir.

### SEC-7-05 — İstemci IP başlığı sahteciliği (Yüksek)

- **Yer:** `apis/main.go:9666` (`Func_User_IP_Address`), `:9694`
  (`isTrustedProxyRemote`); `direct/main.go:527`; `online/main.go:469`;
  `cable/user.go` (`TOPLUYO_User_IP_Address`).
- **Kanıt:** `CF-Connecting-IP`, `X-Forwarded-For`, `X-Real-IP` başlıkları
  bağlantı kaynağından bağımsız kabul ediliyordu; hız sınırı, negatif hash
  kimliği ve log IP'si saldırganın seçtiği değere bağlanabiliyordu.
- **Saldırı koşulu:** Doğrudan origin'e bağlanıp her istekte farklı IP başlığı
  göndermek.
- **Etki:** IP başına hız sınırı atlatma, log/denetim bulandırma, anonim
  kullanıcı kimliği karışıklığı.
- **Düzeltme:** Başlıklara yalnızca `RemoteAddr` loopback/özel ağdaysa güvenilir;
  başlık değeri geçerli IP değilse `RemoteAddr`'e düşülür.
- **Test:** `TestFuncUserIPAddressTrust` (`security_test.go:106`),
  `TestDirectIPAddressTrust`, `TestOnlineIPAddressTrust`,
  `TestCableIPAddressTrust`.
- **Varsayım:** Üretimde Cloudflare/ters vekil bağlantısı loopback/özel ağdan
  gelmelidir; origin doğrudan public erişime kapalı olmalıdır.

### SEC-7-06 — Yetkisiz dosya yükleme (Yüksek)

- **Yer:** `sites/apis.topluyo.com/Build/main.go:12855` (`Upload`); CSRF
  `:12861`, oturum `:12866`, hız sınırı `:12871`, gövde tavanı `:12877`,
  topluluk yetkisi `:12924-12937`, `.webp` magic-byte `:13013-13015`.
- **Kanıt:** Uç yalnızca `type_code` whitelist ve uzantıya bakıyordu; oturum,
  hız sınırı ve grup yetkisi yoktu; `.webp` içeriği doğrulanmıyordu.
- **Saldırı koşulu:** Oturumsuz veya başka topluluğa ait `group_id` ile multipart
  POST; içeriği farklı bir dosyayı `.webp` uzantısıyla yükleme.
- **Etki:** Disk doldurma, başka topluluğun klasörüne dosya bırakma, zararlı
  içeriğin CDN'den servis edilmesi.
- **Düzeltme:** `POST` + CSRF + oturum + `Limiter("upload", 30/60)` +
  topluluk kapsamlı türlerde `Func_Permission_Power` yetkisi + `MaxBytesReader
  2 MiB` + `.webp` için RIFF/WEBP imzası + tür bazlı boyut tavanı.
- **Test:** `TestUploadRequiresAuthAndCommunityPermission`
  (`security_test.go:232`): oturumsuz RED, yetkisiz üye `permission denied`,
  sahip başarılı (yerel CDN yedeği), sahte `.webp` `invalid image content`.

### SEC-7-07 — 2FA kapısı atlanması (Yüksek)

- **Yer:** `sites/apis.topluyo.com/Build/main.go:10410` (`Route_User_Login`),
  `:10437` (`2fa required`); `Route_User_2FA_Verify` `:10240`.
- **Kanıt:** 2FA kayıtlı hesapta doğru parola ile doğrudan oturum açılıyordu;
  kod doğrulaması ayrı ve isteğe bağlıydı.
- **Saldırı koşulu:** Parolayı ele geçiren saldırgan 2FA kodunu atlayarak giriş.
- **Etki:** 2FA'nın tamamen etkisiz kalması.
- **Düzeltme:** `DATA2fa` doluysa kodsuz giriş `2fa required` döner; 2FA
  doğrulama `Limiter(5/600)` ile sınırlanır; kayıt/doğrulama uçlarına ayrı
  hız sınırları (`3/3600`, `10/600`) ve atomik kod tüketimi eklendi.
- **Test:** `TestLoginTwoFactorGate` (`auth_security_test.go:60`).

### SEC-7-08 — Parola sıfırlama kodu yarışı / tekrar kullanımı (Yüksek)

- **Yer:** `sites/apis.topluyo.com/Build/main.go:10617` (`Route_User_Pass`).
- **Kanıt:** Kod doğrulama ile silme arasında kilit yoktu; aynı kod eşzamanlı
  iki istekte kullanılabiliyor, engelli hesap kontrolü ve hız sınırı yoktu.
- **Saldırı koşulu:** Aynı sıfırlama kodunu paralel isteklerle iki kez kullanma
  veya kaba kuvvetle kod deneme.
- **Etki:** Tek kullanımlık kodun yeniden kullanımı, hesap ele geçirme.
- **Düzeltme:** Transaction içinde `SELECT ... FOR UPDATE`, engelli hesap
  kontrolü, `Limiter(5/600)`, atomik `DELETE ... WHERE` ve etkilenen satır
  sayısı kontrolü.
- **Test:** `TestPassCodeSingleUse` (`auth_security_test.go:138`).

### SEC-7-09 — Topluluk kanalında platform moderatörü god-mode (Yüksek)

- **Yer:** `sites/apis.topluyo.com/Build/main.go:7803`
  (`Func_Permission_Channel`).
- **Kanıt:** `Is_Moderator(user_id)` true ise fonksiyon 7 döndürüyordu; platform
  moderatörü her topluluğun özel kanalında tam yetki alıyordu (6. dilimde
  `Func_Permission_Power` kaldırılmışken kanal fonksiyonunda kalmıştı).
- **Saldırı koşulu:** Platform moderatörü rolündeki kullanıcının ilgisiz bir
  topluluğun özel kanalına erişmesi.
- **Etki:** Topluluk izolasyonunun ve özel kanal gizliliğinin ihlali.
- **Düzeltme:** Erken dönüş kaldırıldı; yetki yalnız topluluk sahibi/admin/
  moderator sabit rolü, özel roller ve açık yasak listesiyle hesaplanır.
- **Test:** `TestCommunityCrossGroupAndPlatformIsolation`,
  `TestCommunityChannelPermissions` (`community_roles_test.go`).

### SEC-7-10 — Gönderi önizlemesinde depolanmış XSS (Yüksek)

- **Yer:** `sites/app.topluyo.com/frontend/rendex/Main/Channel.Home/Posts.html:51`,
  `EscapeHTML` tanımı `:338`; bundle `_views.js`.
- **Kanıt:** Alıntılanan gönderi metni `DecodeHTML(...)` sonucu doğrudan
  şablona yazılıyordu; kullanıcı metnindeki HTML çalıştırılabilirdi.
- **Saldırı koşulu:** Saldırganın zararlı HTML içeren bir gönderi yazıp başka
  bir kullanıcının onu alıntılamasını sağlaması.
- **Etki:** Mağdur oturumuyla eylem (oturum çerezi HttpOnly olsa da API
  çağrıları), veri sızıntısı.
- **Düzeltme:** `DecodeHTML` sonrası `EscapeHTML` uygulanır; bundle'lar
  (`frontend/build` + `backend/public`) senkronlandı.
- **Test:** `node --check` (4 bundle), hash eşitliği, bundle içinde
  `EscapeHTML` çağrısının doğrulanması. Otomatik DOM XSS testi yoktur (bkz.
  Kalan Riskler).

### SEC-7-11 — Sunucu listesinde depolanmış XSS (Yüksek)

- **Yer:** `sites/app.topluyo.com/frontend/rendex/App.js:940`
  (`Components.ServersPanel.Escape`), kullanım `:973-976`.
- **Kanıt:** Sunucu adı/nick/görsel alanları `innerHTML` ile kaçışsız
  birleştiriliyor, nick URL'e `encodeURIComponent` olmadan giriyordu.
- **Saldırı koşulu:** Kullanıcının sunucu adını `<img onerror=...>` gibi
  değerlerle ayarlaması; başka kullanıcının listeyi açması.
- **Etki:** Depolanmış XSS.
- **Düzeltme:** Tüm alanlar `Escape` ile kaçışlanır; nick `encodeURIComponent`
  ile URL parçasına yazılır.
- **Test:** `node --check`, bundle hash eşitliği, statik inceleme.

### SEC-7-12 — Tema CSS'inin güvensiz uygulanması (Yüksek)

- **Yer:** `sites/app.topluyo.com/frontend/rendex/Decoder.js:14-45`
  (`Theme.Sanitize/Apply/Save`), `Market/Market_App.html:100`,
  `Header/ContextMenuUserProfile/Form.Profile.html:238,246`.
- **Kanıt:** Tema CSS'i kullanıcı onayından önce uygulanıyor ve `<style>`
  içeriğine `innerHTML` ile yazılıyordu; `@import`, dış `url(...)`,
  `expression()` gibi vektörler engellenmiyordu.
- **Saldırı koşulu:** Saldırganın tema CSS'ine dış URL/script vektörü koyması
  veya kurbanın onaylamadan önce yüklemesi.
- **Etki:** Veri sızıntısı, CSS tabanlı içerik sahteciliği.
- **Düzeltme:** Onay öncesi CSS uygulanmaz; `Theme.Sanitize` yorumları, ters
  bölü kaçışlarını (tamamen silme), `@import`/`@namespace`, dış `url(...)`,
  `javascript:`/`vbscript:`, `expression()`, `behavior:`, `-moz-binding`
  temizler; `Theme.Apply` `textContent` kullanır; profil canlı önizlemesi ve
  init aynı yoldan geçer.
- **Test:** `node --check` + bundle hash eşitliği + statik doğrulama.
- **Not:** Regex tabanlı sanitizer tam CSS parser değildir; kalan risk.

### SEC-7-13 — Sandbox'sız üçüncü taraf uygulama iframe'i (Orta)

- **Yer:** `sites/app.topluyo.com/frontend/rendex/Main/Channel.Home/Channel.js:26-27`.
- **Kanıt:** Uygulama iframe'i `sandbox` ve `referrerpolicy` olmadan
  yükleniyordu.
- **Saldırı koşulu:** Kötü niyetli uygulama kodu üst pencereye/çerezlere
  erişmeye çalışır.
- **Etki:** Aynı kökende oturum/veri erişimi, referrer sızıntısı.
- **Düzeltme:** `sandbox="allow-scripts allow-same-origin allow-forms
  allow-popups allow-popups-to-escape-sandbox allow-modals allow-downloads
  allow-presentation"` + `referrerpolicy="origin"`.
- **Test:** Statik/bundle doğrulama. Not: `allow-scripts` + `allow-same-origin`
  birlikte gereklidir; uygulamalar ayrı origin'de barındırılmalıdır.

### SEC-7-14 — OAuth state/nonce/PKCE eksiklikleri (Yüksek)

- **Yer:** `sites/auth.topluyo.com/main.go:367-425` (state + Google nonce),
  `:541-590` (Kick PKCE).
- **Kanıt:** State çerezi host'a bağlı değildi; Google akışında `nonce` yoktu;
  Kick akışında PKCE `code_verifier` yoktu.
- **Saldırı koşulu:** Saldırganın kendi OAuth kodunu kurbanın oturumuna
  bağlaması (login CSRF/hesap karıştırma) veya dönüş host'unu değiştirmesi.
- **Etki:** Hesap ele geçirme/karıştırma.
- **Düzeltme:** `oauth_state` HttpOnly çerezde `<nonce>.<base64url(host)>`;
  URL `state` nonce ile sabit zamanlı karşılaştırılır ve host eşleşir;
  `google_nonce` çerezi + yetki URL'inde `nonce`; Kick `kick_verifier`
  HttpOnly, tek kullanımlık ve `code_challenge` (S256) gönderilir.
- **Test:** `TestOAuthStateBindsHostAndIsSingleUse`,
  `TestVerifyGoogleIDTokenKeyFilterAndClaims` (`auth/main_test.go`).

### SEC-7-15 — Google ID token doğrulaması eksik (Yüksek)

- **Yer:** `sites/auth.topluyo.com/main.go:200-360`.
- **Kanıt:** JWKS anahtar filtresi (`kty/use/alg`), `iss`, `aud`, `exp`,
  `sub`, `email_verified` ve `nonce` doğrulamaları eksikti.
- **Saldırı koşulu:** Farklı audience/issuer için üretilmiş veya süresi geçmiş
  token, doğrulanmamış e-posta ile giriş.
- **Etki:** Başka uygulama/hesap kimliğiyle giriş.
- **Düzeltme:** RS256 + `kid`, `Kty=="RSA"`, `Use==""||"sig"`,
  `Alg==""||"RS256"`; `iss`, `aud`, `exp`, `sub`, `email_verified=true`,
  `nonce` zorunlu; JWKS 1 saat önbellek + 10 sn HTTP timeout + 1 MiB okuma.
- **Test:** `TestVerifyGoogleIDTokenKeyFilterAndClaims` (`auth/main_test.go:99`).

### SEC-7-16 — OAuth hata XSS, açık yönlendirme, timeout (Orta)

- **Yer:** `sites/auth.topluyo.com/main.go:144` (`safeReturnHost`), `:684`
  (`fail`), `:454,596` (HTTP client).
- **Kanıt:** `fail()` mesajı HTML kaçışı olmadan yazıyordu; dönüş host'u
  allowlist dışı olabiliyordu; dış isteklerde timeout/okuma sınırı yoktu,
  `randHex` hatasını yok sayıyordu.
- **Saldırı koşulu:** `msg` parametresiyle XSS; sahte host ile açık yönlendirme;
  yavaş harici servis.
- **Etki:** XSS, phishing yönlendirmesi, kaynak tükenmesi.
- **Düzeltme:** `html.EscapeString` + `nosniff`; `safeReturnHost` allowlist;
  10 sn timeout + 1 MiB `io.LimitReader`; `randHex` hata kontrolü; OAuth adı
  kaçışlama (`escapeOAuthName`).
- **Test:** `TestSafeReturnHost` (`auth/main_test.go:17`), `go test ./...`
  (`auth` paketi).

### SEC-7-17 — Gizli kullanıcı alanlarının sızması (Yüksek)

- **Yer:** `sites/apis.topluyo.com/Build/main.go:10196`
  (`clearPrivateSecrets`).
- **Kanıt:** Kullanıcı nesnesi bazı uçlarda `pass` (parola özeti), `2fa`
  (2FA sırrı), `email_verify_code` alanlarıyla birlikte dönüyordu.
- **Saldırı koşulu:** Herhangi bir kullanıcı bilgi/liste ucunu çağırma.
- **Etki:** Parola özeti/2FA sırrı sızıntısı, çevrimdışı kırma.
- **Düzeltme:** Ortak `clearPrivateSecrets` bu alanları temizler; kullanıcı
  döndüren yollar bu fonksiyondan geçirilir.
- **Test:** `TestClearPrivateSecrets` (`security_test.go:130`).

### SEC-7-18 — Çıkışta oturum çerezlerinin silinmemesi (Orta)

- **Yer:** `sites/apis.topluyo.com/Build/main.go:10512` (`Route_User_Logout`),
  `:11918` (`logoutShouldClearCookies`), `:11930` (`clearAuthSessionCookies`);
  çağrı yerleri doğrudan handler `:1467` ve toplu `/!apis` dağıtıcısı `:1904`.
- **Kanıt:** Çıkışta DB oturumu silinse de `auth_session` / `TopluyoACCESS`
  çerezleri tarayıcıda kalıyordu. İlk düzeltmede yalnız doğrudan
  `/!api/user/logout` handler'ı temizliyordu; frontend'in kullandığı `/!apis`
  toplu dağıtıcısı da kapsama alındı.
- **Saldırı koşulu:** Ortak cihazda çıkış sonrası çerezlerin yeniden
  kullanılması.
- **Etki:** Oturumun tarayıcıda gereksiz kalması.
- **Düzeltme:** Tam çıkışta `clearAuthSessionCookies` iki çerezi de
  `MaxAge=-1` + `Expires=Unix(0)` ile siler; `device_id`/`other`/`other_id`
  hedefli çıkışlarda yalnız hedef oturum işlenir, diğer cihaz çerezleri
  silinmez; token yoksa veya mevcut istemci anahtarıysa yine silinir.
  Karar `logoutShouldClearCookies` ile tek yerde tutulur; hem doğrudan hem
  toplu handler çağırır.
- **Test:** `TestLogoutClearsAuthCookies` (`security_test.go:282`): tam
  çıkış evet, `device_id`/`other`/hata hayır, iki çerez `MaxAge=-1`. HTTP
  smoke: login → `/!apis` logout → `Set-Cookie: auth_session` silindi,
  sonraki `/!api/user/devices` `error / user not logined`.

### SEC-7-19 — `Limiter` atomik değil (Orta)

- **Yer:** `sites/apis.topluyo.com/Build/main.go:8011` (`Limiter`).
- **Kanıt:** Sayaç okuma-güncelleme adımları ayrı sorgulardı; eşzamanlı
  istekler aynı limiti aşabiliyordu, DB hatasında davranış belirsizdi.
- **Saldırı koşulu:** Paralel login/register/2FA denemeleri.
- **Etki:** Hız sınırı atlatma, kaba kuvvet.
- **Düzeltme:** `GET_LOCK("limiter:<ns>:<uid>", 2)` ile kritik bölüm
  serileştirilir, `RELEASE_LOCK`; hata/kilitleme başarısızlığında istek
  reddedilir (fail-closed).
- **Test:** Dolaylı olarak login/2FA/pass/upload testleri; ayrı yarış testi
  yoktur.

### SEC-7-20 — CSRF doğrulaması eksikliği (Yüksek)

- **Yer:** `sites/apis.topluyo.com/Build/main.go:11964` (`csrfExemptAPIs`),
  `:11976` (`checkCSRF`), `/!apis` dağıtıcısı ~`:1925` civarı, `Upload`
  `:12855`; `sites/app.topluyo.com/backend/main.go:235` (`setCSRFCookie`);
  `frontend/rendex/App.js:58` (`X-CSRF-Token`).
- **Kanıt:** Çerezle kimlik doğrulanan tarayıcı isteklerinde çift gönderim
  belirteci kontrol edilmiyordu; `/!apis` toplu dağıtıcısı ve `/!upload`
  korumasızdı.
- **Saldırı koşulu:** Üçüncü taraf sayfanın kurbanın tarayıcısından `POST
  /!apis` veya `/!upload` çağırması (SameSite=Lax dışındaki tarayıcılar,
  aynı-site alt alan adı/XSS senaryoları).
- **Etki:** Kurban adına durum değiştiren eylem.
- **Düzeltme:** `app` her sayfada `csrf_token` çerezini üretir; `checkCSRF`
  çerez + `X-CSRF-Token` sabit zamanlı karşılaştırır (Bearer token'lı istemciler
  hariç). `/!apis` ve `/!upload` bunu çağırır; oturum öncesi uçlar
  (`login`, `register`, `register/verify`, `pass`, `qr/get`, `qr/set`,
  `logout`) muaf. Frontend `Route.api` başlığı otomatik ekler.
- **Test:** `TestUploadRequiresAuthAndCommunityPermission` (Bearer yolu);
  `/!apis` CSRF için ayrı birim testi yok, HTTP smoke ile doğrulandı:
  başlık yok/yanlış → item `error / csrf token invalid`, doğru başlık →
  `success`; `/!upload` başlıksız → `csrf token invalid`.
- **Kalan risk:** Tekil `/!api/<ad>` handler'ları `checkCSRF` çağırmaz
  (bkz. R-01).

### SEC-7-21 — SQL enjeksiyonu / LIKE / sayfalama (Orta)

- **Yer:** `sites/apis.topluyo.com/Build/main.go:2467` (`Can_Read_Channel_IDS`),
  `:2865` (`Route_Channel_Options_Set`), `:8006` (`escapeLike`), `:9929`
  (`List_Users`), admin/topluluk aramaları, sayfalama yardımcıları.
- **Kanıt:** `IN (...)` ve `FIND_IN_SET` listeleri string birleştirmeyle
  kuruluyor; `CONCAT/REPLACE` içinde kullanıcı değeri doğrudan sorguya
  giriyor; `LIKE` desenlerinde `%`/`_` kaçışlanmıyor; sayfalama üst sınırı
  yoktu.
- **Saldırı koşulu:** Search/kanal seçenekleri uçlarına özel karakterler.
- **Etki:** Veri sızıntısı/değiştirme veya aşırı kaynak kullanımı.
- **Düzeltme:** `List_Users` placeholder listesi; `FIND_IN_SET(?, ...)`;
  `Route_Channel_Options_Set` parametreli `CONCAT/REPLACE`; `escapeLike`
  aramalarda; sayfa üst sınırı 100000; `defer rows.Close()` hata kontrolünden
  sonra.
- **Test:** `TestEscapeLike` (`security_test.go:98`); scratch DB testleri SQL
  yollarını çalıştırır. Her `LIKE` çağrısı için ayrı enjeksiyon testi yoktur.

### SEC-7-22 — `phalanx-master` placeholder secret'ları (Orta)

- **Yer:** `phalanx-master/internal/config/config.go:169-172,301-327`,
  `config.yaml`, `config.docker.yaml`, `placeholder_test.go`.
- **Kanıt:** Config dosyalarında örnek/placeholder admin token ve challenge
  secret değerleri vardı; doğrulama yalnız boşluk kontrolüydü.
- **Saldırı koşulu:** Varsayılan config ile açılan phalanx örneğinde bilinen
  token ile yönetim ucu.
- **Etki:** Ters vekil yönetiminin devralınması.
- **Düzeltme:** YAML'larda değerler boşaltıldı; `PHALANX_ADMIN_TOKEN` ve
  `PHALANX_CHALLENGE_SECRET` env override; `isPlaceholderSecret` + min 16
  karakter reddi.
- **Test:** `TestLoadRejectsPlaceholderSecrets`,
  `TestLoadEnvOverridesSecrets`, `TestValidateRejectsShortSecret`,
  `TestLoadProjectConfigRequiresSecretsFromEnv`; tüm phalanx paket testleri
  PASS.

### SEC-7-23 — `router.js` statik dosya güvenliği (Orta)

- **Yer:** `router.js:33-100`.
- **Kanıt:** Statik sunumda nokta ile başlayan segmentler ve MIME dışı
  uzantılar engellenmiyordu; symlink çözümlemesi yoktu.
- **Saldırı koşulu:** `/!cdn/../.env`, `.php` dosyası veya kök dışına symlink
  isteği.
- **Etki:** Hassas dosya ifşası, PHP kaynağının okunması.
- **Düzeltme:** Nokta segmentleri ve MIME tablosu dışı uzantılar 404;
  `path.resolve` + `realpath` containment; `nosniff` + `Referrer-Policy`.
- **Test:** `node --check router.js`; yerel HTTP smoke (dotfile/uzantı 404).

### SEC-7-24 — Başlıklar, CORS, SSR XSS, zaman aşımı/boyut (Orta)

- **Yer:** `sites/apis.topluyo.com/Build/main.go:58` (`corsMiddleware`);
  `sites/app.topluyo.com/backend/main.go:216-220,235-265,367-410,632-642`;
  tüm Go servislerinin `http.Server` tanımları.
- **Kanıt:** CORS/`nosniff`/`Referrer-Policy`/`X-Frame-Options` yoktu; SSR
  `PageTitle`/`PageDescription` kullanıcı adı/topluluk metnini kaçışsız
  HTML'e yazıyordu; `http.Server`'da header/body zaman aşımı yoktu; `GetJson`
  timeout'suzdu; `mustJSON` hata durumunu yutuyordu.
- **Saldırı koşulu:** Yavaş başlık gönderimi (Slowloris), başlık bombardımanı,
  profil/topluluk adıyla SSR XSS, takılan dış servis.
- **Etki:** XSS, hizmet reddi, CORS ile yetkisiz okuma.
- **Düzeltme:** `apis` yalnız aynı host origin'e kimlik bilgili CORS verir ve
  güvenlik başlıkları ekler; `app` `nosniff`, `strict-origin-when-cross-origin`,
  `X-Frame-Options: SAMEORIGIN`, `Permissions-Policy`, CSP
  `Content-Security-Policy-Report-Only`; SSR alanları `html.EscapeString`;
  tüm Go server'larda `ReadHeaderTimeout 10s`, `IdleTimeout 120s`,
  `MaxHeaderBytes 1 MiB`; `GetJson`/`mustJSON` 5 sn timeout; `auth` 10 sn +
  1 MiB; ImageKit 25 sn; WebPush 10 sn.
- **Test:** `go build ./...`, `auth` testleri, `GetJson`/SSR için birim testi
  yok (kod incelemesi + HTTP smoke). CSP henüz zorunlu değil.

### SEC-7-25 — `safety-engine` sınırsız girdi (Orta)

- **Yer:** `crates/safety-engine/src/main.rs:13-80`.
- **Kanıt:** `read_to_string` tüm stdin'i sınırsız okuyordu.
- **Saldırı koşulu:** Çok büyük stdin gönderen yerel istemci/süreç.
- **Etki:** Bellek tükenmesi.
- **Düzeltme:** 1 MiB tavan; aşımda hata yanıtı.
- **Test:** `oversized_input_is_rejected`, `normal_input_is_processed`
  (`cargo test -p safety-engine`: 10 lib + 2 bin test PASS).

### SEC-7-26 — `meet/v2.5/abuse` serbest dosya yükleme (Orta)

- **Yer:** `sites/pro.topluyo.com/meet/v2.5/abuse/index.php:1-63`.
- **Kanıt:** Eski uç dosya türü/boyut doğrulaması olmadan kullanıcı verdiği
  kimliklerle hedef dosya adı oluşturuyordu; yol karakterleri ve çıktı
  kaçışı yoktu.
- **Saldırı koşulu:** İstenen uzantı/içerikle dosya yükleme veya dizin
  kaçışı; depolanan XSS.
- **Etki:** Script çalıştırma (sunucu yapılandırmasına bağlı), disk doldurma,
  XSS.
- **Düzeltme:** `display_errors=0`; `cleanId` ile `[A-Za-z0-9_-]` ve 64
  karakter; `finfo` MIME allowlist (`image/jpeg`, `image/png`) + 5 MB;
  `is_uploaded_file`; `random_bytes(16)` dosya adı; çıktı `htmlspecialchars`.
- **Test:** `php -l` PASS.
- **Kalan risk:** PHP katmanında oturum/kimlik doğrulama yoktur; script
  çalıştırmayı engelleyen `.htaccess`/`php.ini` repo dışıdır. Kalan risk.

### SEC-7-27 — `meet/v2.8` TURN JSON gömme ve `rendex.php` (Orta)

- **Yer:** `sites/pro.topluyo.com/meet/v2.8/index.php:86-89`;
  `sites/app.topluyo.com/frontend/rendex.php:6-7`.
- **Kanıt:** `public.turn.json` ham okunup script bloğuna gömülüyordu;
  `rendex.php` CLI aracı web'den erişilebilir durumdaydı.
- **Saldırı koşulu:** JSON içeriğine `</script>` enjeksiyonu (dosya yazma
  yetkisi varsa) veya `rendex.php`'yi HTTP ile çağırma.
- **Etki:** XSS, yapı/build dosyalarının web'den tetiklenmesi.
- **Düzeltme:** `json_decode` + `json_encode(JSON_HEX_TAG|AMP|APOS|QUOT)`,
  `null` fallback; `rendex.php` yalnızca CLI (`php_sapi_name() !== 'cli'` → 404).
- **Test:** `php -l` (3 dosya) PASS.

### SEC-7-28 — `access` token biçimi ve `EXIT` (Orta)

- **Yer:** `sites/access.topluyo.com/main.go:20-95`.
- **Kanıt:** Herhangi bir değer `TopluyoACCESS` çerezine yazılabiliyordu;
  `EXIT` için çerez devasa bir geçmiş tarihle siliniyordu.
- **Saldırı koşulu:** Biçimsiz/çok uzun değerle çerez fixation veya
  istemcide beklenmeyen çerez durumu.
- **Etki:** Oturum karışıklığı, sınırlı fixation yüzeyi.
- **Düzeltme:** `EXIT` dışında yalnız 64/128 hex kabul; `EXIT` →
  `MaxAge=-1`, `Expires=time.Unix(0,0)`.
- **Test:** `go build ./...`; birim testi yok (kod incelemesi).

### SEC-7-29 — `Signal`/`Bot` iç çağrıları (Orta)

- **Yer:** `sites/apis.topluyo.com/Build/main.go:11204` (`Bot`),
  `:12029` (`Signal`).
- **Kanıt:** `Signal` doğrudan `http.Get` benzeri çağrı yapıyor, header ve
  timeout kullanmıyordu; `Bot` timeout'suzdu.
- **Saldırı koşulu:** `direct` yavaş yanıt verirse `apis` istekleri askıda
  kalır; sinyal ucu secret doğrulamazsa (SEC-7-02) yetkisiz erişim.
- **Etki:** Kaynak tükenmesi, yetkisiz sinyal.
- **Düzeltme:** `Signal` yalnız `127.0.0.1`, `X-Signal-Secret`, 3 sn timeout;
  `Bot` 5 sn timeout.
- **Test:** `TestDirectSignalSharedSecret` (karşı taraf); `Signal` timeout
  için birim testi yok.

### SEC-7-30 — `cable` sabit rollerin tanınmaması (Orta)

- **Yer:** `sites/cable.topluyo.com/user.go:218-226`;
  `sites/cable.topluyo.com/user_test.go`.
- **Kanıt:** `cable` kendi izin kopyasında `community_user_roles` sabit
  rollerini okumuyordu; admin/moderatör ses kanalında yetki alamıyordu.
- **Saldırı koşulu:** Doğrudan yetki yükseltme değil; yetki tutarsızlığı.
  Özel yasak listesi (`*_minus`) sabit rolü engellemeye devam eder.
- **Etki:** İşlevsel yetki eksikliği / beklenmeyen erişim reddi.
- **Düzeltme:** `admin → 7`, `moderator → 5` (yasak listesi öncelikli);
  IP başlığı güveni `isTrustedProxyRemote` ile.
- **Test:** `TestCableChannelPermissionFixedRoles`, `TestCableIPAddressTrust`
  (`go test ./...` cable PASS).

### SEC-7-31 — Deploy secret guard ve örnek env (Orta)

- **Yer:** `deploy.bat:17-19`, `App/.env.example`, `.gitignore`.
- **Kanıt:** Deploy betiği staged hassas dosya kontrolü yapmıyordu; örnek
  env'de aynı placeholder'lar ve belirsiz DSN açıklaması vardı.
- **Saldırı koşulu:** `.env`/token dosyasının yanlışlıkla commit edilmesi.
- **Etki:** Secret sızıntısı.
- **Düzeltme:** Staged dosyalarda `.env`, `.cloudflared-token.txt`,
  `sites.rar` varsa `git reset -q` + exit 1; `.env.example` farklı
  placeholder'lar ve `MYSQL_DSN` yorumu.
- **Test:** Betik incelemesi; `deploy.bat` çalıştırılmadı (push yapmaz,
  staged durumu değiştirebilir).

## 3. Kalan Riskler (kapatılmayan / kapsam dışı)

| ID | Önem | Risk | Not / öneri |
|---|---|---|---|
| R-01 | Yüksek | Tekil `POST /!api/<ad>` handler'ları CSRF çift gönderim kontrolünü çağırmaz; yalnız `/!apis` toplu dağıtıcısı ve `/!upload` çağırır. | `SameSite=Lax` birincil savunmadır; aynı-site alt alan adı/XSS durumunda aşılabilir. Gelecek dilimde tekil handler'lara ortak CSRF middleware veya tüm istemci çağrılarının `/!apis`'e taşınması önerilir. |
| R-02 | Kritik | `sites.rar` git geçmişinde auth `.env` (Google/Kick/ImageKit) ve gömülü DB DSN'leri bulunuyor; secret rotasyonu ve geçmiş temizliği yapılmadı. | Operasyon planı §4; kullanıcı onayı ve force-push koordinasyonu gerekir. |
| R-03 | Yüksek | Oturum ömrü 1 yıl, rotasyon/idle/absolute timeout yok; `session.token` DB'de düz metin; OAuth token'ı URL fragment'ında taşınıyor. | Gelecek dilim: kısa ömür + refresh/rotation, hash'li token, idle timeout. |
| R-04 | Orta | Login IP başına sınırlı; hesap bazlı kilitleme yok; e-posta varlığı/timing sızabilir. | Hesap bazlı kilit DoS riski nedeniyle eklenmedi; genel hata mesajları ve sabit zamanlı akış gözden geçirilmeli. |
| R-05 | Orta | CSP yalnız `Content-Security-Policy-Report-Only`; zorlayıcı değil. | Tarayıcı ihlal raporları toplanıp politika sıkılaştırıldıktan sonra enforce. |
| R-06 | Orta | Tema CSS sanitizer regex tabanlı; tam CSS parser değil. | Yeni CSS vektörleri araştırılmalı; mümkünse allowlist tabanlı parser veya CSP `style-src` sertleştirmesi. |
| R-07 | Orta | `meet/v2.8` legacy kodun diğer `innerHTML` kullanımları denetlenmedi; sadece TURN JSON gömme düzeltildi. | Ayrı inceleme gerekir. |
| R-08 | Orta | `meet/v2.5/abuse` PHP ucu kimlik doğrulamasız; yalnız boyut/MIME/rastgele ad/HTML kaçışı var. | cPanel `.htaccess`/`php.ini` (script çalıştırma kapalı, `open_basedir`) operasyon işi; uygulama oturumu yok. |
| R-09 | Orta | `pass_user` (sıfırlama e-postası) üreticisi bu depoda değil; cPanel/Cloudflare/firewall/DNS/yedek şifreleme yapılandırmaları depo dışı. | Operasyon planı §4. |
| R-10 | Orta | `logout` CSRF muafiyeti ve `login` CSRF (giriş zorlama) riski. | `logout` muafiyeti bilinçli; login CSRF için Origin/Referer kontrolü gelecek dilimde değerlendirilmeli. |
| R-11 | Orta | `phalanx-master` yerel varsayılan akışta etkin değil; uçtan uca trafik altında test edilmedi. | Etkinleştirilecekse ters vekil zinciri ve güvenilir proxy ayarları test edilmeli. |
| R-12 | Orta | Yük/DoS testi yapılmadı; `Limiter` `GET_LOCK` 2 sn gecikmesi yoğun yükte kuyruk oluşturabilir. | Kontrollü ortamda yük testi; Cloudflare rate limit ile birlikte. |
| R-13 | Orta | `Signal` timeout ve `cable` server ayarları için otomatik birim testi yok; `router.js` güvenlik davranışı HTTP smoke ile doğrulandı (dotfile/`.php` 404), otomatik testi yok. | Test kapsamı sonraki dilimde genişletilmeli. |
| R-14 | Düşük | `go vet` apis'te önceden var olan uyarılar (export edilmemiş struct json tag'leri `main.go:2764-2769`, unreachable kod `4801`, `5833`, `7700`). | Bu dilimin değişikliklerinden kaynaklanmıyor; ayrı temizlik. |
| R-15 | Orta | `webhook` alanı için yalnız URL doğrulaması var; bu depoda sunucu tarafı çağrı yok. Gelecekte çağrı eklenirse DNS rebinding/TLS sonrası IP kontrolü gerekir. | Tasarım notu. |
| R-16 | Orta | XSS düzeltmeleri için otomatik DOM tabanlı test yok (statik inceleme + `node --check` + bundle hash eşitliği). | Playwright/benzeri test altyapısı bu depoda yok; tarayıcı DOM smoke'u bu dilimde koşulmadı. |

## 4. Operasyon planı (depo dışı / onay gerektiren)

1. **Secret rotasyonu (öncelikli):**
   - MariaDB kullanıcı parolaları (kaynakta görünen `master` ve varsa diğer
     servis kullanıcıları); her servis için ayrı en az yetkili kullanıcı.
   - `sites/auth.topluyo.com/.env` içindeki Google/Kick client secret'ları ve
     ImageKit anahtarları (değerler yalnız sunucuda girilir).
   - `DIRECT_SIGNAL_SECRET` üretimde kalıcı rastgele değer (server.ps1 her
     açılışta üretir; üretimde süreç yöneticisi/env sağlamalı).
   - `phalanx-master` kullanılıyorsa `PHALANX_ADMIN_TOKEN` ve
     `PHALANX_CHALLENGE_SECRET`.
   - VAPID özel anahtarları DB'de tutuluyorsa yenilenmesi değerlendirilmeli.
2. **Git geçmişi temizliği:**
   - `sites.rar`'ı diskten kaldırın (kullanıcı onayıyla) ve `git log --all --
     sites.rar` ile geçmiş kapsamını belirleyin.
   - `git filter-repo`/BFG ile arşivi ve eski DSN'leri geçmişten silin;
     `tasarim-gecisi` ve varsa `main` için force-push'ı ekip ile koordine edin.
   - Force-push öncesi tüm kopyaların senkronu ve CI token'larının durumu
     gözden geçirilmeli.
3. **Cloudflare:**
   - Origin'i yalnız Cloudflare IP'lerine açın (Authenticated Origin Pulls /
     mTLS veya IP allowlist); 3001/3021/3031/3041/3051/3061/30301/8079
     portlarını public erişime kapatın.
   - WAF yönetilen kurallar, Bot Fight/Managed Challenge, rate limit:
     `/!api/user/login`, `/register`, `/pass`, `/!auth/*`, `/!upload`,
     `/!online`, `/!direct`, `/!cable`, `/!apis` için sıkı; genel için makul.
   - TLS 1.2+, HSTS (preload dikkatli), gerekirse CSP enforce öncesi rapor
     toplama.
4. **cPanel / PHP:**
   - `display_errors=Off`, `expose_php=Off`, `allow_url_fopen=Off` (gerekiyorsa
     istisna), `open_basedir` ile site kökleri, `disable_functions`
     (exec/shell/system vb.).
   - `abuse` ve `meet` dizinlerinde `.php` çalıştırmayı kapatın (veya upload
     dizinini ayrı, script çalıştırma kapalı bir konuma taşıyın); `.htaccess`
     ile `Options -ExecCGI`, `RemoveHandler .php`, `php_flag engine off`
     (hosting destekliyorsa).
   - `public.turn.json` dosya izinlerini yalnız web sunucusu okuyacak şekilde
     kısıtlayın.
5. **Veritabanı:**
   - `root` yerine servis başına kullanıcı; `FILE`, `SUPER`, `GRANT` yok;
     yalnız gerekli DB ve tablo yetkileri; yedekler şifreli ve erişimi sınırlı.
   - `platform_user_roles`, `community_user_roles`, `*_audit` tablolarında
     `DELETE`/`UPDATE` yetkisini uygulama kullanıcısından kısıtlamak (audit
     değişmezliği için).
6. **İzleme / yanıt:**
   - 401/403, 429, CSRF reddi, `Limiter` hataları, OAuth hata sayfaları,
     upload hataları için log/alert; şüpheli `X-Signal-Secret` denemeleri.
   - Olay durumunda `session` tablosunu temizleyerek tüm oturumları iptal
     etme prosedürü.
7. **Doğrulama sonrası:**
   - CSP `Report-Only` raporlarını inceleyip enforce planı.
   - Tekil `/!api/*` CSRF kapsamı için middleware (R-01).
   - Oturum ömrü/rotasyon ve token hash'leme (R-03).

## 5. Doğrulama kayıtları

> Aşağıdaki komutlar yerel makinede çalıştırıldı; üretim altyapısına
> dokunulmadı. Test DB'si `root@127.0.0.1:3306` erişimi gerektirir; yoksa
> DB testleri skip olur.

Koşu tarihi: 29 Aralık 2026 (final kod; tüm komutlar `D:\Games\Projeler\engelsizmeydan`).

### 5.1 Derleme ve testler

| Alan | Komut / kapsam | Sonuç |
|---|---|---|
| Go derleme | `go build ./...` — `apis`, `app`, `online`, `access`, `direct`, `cable`, `auth`, `phalanx-master` | 8/8 exit 0 (final `apis` düzenlemesi sonrası `apis` yeniden exit 0) |
| `apis` tam paket | `go test -count=1 -timeout 20m ./...` (gerçek MariaDB scratch DB'ler) | **PASS** — `ok api.topluyo.com 298.789s` (exit 0) |
| `apis` hedefli | `go test -count=1 -run 'TestLogoutClearsAuthCookies|TestIsValidPushEndpoint|TestIsValidURLBlocksPrivateTargets|TestEscapeLike|TestFuncUserIPAddressTrust|TestClearPrivateSecrets' -v ./...` | 6/6 PASS (0.440s) |
| `direct` | `go test -count=1 ./...` | PASS (`ok api.topluyo.com 24.182s`) |
| `online` | `go test -count=1 ./...` | PASS (0.165s) |
| `auth` | `go test -count=1 ./...` | PASS (0.186s) |
| `cable` | `go test -count=1 ./...` (`main.go` timeout alanları sonrası) | PASS (`ok app 18.046s`) |
| `phalanx-master` | `go test -count=1 ./...` | Tüm paketler PASS (`config`, `challenge`, `guard`, `limiter`, `netutil`, `proxy`) |
| Rust | `cargo test -p safety-engine` | lib 10/10 PASS + bin 2/2 PASS (`oversized_input_is_rejected`, `normal_input_is_processed`) + doctest 0 |
| PHP lint | `php -l` — `meet/v2.5/abuse/index.php`, `meet/v2.8/index.php`, `frontend/rendex.php` | 3/3 `No syntax errors detected` |
| Bundle sözdizimi | `node --check` — `frontend/build/_views.js`, `frontend/build/_scripts.js`, `backend/public/_views.js`, `backend/public/_scripts.js` | 4/4 OK |
| Bundle eşitliği | `Get-FileHash -Algorithm SHA256` (build ↔ public) | Birebir eşit: `_views.js` `AB220D311B9AA506…BE51`, `_scripts.js` `7F251EBFC22D33BD…9DF4` |

Test edilen yeni regresyon testleri (özet): `TestUploadRequiresAuthAndCommunityPermission`,
`TestLogoutClearsAuthCookies`, `TestLoginTwoFactorGate`, `TestPassCodeSingleUse`,
`TestIsValidPushEndpoint`, `TestIsValidURLBlocksPrivateTargets`, `TestEscapeLike`,
`TestFuncUserIPAddressTrust`, `TestClearPrivateSecrets`,
`TestCommunityCrossGroupAndPlatformIsolation`, `TestCableChannelPermissionFixedRoles`,
`TestCableIPAddressTrust`, `TestDirectSignalSharedSecret`, `TestDirectIPAddressTrust`,
`TestOnlineIPAddressTrust`, `TestSafeReturnHost`,
`TestOAuthStateBindsHostAndIsSingleUse`, `TestVerifyGoogleIDTokenKeyFilterAndClaims`,
`TestLoadRejectsPlaceholderSecrets`, `TestValidateRejectsShortSecret`,
`TestLoadEnvOverridesSecrets`.

### 5.2 Yerel HTTP smoke (yeni `.bin` ikilileri, `http://127.0.0.1:8080`)

| Kontrol | İstek | Gözlem |
|---|---|---|
| Ana sayfa + başlıklar | `GET /` | 200; `csrf_token` çerezi; `Content-Security-Policy-Report-Only`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy`, `Permissions-Policy` mevcut |
| CSRF (eksik/yanlış/doğru) | `POST /!apis` `group/popular` | Başlıksız ve yanlış token → item `error / csrf token invalid`; doğru `X-CSRF-Token` → `success` |
| CSRF upload | `POST /!upload` başlıksız | `error / csrf token invalid` |
| Giriş çerezi | `POST /!apis` `user/login` (demo hesap) | `success`; `auth_session` HttpOnly + SameSite=Lax + 1 yıllık Max-Age |
| Çıkış çerez silme | `POST /!apis` `user/logout` | İki `Set-Cookie`: `auth_session` ve `TopluyoACCESS` → `Max-Age=0`, `Expires=Thu, 01 Jan 1970…`; sonraki istek `error / user not logined` |
| İç sinyal | `POST http://127.0.0.1:3041/!direct-signal` (secret yok / yanlış) | Her ikisi de **401** |
| Router dosya güvenliği | `/!cdn/.env`, `/!cdn/%2e%2e/.env`, `/!cdn/.git/config`, `/!pro/meet/v2.8/index.php`, `/!pro/meet/v2.5/abuse/index.php` | Hepsi **404** |

### 5.3 Bu dilimde yapılmayan / kanıtlanmayanlar

- Tarayıcı DOM tabanlı XSS/tema smoke'u (Playwright vb. altyapı bu depoda yok;
  düzeltmeler statik inceleme + `node --check` + bundle hash eşitliği ile doğrulandı).
- Yük/DoS testi (canlı altyapıya yük bindirmemek için yapılmadı); `router.js` ve
  `Signal` timeout için otomatik birim testi yok (HTTP smoke + kod incelemesi).
- Üretim Cloudflare/cPanel/DB/firewall/DNS değişiklikleri ve secret rotasyonu /
  `sites.rar` geçmiş temizliği (operasyon planı §4, kullanıcı onayı gerekir).
- Tekil `/!api/<ad>` uçlarının CSRF taraması (R-01), oturum ömrü/rotasyon (R-03).
