# CRTY SECURITY FORTRESS

## Kişiye ve projeye özel güvenlik standardı, denetim talimatı ve geliştirme sözleşmesi

**Belge türü:** Kalıcı proje güvenlik yönergesi  
**Kullanım:** Claude Code, OpenCode, Cursor, Qoder ve benzeri kod ajanları; geliştiriciler; güvenlik denetimleri  
**Kapsam:** CRTY DEV projeleri ve özellikle Engelsiz Meydan / Topluyo altyapısı  
**Öncelik:** Veri gizliliği, kimlik doğrulama, yetkilendirme, veritabanı güvenliği, Origin koruması, DDoS dayanıklılığı ve güvenli geliştirme  
**Dil:** Türkçe  

> Bu belge, hiçbir sistemin tamamen saldırılamaz olduğunu iddia etmez. Amaç; saldırı yüzeyini küçültmek, güvenlik kontrollerini katmanlandırmak, tek bir kontrolün aşılmasının tüm sisteme erişim sağlamasını önlemek, veri ihlalinin etkisini sınırlamak ve güvenlik iddialarını test edilebilir kanıtlarla desteklemektir.

---

# 0. AJAN İÇİN EN ÖNEMLİ TALİMAT

Bu dosyayı okuyan kod ajanı, aşağıdaki kuralları bu projede yapacağı bütün güvenlik ve yazılım geliştirme çalışmalarında temel kabul etmelidir.

1. **Önce incele, sonra değiştir.** Gerçek kaynak kodunu, veritabanı şemasını, route kayıtlarını, deployment yapılandırmasını ve testleri incelemeden mimari varsayımı yapma.
2. **Mevcut sistemi koru.** Çalışan özellikleri, API sözleşmelerini, verileri, frontend'i veya servis mimarisini gerekçesiz yeniden yazma.
3. **Kanıt olmadan güvenlik iddiasında bulunma.** Bir açığı dosya, fonksiyon, veri akışı, konfigürasyon veya tekrar üretilebilir testle ilişkilendir.
4. **Fail closed uygula.** Yetkilendirme servisi, veritabanı veya politika kontrolü hata verdiğinde hassas işlem izinli kabul edilmemelidir.
5. **En az yetki ilkesini uygula.** Her servis, kullanıcı, veritabanı hesabı ve API anahtarı yalnızca ihtiyacı olan yetkiye sahip olmalıdır.
6. **Defense in depth kullan.** Cloudflare, firewall, uygulama middleware'i, veritabanı izinleri ve audit birbirinin alternatifi değil, tamamlayıcısıdır.
7. **Üretim ortamında yıkıcı test yapma.** DDoS, flood, brute-force, fuzzing, veri silme, migration, firewall ve DNS değişiklikleri yalnızca yetkili ve uygun test koşullarında yapılmalıdır.
8. **Gizli bilgileri gösterme.** Parola, token, API anahtarı, özel anahtar, bağlantı dizesi veya kişisel veriyi loglara, rapora, commit'e ya da frontend bundle'ına yazma.
9. **Çalışma ağacını koru.** Kullanıcının mevcut değişikliklerini ezme; önce `git status`, branch ve diff incele.
10. **Test etmeden tamamlandı deme.** Çalıştırılmayan testleri başarılı, incelenmeyen bileşenleri güvenli gösterme.
11. **Eksikleri açıkça raporla.** Hosting sağlayıcısının kontrol vermediği ayarları yapılmış gibi gösterme; erişilemeyen sistemleri ve doğrulanamayan iddiaları belirt.
12. **Gereksiz teknoloji ekleme.** Sırf yeni bir dil, framework, servis veya veritabanı kullanmak için değişiklik yapma. Yeni teknoloji ancak ölçülebilir güvenlik veya operasyon ihtiyacını karşılıyorsa önerilmelidir.

## 0.1 Çalışma modları

Her görevde önce hangi modda çalıştığını açıkça belirle:

- **AUDIT-ONLY:** Salt okunur inceleme; dosya, veritabanı, DNS, firewall veya canlı sistem değiştirilmez.
- **IMPLEMENTATION:** Yalnızca onaylanmış kod değişiklikleri yapılır; üretim sistemine dokunulmaz.
- **STAGING-VALIDATION:** İzole test ortamında migration, entegrasyon, güvenlik ve regresyon testleri yapılır.
- **PRODUCTION-CHANGE:** Canlı DNS, firewall, Cloudflare, secret rotation, migration, servis yeniden başlatma veya deployment işlemleri. Bu mod için açık ve işlem bazlı onay gerekir.

Kullanıcı yalnızca “incele”, “analiz et” veya “audit yap” derse AUDIT-ONLY kabul et. Üretim değişikliklerini kendiliğinden yapma.

---

# 1. PROJE BAĞLAMI VE KORUNACAK MİMARİ

Aşağıdaki bilgiler kullanıcı tarafından paylaşılan proje bağlamıdır. **Her yeni çalışma başlangıcında gerçek repository ve deployment üzerinden doğrula; burada yazanları güncel kodun kesin durumu varsayma.**

## 1.1 Engelsiz Meydan / Topluyo ana altyapısı

- Go backend.
- MariaDB / MySQL veritabanı.
- Rendex HTML template sistemi.
- Vanilla JavaScript.
- HTMX tabanlı arayüz etkileşimleri.
- Rust safety-engine.
- Mevcut HTTP API ve route yapısı.
- Direct / online / WebSocket ve gerçek zamanlı servisler.
- Mevcut topluluk, grup, kanal, üyelik ve moderasyon mekanizmaları.
- cPanel üzerinde çalışan veya cPanel ile entegre PHP servisleri.
- Cloudflare DNS, Proxy, WAF ve mevcut diğer servisler.
- OVH veya diğer sunucu sağlayıcılarındaki origin altyapısı.

## 1.2 Korunacak teknoloji tercihleri

- MariaDB/MySQL kullanılmaya devam edecek. PostgreSQL'e geçiş yapma.
- Go ve Rust servislerini gerekçesiz yeniden yazma.
- PHP/cPanel kullanımını sağlayıcı kapasitesini doğrulamadan kaldırma.
- Rendex template + Vanilla JavaScript + HTMX arayüzünü React/Next.js veya başka bir frontend'e taşıma.
- Çalışan API endpoint'lerini gerekçesiz yeniden adlandırma veya davranışlarını değiştirme.
- Mevcut servisleri gereksiz mikroservislere bölme.
- Kullanıcı özellikle istemedikçe yeni bir programlama dili ekleme.
- Güvenliği tek bir dilin özelliği gibi ele alma. Güvenlik; mimari, yapılandırma, bağımlılıklar, veri akışları, işletim sistemi, ağ ve testlerin bütünüdür.

## 1.3 Bilinen geliştirme geçmişi

Kullanıcının paylaştığı geçmişe göre aşağıdaki commit'ler mevcut mimarinin önemli kilometre taşlarıdır. Repository'de doğrula:

- `e28383f` — Rust safety-engine.
- `06685cd` — Gerçek mesaj akışında güvenlik analizi.
- `e335afe` — Şikâyet ve moderasyon kuyruğu.
- `48bdfbf` — Platform RBAC v1.
- `b263137` — Admin paneli, rol yönetimi ve audit sistemi.
- `9753565` — Community RBAC v1; kullanıcı tarafından `tasarim-gecisi` branch'ine push edildiği ve `main` branch'ine dokunulmadığı bildirilmiştir.

**Önemli:** `9753565` commit'inin mevcut HEAD, branch veya production sürümü olduğunu varsayma. Önce `git status`, `git branch --show-current`, `git log`, `git show` ve remote durumunu incele.

## 1.4 Community RBAC v1 — korunacak temel model

Kullanıcının bildirdiği mevcut tasarım:

- `community_user_roles`
- `community_role_audit`
- `platform_user_roles`
- `platform_role_audit`
- Topluluk sahipliği `group.owner_id` üzerinden türetiliyor.
- Normal üye için gereksiz rol kaydı oluşturulmuyor.
- Roller: Owner, Admin, Moderator, Member.
- Platform RBAC ile Community RBAC ayrıdır.
- Rol değişiklikleri ve audit aynı transaction içinde yapılır.
- Sahiplik devri transaction ve audit ile korunur.
- Son owner'ın kaldırılması engellenir.
- Yetki sorgusu hata verirse fail-closed davranılır.

Bildirilmiş merkezi fonksiyonlar arasında şunlar vardır; güncel isim ve davranışlarını koddan doğrula:

- `Get_Community_Role`
- `Can_View_Channel`
- `Can_Send_Channel_Message`
- `Can_Manage_Community`
- `Can_Manage_Community_Members`
- `Can_Manage_Community_Roles`
- `Can_Subscribe_Channel`
- `Transfer_Community_Ownership`

### 1.4.1 Özellikle yeniden doğrulanacak eski bulgular

Kullanıcının önceki geliştirme raporunda şu noktalar belirtilmiştir. Bunları mevcut kodda tekrar kontrol et:

1. `Func_Permission_Power` içinde platform moderatörüne bütün topluluklarda tam yetki veren davranış kaldırılmıştı. Bu regresyona karşı test edilmelidir.
2. `/!api/permission/*` tarafında istemciden gelen `user_id` değerine güvenilmesi düzeltilmişti. Bütün route'larda oturum kimliği sunucu tarafından türetilmelidir.
3. Direct ve online WebSocket servislerine kanal aboneliği denetimi eklenmişti. Her bağlantı, abonelik ve mesaj gönderiminde yetkilendirme doğrulanmalıdır.
4. Cable ses servisi kendi izin kopyasını kullanıyor ve sabit Community RBAC rollerini tanımıyor olabilir. Güncel durum incelenmeli.
5. `/!direct-signal` kimlik doğrulamasız, yerel servis olarak tasarlanmıştı. Gerçekten yalnızca loopback veya güvenilir internal ağda mı dinlediği doğrulanmalı; dışarıya açıksa kritik risk olarak ele alınmalıdır.
6. Eski `role/power_*` özel rol sistemi korunmuş olabilir. Sabit Community RBAC ile birleşiminde çakışma, privilege escalation veya deny/allow öncelik hatası araştırılmalıdır.

---

# 2. GÜVENLİK HEDEFLERİ VE TASARIM İLKELERİ

## 2.1 Ana hedefler

1. Gizlilik: Kullanıcı, mesaj, e-posta, telefon, dosya, token ve yedek verilerine yalnızca yetkili erişim.
2. Bütünlük: Yetkisiz veri değiştirme, rol yükseltme, sahiplik devri ve audit manipülasyonunu önleme.
3. Erişilebilirlik: DDoS ve kaynak tüketimi saldırılarının hizmet üzerindeki etkisini azaltma.
4. Kimlik güvencesi: Hesabın gerçekten doğru kişiye ait olduğunun uygun güvenceyle doğrulanması.
5. Yetki sınırları: Platform, topluluk, kanal, kullanıcı ve servis sınırlarını koruma.
6. İzlenebilirlik: Güvenlik olaylarını hassas veri sızdırmadan tespit ve inceleme.
7. Kurtarılabilirlik: Şifreli, doğrulanabilir ve test edilmiş yedeklerden geri dönebilme.
8. Güvenli geliştirme: Açıkların tekrar oluşmasını regression test ve CI ile engelleme.

## 2.2 Temel ilkeler

- Defense in depth.
- Least privilege.
- Fail closed.
- Secure by default.
- Zero trust between services.
- Explicit authorization on every sensitive action.
- Minimize exposed attack surface.
- Minimize retained sensitive data.
- Deny by default for private resources.
- Separate control plane and data plane where useful.
- Immutable or tamper-evident audit where practical.
- Reproducible builds and dependency integrity.
- Assume user input, headers, files and network payloads are untrusted.

## 2.3 Güvenlik garantisi sınırları

Şu iddiaları kullanma:

- “Sistem hacklenemez.”
- “Hiçbir açık yok.”
- “DDoS asla yiyemez.”
- “IP adresini kimse göremez.”
- “Rust kullanıldığı için uygulama tamamen güvenlidir.”
- “Cloudflare bütün saldırıları durdurur.”

Bunun yerine ölçülebilir ifadeler kullan:

- “Belirlenen test kapsamındaki kontroller geçti.”
- “Origin'e doğrudan erişim test edilen IPv4/IPv6 yollarında engellendi.”
- “Bu endpoint için BOLA regresyon testi eklendi.”
- “Bu yedek şifreli ve restore testi başarılı.”
- “Belirtilen kaynak ve konfigürasyonlar incelendi; şu kapsam dışı kaldı.”

---

# 3. TEHDİT MODELİ VE VARLIK ENVANTERİ

Her proje için güncel threat model oluştur.

## 3.1 Korunacak varlıklar

- Kullanıcı hesapları ve kimlik bilgileri.
- Parola hash'leri, MFA kayıtları ve recovery kodları.
- Session ve refresh token'ları.
- OAuth2/OIDC client bilgileri ve signing key'ler.
- E-posta ve telefon numaraları.
- Özel mesajlar, topluluk mesajları ve ekler.
- Topluluklar, gruplar, kanallar ve üyelik kayıtları.
- Community ve platform rolleri.
- Moderasyon, şikâyet ve audit kayıtları.
- MariaDB tabloları ve transaction logları.
- SQL dump, fiziksel backup ve dosya yedekleri.
- Dosya depolama alanları.
- API anahtarları, webhook secret'ları ve servis kimlikleri.
- Origin IP, iç ağ topolojisi ve servis portları.
- Cloudflare, OVH, cPanel ve SSH erişim bilgileri.
- Build/release artefact'ları ve kaynak kodu.

## 3.2 Güven sınırları

En az aşağıdaki sınırları haritala:

1. Public internet → Cloudflare edge.
2. Cloudflare edge → origin.
3. Public web → Go backend.
4. Go backend → MariaDB.
5. Go backend → Rust safety-engine.
6. Go/PHP servisleri → internal API.
7. Browser → HTMX/HTML endpoints.
8. Browser → WebSocket/direct/online.
9. cPanel account → PHP runtime → database.
10. Admin interface → privileged endpoints.
11. CI/CD → build artifact → staging/production.
12. Backup process → encrypted backup storage.

Her sınır için kimlik doğrulama, yetkilendirme, şifreleme, ağ kısıtlaması, logging ve failure behavior tanımla.

## 3.3 Saldırgan profilleri

- Anonim ziyaretçi.
- Kötü niyetli kayıtlı kullanıcı.
- Ele geçirilmiş kullanıcı hesabı.
- Kötü niyetli topluluk üyesi.
- Kötü niyetli Moderator veya Admin.
- Yetkisini kötüye kullanan platform personeli.
- Ele geçirilmiş API anahtarı veya servis hesabı.
- Ele geçirilmiş web uygulaması süreci.
- Origin IP'yi öğrenmiş uzaktaki saldırgan.
- Veritabanına kısıtlı erişim elde etmiş saldırgan.
- Yedek dosyasına erişmiş saldırgan.
- Tedarik zinciri/bağımlılık saldırganı.

## 3.4 Risk değerlendirme yöntemi

Her bulguya şu alanları ver:

- ID: `CRTY-SEC-####`
- Başlık.
- Etkilenen varlık.
- Etkilenen dosya/fonksiyon/endpoint/host.
- Kanıt ve tekrar üretim yöntemi.
- Saldırgan önkoşulu.
- Gizlilik/bütünlük/erişilebilirlik etkisi.
- Olasılık ve etki gerekçesi.
- Risk seviyesi: Critical / High / Medium / Low / Informational.
- Önerilen düzeltme.
- Regresyon testi.
- Durum: Open / Confirmed / Fixed / Mitigated / Accepted / Not Reproducible.
- Düzeltmeyi doğrulayan commit veya test.

CVSS kullanılacaksa vektör ve gerekçeyi yaz; puanı tek başına risk açıklaması olarak kullanma.

---

# 4. ORIGIN IP, DNS VE AĞ GÜVENLİĞİ

## 4.1 Origin IP sızıntısı incelemesi

Cloudflare Proxy kullanılması origin IP'nin otomatik olarak gizli kaldığı anlamına gelmez.

Şunları kontrol et:

- A, AAAA ve CNAME kayıtları.
- DNS-only kayıtlar.
- Eski IP'lere ait unutulmuş alt alan adları.
- Mail, FTP, SSH, panel ve monitoring hostları.
- Eski sunucular ve eski DNS geçmişi.
- Aynı IP üzerinde barınan başka hostlar.
- Reverse DNS.
- TLS sertifika ve yanlış yapılandırma kaynaklı bilgi ifşası.
- HTTP response header ve hata sayfaları.
- Uygulama logları ve frontend bundle'ları.
- WebSocket bağlantı adresleri.
- API response'ları ve debug çıktıları.
- Üçüncü taraf servis callback adresleri.
- E-posta header'ları gibi origin'i açığa çıkarabilecek çıktılar.

Yalnızca yetkili olduğun domain ve sunucular üzerinde inceleme yap. Üçüncü taraf hedeflere izinsiz tarama yapma.

## 4.2 Cloudflare → origin koruması

Uygunluk ve plan desteği doğrulanarak şu seçenekleri değerlendir:

- Proxy'nin gerekli web kayıtlarında etkin olması.
- Origin firewall allowlist: Cloudflare'ın güncel resmi IPv4 ve IPv6 aralıkları.
- Authenticated Origin Pulls veya uygun mTLS yaklaşımı.
- Origin TLS ve doğru sertifika doğrulaması.
- Cloudflare Tunnel; özellikle dışarıya inbound port açmanın uygun olmadığı origin'lerde.
- Gereksiz origin portlarının kapatılması.
- IPv4 ve IPv6 için eşdeğer firewall politikası.
- Origin'in yalnızca tanımlı güvenilir trafik yolunu kabul etmesi.

Cloudflare Tunnel ve normal public-origin+AOP mimarilerinin farklı kullanım şekilleri olduğunu dikkate al. Birlikte kullanım kararı teknik gereksinime göre verilmeli; körlemesine yapılandırma yapma.

Cloudflare IP allowlist kullanılıyorsa listeyi elle tahmin etme. Resmi güncel kaynaktan al, güncelleme prosedürü ve acil durum planı oluştur.

## 4.3 Gerçek istemci IP'si ve proxy başlıkları

- `X-Forwarded-For`, `Forwarded`, `CF-Connecting-IP` ve benzeri başlıkların hangi proxy tarafından ve hangi koşulda üretildiğini doğrula.
- Uygulama yalnızca bilinen/güvenilen reverse proxy'den gelen başlıkları kabul etmelidir.
- Origin doğrudan erişilebiliyorsa istemci sahte forwarded header gönderebilir; bu riski kapat.
- Birden fazla proxy varsa trusted proxy zincirini açıkça tanımla.
- Header'dan IP okuma kodunda boş, birden fazla, IPv4-mapped IPv6 ve hatalı değer durumlarını test et.
- Gerçek istemci IP'sini kullanmak ile IP'yi uygulama kullanıcılarından gizlemek farklı konulardır.

## 4.4 IP gizliliği sınırları

Origin IP, doğru mimariyle public ziyaretçilerden gizlenebilir; fakat Cloudflare, sunucu sağlayıcısı, ağ operatörü ve yetkili altyapı yöneticileri bağlantı metadatasını görebilir. Uygulama, ziyaretçilerin birbirinin IP'sini görmesini engelleyebilir ve loglarda IP saklamayı sınırlandırabilir. Ağ sağlayıcılarından mutlak görünmezlik vaat etme.

## 4.5 cPanel sınırlamaları

cPanel hostingde firewall, inbound port, Tunnel daemon, reverse proxy veya servis süreçleri için gerekli yetkiler olmayabilir.

- Gerçek hosting planı ve cPanel özelliklerini incele.
- Node/Python/Go/Rust desteğini varsayma.
- Hosting kullanıcısının sahip olmadığı root yetkisini kullanmaya çalışma.
- Origin firewall kuralı eklenemiyorsa bunu açıkça raporla.
- Kritik backend ve veritabanı public erişim kısıtlaması sağlayamayan hostta ise kontrollü mimari alternatif öner; izinsiz taşıma yapma.

---

# 5. DDOS, BOT VE KAYNAK TÜKETİMİ DAYANIKLILIĞI

## 5.1 Tehdit sınıfları

- Ağ/transport seviyesinde hacimsel DDoS.
- TCP/UDP connection exhaustion.
- HTTP request flood.
- HTTP/2 veya HTTP/3 kaynak tüketimi.
- Slow request / slowloris benzeri davranış.
- Login/register brute-force ve credential stuffing.
- API abuse ve pahalı sorgu tetikleme.
- WebSocket connection/message flood.
- Dosya upload/download abuse.
- Arama, export ve pagination abuse.
- Bot kayıtları ve spam.
- Dağıtık proxy/VPN üzerinden rate-limit atlatma.

## 5.2 Edge koruması

Cloudflare hesabı ve gerçek plan özellikleri kontrol edilerek:

- DDoS koruma durumunu doğrula.
- WAF managed rules ve custom rules'ları incele.
- Rate limiting kurallarını endpoint ve yöntem bazında gözden geçir.
- Bot koruması özelliklerinin planda mevcut olup olmadığını kontrol et.
- Cache kurallarının private veya authenticated içeriği yanlışlıkla cache'lemediğini doğrula.
- Emergency/under-attack davranışının gerçek kullanıcı akışını nasıl etkilediğini test ortamında değerlendir.
- Origin IP sızıntısı riskini ve bypass yolunu ayrıca denetle.

Edge kuralı uygulama güvenliği yerine geçmez. Bir saldırgan IP değiştirirse, geçerli hesap kullanırsa veya endpoint'in pahalı iş mantığını tetiklerse uygulama katmanı da korunmalıdır.

## 5.3 Uygulama limitleri

Bütün pahalı ve state-changing endpoint'ler için gerekli olduğunda:

- İstek gövdesi boyut limiti.
- Header ve URL boyutu limiti.
- Handler timeout.
- DB query timeout.
- Connection pool üst sınırı.
- Eşzamanlı iş sayısı sınırı.
- Pagination üst sınırı.
- Export kayıt sayısı ve süre sınırı.
- WebSocket bağlantı sayısı ve mesaj limiti.
- Dosya boyutu ve tür limiti.
- Login/register ve password reset limitleri.
- Kullanıcı, hesap, session, endpoint ve IP sinyallerini birlikte değerlendiren abuse kontrolleri.
- Dağıtık instance'lar arasında tutarlı limit depolaması.

Tek başına IP rate-limit kullanma. NAT ve mobil ağların yanlış pozitif etkisini değerlendir. IP bazlı limit, hesap bazlı limit ve davranış tabanlı kontrolü birbirinin yerine değil birlikte kullan.

## 5.4 DDoS test güvenliği

Gerçek üretim domain'ine flood, stres, bağlantı exhaustion veya DDoS simülasyonu çalıştırma. Yük ve dayanıklılık testi yalnızca izole, yetkili staging ortamında ve tanımlı eşiklerle yapılır. Test planı; hedef, zaman aralığı, üst limit, durdurma eşiği ve iletişim kişisini içermelidir.

---

# 6. MARIADB / MYSQL GÜVENLİĞİ

Veritabanı güvenliği en yüksek öncelikli alanlardan biridir.

## 6.1 Şema ve veri envanteri

Önce gerçek MariaDB sürümünü, storage engine'leri, tabloları, kolonları, indexleri, foreign key'leri, trigger'ları, view'ları, event'leri, kullanıcıları ve grant'leri incele.

Verileri sınıflandır:

- Public.
- Internal.
- Confidential.
- Restricted / highly sensitive.

E-posta, telefon, private message, parola hash, token, recovery code ve audit verilerinin sınıfını açıkça belirle.

## 6.2 SQL Injection ve query safety

Bütün SQL erişim yollarını ara:

- String concatenation ile query üretimi.
- `fmt.Sprintf` benzeri sorgu birleştirme.
- PHP string interpolation.
- Dinamik `ORDER BY`, tablo adı veya kolon adı.
- `LIKE`, `REGEXP`, arama ve filtreler.
- Admin raporları ve export sorguları.
- Pagination ve `LIMIT`.
- Raw query ve ORM escape bypass'ları.

Kurallar:

- Değerleri prepared/parameterized statement ile bağla.
- SQL identifier parametrelenemiyorsa güvenilir allowlist kullan.
- Kullanıcı girdisini query parçası olarak çalıştırma.
- DB hata mesajlarını kullanıcıya gösterme.
- Sadece input validation'a güvenme; query parametrelemesi esas olmalı.
- Her kritik sorgu için güvenlik regresyon testi ekle.

## 6.3 Least privilege ve servis izolasyonu

Go, Rust, PHP, worker, migration ve raporlama süreçlerinin hangi DB hesabını kullandığını çıkar.

- Runtime hesabı root olmamalı.
- Her servis için mümkün olduğunca ayrı DB kullanıcısı ve dar grant kapsamı kullan.
- `FILE`, `SUPER`, `GRANT OPTION`, `CREATE USER`, gereksiz `DROP` ve yönetim yetkilerini incele.
- Migration hesabını runtime hesabından ayır.
- Read-only işlemler için ayrı read-only hesap değerlendir.
- Uygulama DB hesabının yalnızca gerekli host/interface üzerinden bağlantı kurmasını sağla.
- DB yönetim panelini public internete açma.

Yetki azaltımı öncesinde tüm gerçek query ve migration ihtiyaçlarını belirle; tahmin ederek grant kaldırma.

## 6.4 Ağ ve transport

- MariaDB portunun public internete açık olup olmadığını kontrol et.
- `bind-address`, firewall, IPv4/IPv6 ve hosting ağını incele.
- Servisler arası bağlantıda TLS gereksinimini değerlendir.
- DB kullanıcılarının host tanımlarını incele.
- Gereksiz remote login'leri kapatma planı hazırla.
- Connection timeout, pool sınırı ve query timeout yapılandırmalarını gözden geçir.

## 6.5 Hassas veri

- Parolalar düz metin saklanmaz.
- Parola hashing için uygun, güncel ve bakımı yapılan password-hashing algoritması/kütüphanesi kullanılır; Argon2id uygun ortamlarda değerlendirilebilir.
- Token ve recovery code'lar mümkünse veritabanında yalnızca doğrulama için gereken biçimde tutulur; yüksek entropili token'lar hashlenerek saklanabilir.
- Gereksiz kişisel veri tutulmaz.
- Loglara özel mesaj, parola, token veya hassas alan yazılmaz.
- Şifreleme ihtiyacı veri sınıfına göre belirlenir; anahtarlar DB ile aynı yerde tutulmaz.

## 6.6 Backup güvenliği

- Backup web root dışında tutulmalı.
- Backup dosyaları HTTP ile public erişilebilir olmamalı.
- Dosya izinleri en az yetkiyle verilmelidir.
- Backup güçlü ve uygun şifreleme ile korunmalıdır.
- Şifreleme anahtarı backup dosyasıyla aynı yerde tutulmamalıdır.
- Backup erişimi audit edilmelidir.
- Backup oluşturma, kopyalama, indirme ve silme olayları takip edilmelidir.
- Backup integrity kontrolü ve periyodik restore testi yapılmalıdır.
- Eski ve unutulmuş yedekler envantere alınmalıdır.
- Test ortamına gerçek veri taşınacaksa maskeleme ve erişim sınırı uygulanmalıdır.

Backup'ın şifreli olması, uygulama veya sunucu hesabı ele geçirildiğinde tüm riski ortadan kaldırmaz. Anahtar yönetimini ayrıca değerlendir.

## 6.7 MariaDB operasyon güvenliği

- Migration idempotency ve rollback planı.
- Transaction sınırları.
- Locking ve race condition kontrolü.
- Audit yazımıyla kritik değişikliğin atomikliği.
- DB restore tatbikatı.
- Disk doluluğu ve binlog/backup retention.
- Yetkisiz export ve bulk read tespiti.

---

# 7. AUTHENTICATION — LOGIN, REGISTER, OAUTH2 VE OIDC

Kimlik doğrulama kodunu mevcut gerçek akış üzerinden incele. Gerekmedikçe mevcut kullanıcı hesaplarını veya API sözleşmelerini değiştirme.

## 7.1 Login ve register

- Kullanıcı enumeration riskini değerlendir.
- Generic error response kullanılması gereken yerleri belirle.
- Brute-force ve credential stuffing koruması uygula.
- Parola politikalarını kullanıcı deneyimini bozmayacak şekilde değerlendir.
- Parola reset token'ları kısa ömürlü, tek kullanımlık ve tahmin edilemez olmalı.
- E-posta doğrulama token'ları tek kullanımlı ve süreli olmalı.
- Login sonrası session ID yenilenmeli.
- Hassas hesap değişiklikleri yeniden kimlik doğrulama isteyebilir.
- Account lockout mekanizmasının DoS aracı olarak kötüye kullanılmasını önle.

## 7.2 Parola saklama

- Plaintext veya reversible encryption ile parola saklama.
- Güncel ve denetlenmiş password hashing kütüphanesi kullan.
- Argon2id gibi uygun algoritma ve parametreleri ortamın kapasitesine göre belirle.
- Salt üretimi kütüphaneye bırakılmalı; sabit salt kullanma.
- Eski hash formatları için güvenli ve kontrollü migration planı oluştur.
- Parolaları loglama veya analitik event'lerine ekleme.

## 7.3 Session güvenliği

Cookie tabanlı session kullanılıyorsa:

- `Secure`.
- `HttpOnly`.
- Uygun `SameSite`.
- Doğru `Domain` ve `Path`.
- Makul idle ve absolute expiration.
- Server-side invalidation.
- Login ve privilege change sonrası session rotation.
- Logout sonrası gerçek revocation.
- Password reset ve şüpheli olaylarda session revocation politikası.

Session token'ı URL, referrer, log veya frontend local storage içinde gereksiz yere tutma. Token saklama yöntemi gerçek mimariye göre değerlendirilmeli; tek tip reçete uygulama.

## 7.4 OAuth 2.0 / OpenID Connect

OAuth2 authorization ve OIDC authentication görevlerini ayır.

Uygun flow ve client türü için:

- Authorization Code Flow.
- PKCE `S256`.
- Exact redirect URI matching.
- `state` validation.
- OIDC için `nonce` validation.
- Issuer ve audience validation.
- Signature validation.
- Algoritma allowlist.
- Token expiration ve not-before.
- Refresh token rotation ve reuse detection.
- Revocation.
- Scope/audience kontrolü.
- Güvenli client secret storage.
- Open redirect önlemleri.
- Authorization code tek kullanımlılığı.

JWT payload'ının şifreli olduğunu varsayma. İmzayı, issuer'ı, audience'ı ve süreyi doğrula. Kullanıcı tarafından gönderilen `alg`, `kid`, `iss`, `aud` gibi alanları doğrulamadan kabul etme.

## 7.5 MFA ve passkeys

- WebAuthn/passkeys uygunluğu değerlendir.
- TOTP/MFA gerekiyorsa recovery akışını güvenli tasarla.
- Recovery code'ları tek kullanımlık ve güvenli sakla.
- MFA ekleme/kaldırma işlemlerini audit et.
- MFA devre dışı bırakma için güvenli yeniden doğrulama uygula.
- Admin ve yüksek riskli işlemlerde step-up authentication değerlendir.

## 7.6 Hesap kurtarma

Hesap kurtarma, login kadar güçlü korunmalı. E-posta veya telefon tek başına yeterli güvence sayılmamalı; saldırganın hesabı ele geçirmesine yol açabilecek sosyal mühendislik yolları incelenmeli.

---

# 8. AUTHORIZATION — PLATFORM RBAC VE COMMUNITY RBAC

## 8.1 Ayrım

- Platform Admin, Community Owner ile aynı rol değildir.
- Platform Moderator otomatik olarak tüm topluluklarda moderator değildir.
- Community rolü yalnızca ilgili `community_id` kapsamında geçerlidir.
- Client'tan gelen `user_id`, `role`, `owner_id` veya permission listesine güvenilmez.
- Kullanıcının gerçek kimliği doğrulanmış server-side session/token üzerinden alınır.

## 8.2 Her istek için authorization

Her hassas route şu soruları cevaplamalı:

1. Kimlik doğrulandı mı?
2. Kaynak mevcut mu?
3. Kaynak hangi topluluğa/hesaba ait?
4. İşlemi yapan kullanıcı bu kaynağa erişebilir mi?
5. İstenen eylem için yeterli yetki var mı?
6. Üyelik/rol/session hâlâ geçerli mi?
7. İşlem audit gerektiriyor mu?
8. Kontrol sırasında hata oluştu mu?

Yetki kontrolü frontend'de değil, server-side uygulanır. Her nesne endpoint'inde BOLA/IDOR testleri bulunmalıdır.

## 8.3 Sabit rol politikaları

Owner:
- Topluluk ayarları ve sahiplik.
- Yönetici/moderatör atama.
- Üye ve kanal yönetimi.
- Moderasyon.
- Sahiplik devri.

Admin:
- İzin verilen topluluk ayarları.
- Üye ve kanal yönetimi.
- Moderatör atama/kaldırma; Owner üzerinde yetki elde edemez.
- Owner atayamaz veya kaldıramaz.

Moderator:
- Yalnızca kendi topluluğundaki moderasyon.
- Şikâyet ve içerik denetimi.
- Tanımlı kapsamda uyarı/kısıtlama.
- Başka toplulukların moderation ve audit kayıtlarını göremez.

Member:
- Erişimi olan public/community/private kanallar ve izin verilen işlemler.
- Yönetim yetkisi yoktur.

Gerçek uygulamadaki rol hiyerarşisini ve istisnaları dokümanla karşılaştır. Yeni yetki icat etme.

## 8.4 Kanal erişimi

- URL/ID bilmek erişim sağlamaz.
- Private channel history sadece açık yetkilendirmeyle görüntülenir.
- Search sonuçları yetkisiz private içerikleri ifşa etmez.
- Mesaj okuma, gönderme, düzenleme, silme ayrı ayrı authorization kontrolünden geçer.
- WebSocket subscribe, publish ve history fetch ayrı ayrı kontrol edilir.
- Üyelik iptalinde aktif socket ve cache yetkisi geçersizleşmelidir.
- Cache key'leri kullanıcı/rol/topluluk sınırlarını karıştırmamalıdır.

## 8.5 Audit

Kritik rol ve sahiplik değişiklikleri transaction içinde audit ile birlikte yapılmalıdır. Audit yazımı başarısızsa kritik rol değişikliği commit edilmemelidir. Audit kayıtlarında parola/token gibi secret bulunmamalıdır.

---

# 9. GO BACKEND SECURITY

Bütün Go handler, middleware, worker ve internal servis iletişimini incele.

## 9.1 HTTP ve middleware

- Authentication ve authorization middleware sırası.
- Request ID/correlation ID.
- Body size limit.
- Read/write/idle timeout.
- Context deadline.
- Header limitleri.
- Method allowlist.
- CORS allowlist.
- CSRF koruması (cookie-authenticated state-changing request'lerde).
- Security headers.
- Güvenli error mapping.
- Production debug/pprof erişim sınırı.

## 9.2 Input/output

- Tüm dış girdiyi untrusted kabul et.
- Şema bazlı validation uygula.
- Boyut, uzunluk, format ve enum sınırları koy.
- Mass assignment riskini önle; request DTO'larını DB modelinden ayır.
- Kullanıcıya stack trace/SQL error/path/secret döndürme.
- Response'larda gereksiz alan döndürme.
- Go `html/template` contextual escaping davranışını koru.
- `template.HTML` gibi escape'i devre dışı bırakan kullanımları gerekçelendirilmiş allowlist ile sınırla.

## 9.3 Concurrency ve kaynak yönetimi

- Race condition.
- Goroutine leak.
- Unbounded goroutine creation.
- Connection pool exhaustion.
- Unbounded channel/buffer.
- Retry storm.
- Lock ordering/deadlock.
- Cancellation propagation.
- Graceful shutdown.

## 9.4 Dosya ve ağ

- Path traversal.
- SSRF.
- Redirect validation.
- DNS rebinding riskleri.
- Internal metadata endpoint erişimi.
- Arbitrary file read/write.
- Command execution.
- Archive extraction path traversal.

---

# 10. RUST SAFETY-ENGINE SECURITY

Rust safety-engine ayrı güven sınırı olarak ele alınmalıdır.

İncele:

- Go ↔ Rust IPC/API protokolü.
- Input schema validation.
- Serialization/deserialization.
- `unsafe` bloklar ve FFI.
- Panic handling.
- Memory/resource limits.
- Timeout ve cancellation.
- Dependency/yank/advisory durumu.
- File/network access.
- Servis hesabı ve OS permissions.
- Rust servisinin doğrudan public erişime açık olup olmadığı.

Güvenlik kuralları:

- Rust servisinin bellekte güvenli olması business authorization'ı garanti etmez.
- Safety-engine'e gelen tüm input untrusted kabul edilir.
- Go katmanındaki authorization, Rust servisi çağrılırken kaybolmamalıdır.
- Internal service request'leri authenticated olmalı veya dar kapsamlı network/OS boundary ile sınırlandırılmalıdır.
- `unsafe` kullanımı açıklanmalı ve test edilmelidir.
- Panic kullanıcı verisi veya secret içeren log üretmemelidir.

---

# 11. PHP VE CPANEL SECURITY

Gerçek PHP sürümünü, SAPI, handler, `php.ini`, Composer bağımlılıklarını ve cPanel'in sunduğu özellikleri incele.

Kontroller:

- `display_errors` production'da kapalı.
- Hata logları public web root dışında.
- Session cookie güvenliği.
- CSRF ve XSS.
- SQL prepared statements.
- File inclusion ve path traversal.
- Unsafe deserialization.
- Command execution.
- Upload validation.
- Include path ve autoload güveni.
- Composer dependency audit.
- Secret ve config dosyalarının web root dışına alınması.
- Dosya izinlerinin least privilege olması.
- PHP execution'ın upload klasörlerinde engellenmesi.
- Gereksiz PHP extension ve fonksiyonlarının değerlendirilmesi.
- cPanel cron/job ve backup erişimleri.

Hosting sağlayıcısının root/firewall/proxy/Tunnel yetkisi vermediği konularda bunu raporla; yapılandırma yapılmış gibi gösterme.

---

# 12. RENDERED HTML, RENDEX, HTMX VE BROWSER SECURITY

## 12.1 XSS

İncele:

- Stored XSS.
- Reflected XSS.
- DOM-based XSS.
- Attribute injection.
- URL injection.
- Unsafe template helper'ları.
- Kullanıcı mesajlarının render edilmesi.
- Markdown/BBCode veya rich-text sanitizer'ları.
- HTMX response fragment'leri.
- `innerHTML`, `outerHTML`, `insertAdjacentHTML` ve benzeri DOM sink'leri.

Kurallar:

- Çıktı bağlamına uygun escaping kullan.
- Güvenilmeyen HTML'yi doğrudan trusted HTML kabul etme.
- Sanitizer gerekiyorsa bakımı yapılan, allowlist tabanlı kütüphane kullan.
- Sanitizer bypass testleri ekle.
- CSP'yi kademeli ve uyumlu şekilde uygula.

## 12.2 HTMX

- HTMX isteği normal browser isteğinden daha güvenilir değildir.
- Bütün state-changing istekler CSRF kontrolünden geçmelidir.
- `HX-Request` başlığı authentication veya authorization kanıtı değildir.
- HTMX response'ları hassas veri içermemelidir.
- Redirect, trigger ve fragment response'larında veri sızıntısı kontrolü yap.
- Private içerik yanlış cache edilmemelidir.

## 12.3 Security headers

Uygun şekilde değerlendir:

- Content-Security-Policy.
- Strict-Transport-Security.
- X-Content-Type-Options.
- Referrer-Policy.
- Frame-ancestors / clickjacking koruması.
- Permissions-Policy.

CSP önce Report-Only modunda ölçülebilir; inline script, HTMX ve mevcut asset yapısına uygun güvenli politika oluştur. Test etmeden production'da mevcut arayüzü bozacak kural uygulama.

## 12.4 Cache güvenliği

- Authenticated HTML ve API response'ları public cache'e girmemeli.
- `Cache-Control` davranışını hassas endpoint'lerde doğrula.
- Cloudflare cache key'leri session ve kullanıcı sınırlarını karıştırmamalı.
- Private channel ve DM response'ları ortak cache üzerinden sunulmamalı.
- Purge/invalidation davranışını test et.

---

# 13. WEBSOCKET, DIRECT, ONLINE VE SES SERVİSLERİ

Her gerçek zamanlı servis için ayrı bir threat model oluştur.

Denetlenecek adımlar:

1. Handshake öncesi authentication.
2. Origin doğrulaması (ancak tek başına authentication değildir).
3. Session/token expiry.
4. Her channel subscription için authorization.
5. Her publish/message için authorization.
6. Her history fetch için authorization.
7. Payload schema ve max size.
8. Per-user/per-connection rate limit.
9. Concurrent connection limit.
10. Reconnect/backoff davranışı.
11. Membership revoke/kick/ban sonrası socket kapatma veya erişimi anında iptal etme.
12. Cross-community isolation.
13. Logging'de token ve message content sızıntısını önleme.

Direct signaling servisi yalnızca gerçekten gerekli internal interface'te dinlemeli. Public bind gerekiyorsa authentication, authorization, rate limiting ve abuse controls açık olmalıdır.

Cable ses servisi dahil, her serviste permission logic kopyaları varsa tek bir merkezi politika veya güvenli, test edilen ortak sözleşme kullanma imkânını değerlendir. Servisleri refactor ederken mevcut protokolü bozma.

---

# 14. API SECURITY

Mevcut API endpoint'lerinin envanterini çıkar:

- Method.
- Route.
- Authentication gereksinimi.
- Authorization policy.
- Request schema.
- Response schema.
- Hassas veri sınıfı.
- Rate limit.
- Cache davranışı.
- Audit gereksinimi.
- Çağrıldığı frontend/servis.

Kontroller:

- BOLA/IDOR.
- Broken Function Level Authorization.
- Broken Object Property Level Authorization.
- Mass assignment.
- Excessive data exposure.
- Unrestricted resource consumption.
- SSRF.
- Security misconfiguration.
- Improper inventory/version management.
- Unsafe third-party API consumption.
- CORS misconfiguration.
- CSRF.
- Replay.
- Improper token validation.

Her API endpoint için erişim tablosu üret. Public endpoint'leri de gerekçelendir ve abuse limitleri ekle.

Kullanıcıya yalnızca ihtiyacı olan property'leri döndür. DB modelini doğrudan JSON response olarak serialize etme.

---

# 15. FILE, MEDIA VE EXPORT SECURITY

- Dosya türünü yalnızca uzantı veya client MIME ile belirleme.
- Dosya boyutu ve toplam kullanıcı kotası belirle.
- Random/opaque storage key kullan.
- Dosya adını filesystem path olarak kullanma.
- Archive extraction path traversal kontrolü yap.
- Upload dizininde script execution engelle.
- Private dosyalar için object-level authorization uygula.
- Public linklerin tahmin edilemez ve gerekirse süreli olmasını sağla.
- Export ve bulk download işlemlerine ayrı yetki ve limit uygula.
- Zararlı dosya taraması gerekiyorsa izolasyon ve timeout kullan.
- Görsel/video metadata ve içerik türü risklerini değerlendir.

---

# 16. SECRETS, CONFIGURATION VE ENVIRONMENT

Repository, git history, build artifact, log, public directory ve frontend bundle içinde secret taraması yap.

Aranacaklar:

- DB credentials.
- JWT/OIDC signing keys.
- OAuth client secret.
- Cloudflare token.
- OVH API credentials.
- SMTP credentials.
- SSH private keys.
- Webhook secrets.
- Backup encryption keys.
- Internal service credentials.

Secret bulunduğunda:

1. Değerin kendisini rapora yazma.
2. Hangi dosya/commit/artifact içinde olduğunu bildir.
3. Kullanıldığı servisleri belirle.
4. Revoke/rotation planını hazırla.
5. Bağımlı servislerin geçişini planla.
6. Eski değerin git history ve artifact'larda kalma riskini belirt.
7. Kullanıcı onayı olmadan production secret rotation yapma.

`.env` dosyalarının yanlışlıkla commit edilmesini engelle. Örnek config dosyalarında gerçek değer kullanma. Frontend'e gönderilen tüm config değerlerinin public olduğunu varsay.

---

# 17. DATA LEAKAGE, PRIVACY VE BULK ACCESS

Kullanıcı verisini kaynağa göre ve hassasiyetine göre sınıflandır.

Özellikle:

- User/account tablosu.
- E-posta ve telefon.
- DM ve grup mesajları.
- Mesaj ekleri.
- Moderasyon/şikâyet verileri.
- Session ve token kayıtları.
- Audit kayıtları.
- Dosyalar ve export'lar.
- Backup'lar.

Kontroller:

- Yetkisiz toplu kullanıcı listeleme.
- IDOR ile kullanıcı profil/veri okuma.
- Search endpoint üzerinden scraping.
- Pagination sınırlarının atlatılması.
- Export ve download endpoint'leri.
- Admin paneli veri sızıntısı.
- Log ve hata mesajlarında PII.
- Cache ve CDN üzerinden private response sızıntısı.
- Backup ve temporary file exposure.
- Kullanıcı tarafından silinen verinin retention kurallarına aykırı saklanması.

Anormal veri erişimi sinyalleri:

- Kısa sürede olağandışı kayıt sayısı okunması.
- Bir hesabın çok farklı kullanıcı kayıtlarına erişmesi.
- Normal olmayan mesaj geçmişi sorguları.
- Olağandışı export.
- Beklenmeyen büyük outbound transfer.
- Backup indirme veya kopyalama.

Bu sinyaller için eşik ve alarm oluştur; false positive ve privacy etkisini değerlendir. IP adresi veya kullanıcı davranış verisini gereksiz süre saklama.

---

# 18. DEPENDENCY, SUPPLY CHAIN VE BUILD SECURITY

Go:
- `go.mod` / `go.sum` incele.
- Bilinen zafiyet taraması.
- Güncelleme ve minimum desteklenen sürüm politikası.
- Gereksiz dependency'leri çıkarma değerlendirmesi.

Rust:
- `Cargo.lock` kontrolü.
- Advisory/audit taraması.
- `cargo deny` veya uygun lisans/advisory kontrolü.
- Build script ve proc-macro güvenliği.

PHP:
- `composer.lock`.
- `composer audit` veya güncel eşdeğeri.
- Composer script'leri ve dependency kaynağı.

JavaScript:
- Lockfile.
- Dependency audit.
- Install script'leri.
- Bundle içine secret veya debug kodu girmesi.

Genel:
- Lockfile commit edilmesi.
- Reproducible build.
- CI token least privilege.
- Build artifact integrity.
- Release provenance/signing ihtiyacı.
- Branch protection ve review.
- CI loglarında secret redaction.
- Deployment credentials ayrımı.

Bir tarayıcının bulduğu her dependency uyarısını otomatik olarak exploitable açık sayma; sürüm, kullanım yolu, etki ve mitigations doğrula.

---

# 19. FORMAL METHODS, INVARIANTS VE PROPERTY-BASED TESTING

Formal verification ihtiyacını gerçek kritik mantığa odakla. Yeni bir dil eklemek zorunlu değildir.

Öncelikli invariants:

- Bir kullanıcının topluluk rolü başka topluluğa etki etmez.
- Platform rolü otomatik topluluk rolü oluşturmaz.
- Client tarafından gönderilen user ID/role yetki kaynağı değildir.
- Member yönetim yetkisi kazanamaz.
- Moderator yönetici yetkisi kazanamaz.
- Admin Owner atayamaz veya kaldıramaz.
- Son Owner kaldırılamaz.
- Ownership transfer atomik ve audit'li olmalıdır.
- Authorization kontrolü hata verirse işlem reddedilir.
- Private channel sadece yetkili kullanıcıya görünür.
- Üyelik kaldırıldığında yeni ve mevcut gerçek zamanlı erişim iptal olur.
- Audit başarısızsa kritik rol değişikliği commit edilmez.

Önce mevcut dillerde:

- Table-driven tests.
- Property-based tests.
- Fuzz tests.
- State-machine tests.
- Concurrency/race tests.
- Database integration tests.

uygula.

Ada/SPARK, F# veya başka bir formal yöntem ancak belirli bir kritik invariant için açık fayda sağlıyorsa önerilebilir. Formal verification yapılmadıysa “kanıtlandı” denmemelidir.

---

# 20. GÜVENLİK TESTLERİ VE CI GATES

Test araçlarını repository ve runtime ile uyumlu seç. Araç isimlerini kurulu veya erişilebilir değilse varmış gibi kullanma.

## 20.1 Go

- `gofmt`.
- `go test ./...`.
- Uygun paketlerde `go test -race ./...`.
- `go vet ./...`.
- Static analysis.
- Handler/authz regression tests.
- Fuzz tests.

## 20.2 Rust

- `cargo fmt --check`.
- `cargo test`.
- `cargo clippy`.
- Dependency advisory audit.
- Unsafe code review.
- Fuzz tests, uygun harness varsa.

## 20.3 PHP

- PHP syntax check.
- Composer dependency audit.
- Mevcut test runner.
- PHPStan/Psalm gibi statik analiz, proje uyumluluğuna göre.
- Authentication/session/SQL regression tests.

## 20.4 JavaScript / templates

- Syntax checks.
- Bundle/source consistency.
- Template escaping testleri.
- DOM XSS sink incelemesi.
- CSP Report-Only değerlendirmesi.
- HTMX CSRF ve authorization testleri.

## 20.5 MariaDB

- Gerçek MariaDB test sürümü.
- Migration testleri.
- Transaction/rollback testleri.
- Constraint/index testleri.
- Least privilege testleri.
- Backup restore testi.
- Concurrency testleri.

## 20.6 Security regression

Her bulunan açık için:

1. Önce mümkünse açığı gösteren başarısız test yaz.
2. Düzeltmeyi uygula.
3. Aynı testi tekrar çalıştır.
4. Başka kullanıcı/rol/tenant varyasyonlarını ekle.
5. İlgili tüm test paketlerini çalıştır.

---

# 21. MONITORING, AUDIT VE INCIDENT RESPONSE

## 21.1 Loglama

Loglar:

- Parola içermez.
- Session token içermez.
- Authorization header içermez.
- API secret içermez.
- Gereksiz özel mesaj veya PII içermez.
- Stack trace'i public response'a taşımaz.

Gerekli alanlar:

- Timestamp.
- Request/correlation ID.
- Service/component.
- Action.
- Actor ID (uygun pseudonymous/internal ID).
- Resource ID (hassasiyetine göre).
- Outcome.
- Policy decision.
- Error category.

IP adresi kaydı gerekiyorsa amacını, retention süresini ve erişim yetkisini tanımla.

## 21.2 Audit

Audit logları hassas yönetim ve güvenlik işlemlerini kapsamalı. Uygulama kullanıcısı audit kaydını değiştirememeli. Audit mekanizmasının kendisi de yetki, saklama, bütünlük ve yedekleme denetimine tabi olmalı.

## 21.3 Olay müdahalesi

Olay anında:

1. Etkilenen sistem ve zaman aralığını belirle.
2. Log ve delilleri koru; üzerine yazılmalarını engelle.
3. Etkilenen hesapları, token'ları ve servis kimliklerini belirle.
4. Gereken erişimleri kontrollü biçimde izole et.
5. Veri kapsamını belirle.
6. Yasal/kurumsal bildirim gerekliliklerini yetkili kişilerle değerlendir.
7. Temiz yedekten geri dönüşü doğrula.
8. Açığı gider ve regression test ekle.
9. Olay sonrası rapor hazırla.

Olay incelemesi sırasında logları temizleme, geçmişi değiştirme veya delilleri silme.

---

# 22. ÖZEL OLARAK İNCELENECEK KRİTİK API VE SERVİS ALANLARI

Mevcut route'ları koddan çıkar; aşağıdaki örnekler yalnızca daha önce bildirilen isimlerdir ve güncel oldukları varsayılmamalıdır:

- `/!api/community/members/*`
- `/!api/community/roles/*`
- `/!api/community/ownership/transfer`
- `/!api/community/audit/*`
- `/!api/community/channel/permission`
- `/!api/community/moderation/*`
- `/!api/permission/*`
- `/!api/member/list`
- `/!direct-signal`

Her route için:

- Authn.
- Authz.
- CSRF.
- Input validation.
- Object ownership.
- Rate limit.
- Audit.
- Response data minimization.
- Timeout/resource bounds.
- Error behavior.

kontrol et.

---

# 23. GÜVENLİ GELİŞTİRME VE GIT KURALLARI

Her görev başlangıcında:

```bash
git status --short --branch
git branch --show-current
git log -8 --oneline --decorate
```

Gerekirse commit içeriğini incele:

```bash
git show --stat <commit>
git show --format=fuller <commit>
```

Kurallar:

- Kullanıcının mevcut değişikliklerini koru.
- Çalışma ağacında beklenmeyen değişiklik varsa üzerine yazma.
- Force push yapma.
- Kullanıcı istemeden branch değiştirme veya main'e merge etme.
- Kullanıcı istemeden commit/push yapma.
- Generated bundle'ları yalnızca proje build süreci gerektiriyorsa güncelle.
- Build ve bundle çıktılarında secret araması yap.
- Büyük refactor yerine küçük, gözden geçirilebilir değişiklik yap.
- Migration için hem uygulanabilirlik hem rollback planı sun.

Commit mesajı açık, kapsamı dar ve gerçek değişikliği yansıtmalıdır.

---

# 24. ÖNERİLEN DOKÜMANTASYON YAPISI

Repository'de mevcut dokümantasyon yapısını incele; varsa dosyaları güncelle, yoksa uygun yerde oluştur.

Önerilen dosyalar:

- `docs/SECURITY-ARCHITECTURE.md`
- `docs/SECURITY-THREAT-MODEL.md`
- `docs/SECURITY-AUDIT.md`
- `docs/SECURITY-ASSET-INVENTORY.md`
- `docs/SECURITY-INCIDENT-RESPONSE.md`
- `docs/SECURITY-DEPLOYMENT-CHECKLIST.md`
- `docs/DATABASE-SECURITY.md`
- `docs/AUTHENTICATION-SECURITY.md`
- `docs/AUTHORIZATION.md`
- `docs/ORIGIN-PROTECTION.md`
- `docs/WEBSOCKET-SECURITY.md`
- `docs/SECURITY-TESTING.md`

Dosyaları sırf listeyi tamamlamak için boş veya kopya içerikle oluşturma. Her doküman gerçek uygulama bilgisi içermelidir.

---

# 25. UYGULAMA AŞAMALARI

## Aşama 0 — Repository ve ortam keşfi

- Git durumu.
- Proje yapısı.
- Runtime sürümleri.
- Build/test komutları.
- Gerçek deployment mimarisi.
- Veritabanı bağlantı noktaları.
- Secret'ları göstermeden config envanteri.

## Aşama 1 — Salt okunur güvenlik denetimi

Hiçbir kod veya canlı sistem değişikliği yapmadan:

- Attack surface çıkar.
- Threat model oluştur.
- DB ve backup erişimlerini incele.
- Authentication/authorization akışlarını çıkar.
- API ve WebSocket route envanteri oluştur.
- Origin ve Cloudflare mimarisini mevcut erişilebilir kanıtlarla incele.
- Açıkları risk seviyesine göre sırala.

Çıktı: kanıtlı audit raporu ve düzeltme planı.

## Aşama 2 — P0/P1 kod düzeltmeleri

Yalnızca onaylanan kapsamda:

- Authentication bypass.
- Authorization bypass.
- SQL injection.
- BOLA/IDOR.
- Secret leakage.
- Public backup exposure.
- Critical file access.
- Cross-community data access.

Önce regression testi, sonra düzeltme.

## Aşama 3 — P2 hardening

- Rate limiting.
- WebSocket hardening.
- XSS/CSRF.
- Request size/time limits.
- Cache isolation.
- Security headers.
- Logging ve audit.

## Aşama 4 — DB, origin ve deployment hardening

- Least privilege.
- Backup encryption/restore.
- Cloudflare-origin protection.
- Firewall/DNS planı.
- cPanel sınırlamaları.

Canlı değişiklikler için ayrı açık onay gerekir.

## Aşama 5 — Test ve doğrulama

- Unit/integration/security tests.
- MariaDB scratch tests.
- Go/Rust/PHP/frontend checks.
- Staging DAST ve kontrollü load test.
- Backup restore.
- Deployment rollback doğrulaması.

## Aşama 6 — Sürekli güvenlik

- CI security gates.
- Dependency update process.
- Secret scanning.
- Scheduled audit.
- Incident response drill.
- Threat model update.

---

# 26. TAMAMLANMA KRİTERLERİ

Aşağıdaki her madde `Pass`, `Fail`, `Not Tested`, `Not Applicable` veya `Blocked` olarak işaretlenmelidir.

## Mimari ve Origin

- [ ] Public attack surface envanteri çıkarıldı.
- [ ] Cloudflare-origin akışı doğrulandı.
- [ ] Origin direct access durumu test edildi veya neden test edilemediği yazıldı.
- [ ] IPv4 ve IPv6 birlikte incelendi.
- [ ] DNS/alt alan adı kaynaklı IP ifşası değerlendirildi.
- [ ] cPanel'in sağlayamadığı kontrol açıkça listelendi.

## Database

- [ ] MariaDB sürüm ve kullanıcıları incelendi.
- [ ] Runtime DB hesapları least privilege açısından denetlendi.
- [ ] SQL Injection yüzeyi incelendi.
- [ ] Public database portu kontrol edildi.
- [ ] Backup konumu ve erişimi incelendi.
- [ ] Backup şifreleme ve anahtar ayrımı doğrulandı.
- [ ] Restore testi yapıldı veya engel belgelendi.

## Identity ve authorization

- [ ] Login/register incelendi.
- [ ] Password hashing doğrulandı.
- [ ] Session cookie ve revocation test edildi.
- [ ] OAuth2/OIDC akışları test edildi.
- [ ] MFA/recovery güvenliği incelendi.
- [ ] Platform ve Community RBAC izolasyonu test edildi.
- [ ] BOLA/IDOR testleri yapıldı.
- [ ] Owner ve rol hiyerarşisi korundu.

## API ve WebSocket

- [ ] Endpoint envanteri tamamlandı.
- [ ] Her hassas endpoint backend authorization uyguluyor.
- [ ] Rate limit ve resource limit'ler incelendi.
- [ ] CSRF/CORS kontrolleri yapıldı.
- [ ] WebSocket handshake/subscribe/publish/history denetlendi.
- [ ] Üyelik iptali aktif bağlantılara yansıyor.

## Browser ve dosyalar

- [ ] Template escaping incelendi.
- [ ] XSS sink'leri incelendi.
- [ ] HTMX istekleri CSRF ve authorization kontrolünden geçiyor.
- [ ] CSP ve security headers değerlendirildi.
- [ ] Dosya upload/download authorization ve path güvenliği test edildi.
- [ ] Private response cache sızıntısı test edildi.

## Supply chain ve operasyon

- [ ] Go/Rust/PHP/JS dependency'leri denetlendi.
- [ ] Git history ve bundle secret taraması yapıldı.
- [ ] CI/CD yetkileri incelendi.
- [ ] Audit ve incident response planı hazırlandı.
- [ ] Bütün test sonuçları kanıtlandı.
- [ ] Kalan riskler ve blokajlar raporlandı.

---

# 27. SON RAPOR ŞABLONU

Her çalışma sonunda aşağıdaki yapıyı kullan:

## 1. Yönetici özeti
- İncelenen kapsam.
- En kritik bulgular.
- Genel durum.
- Üretim etkisi olup olmadığı.

## 2. İncelenen bileşenler
- Dosyalar ve servisler.
- Commit/branch.
- Veritabanı/ortam.
- İncelenemeyen alanlar.

## 3. Bulgular
Her bulgu için:
- ID.
- Risk seviyesi.
- Başlık.
- Dosya/fonksiyon/endpoint.
- Kanıt.
- Etki.
- Düzeltme.
- Test sonucu.

## 4. Değiştirilen dosyalar
- Dosya yolu.
- Değişiklik gerekçesi.
- Güvenlik etkisi.

## 5. Database ve migration
- Şema değişiklikleri.
- Grant değişiklikleri.
- Backup/restore.
- Rollback planı.

## 6. Cloudflare ve origin
- Proxy/WAF/Rate limit durumu.
- Origin firewall/Tunnel/AOP durumu.
- DNS/IPv4/IPv6 bulguları.
- Yapılamayan işlemler.

## 7. Test sonuçları
Her komut ve test için gerçek sonuç:
- PASS.
- FAIL.
- NOT TESTED.
- BLOCKED.

## 8. Kalan riskler
- Giderilmeyen açıklar.
- Kabul edilen riskler.
- Hosting/sağlayıcı kısıtlamaları.
- İzlenmesi gereken alanlar.

## 9. Deployment önerisi
- Ön koşullar.
- Backup.
- Migration.
- Rollback.
- Gerekli onaylar.

## 10. Git bilgisi
- Branch.
- HEAD commit.
- Değişiklik listesi.
- Commit/push yapıldıysa kimliği.
- Commit/push yapılmadıysa açıkça belirt.

---

# 28. KOD AJANINA BAŞLANGIÇ KOMUTU

Bu belgeyi okuduktan sonra göreve şu şekilde başla:

1. Repository'nin gerçek kök dizinini doğrula.
2. `git status --short --branch` çalıştır.
3. Branch, HEAD ve son commit'leri raporla.
4. Çalışma ağacındaki kullanıcı değişikliklerini koru.
5. Proje yapısını çıkar.
6. Go, Rust, PHP, JavaScript/template ve SQL giriş noktalarını belirle.
7. MariaDB şemasını ve authorization akışlarını incele.
8. Cloudflare/cPanel/OVH yapılandırma dosyalarının repository'de bulunan kısmını incele; erişimin olmayan hesap veya panel bilgisi varmış gibi davranma.
9. İlk aşamada yalnızca AUDIT-ONLY çalış.
10. Kanıtlı bulguları ve risk sıralamasını sun.
11. Uygulama aşamasına geçmeden önce değişiklik kapsamını ve riskleri açıkla.

**İlk teslimat:** `docs/SECURITY-AUDIT.md` ve `docs/SECURITY-THREAT-MODEL.md` için gerçek bulgulara dayalı içerik ve önceliklendirilmiş düzeltme planıdır. İlk aşamada kod, veritabanı, DNS, firewall veya production ortamı değiştirilmemelidir.

---

# NİHAİ GÜVENLİK PRENSİBİ

CRTY SECURITY FORTRESS'ın amacı yeni bir programlama dili eklemek veya daha fazla güvenlik ürünü kurmak değildir.

Amaç; mevcut Go, Rust, PHP, MariaDB, Rendex, HTMX, Cloudflare, cPanel ve sunucu altyapısının her katmanını açıkça tanımlanmış güven sınırlarıyla korumaktır.

Bir kullanıcının kimliği doğrulanmış olması, her veriye erişebileceği anlamına gelmez. Bir kullanıcının topluluk üyesi olması, başka topluluğa erişim sağlamaz. Bir API'nin Cloudflare arkasında olması, API'nin güvenli olduğu anlamına gelmez. Bir servisin Rust ile yazılmış olması, onun authorization kontrolünün doğru olduğu anlamına gelmez. Bir yedeğin sunucuda bulunması, güvenli saklandığı anlamına gelmez.

**Her işlem için doğru kimlik, doğru kaynak, doğru yetki, doğru kapsam, doğru veri ve denetlenebilir sonuç zorunludur.**

**CRTY SECURITY FORTRESS — SECURITY FIRST. EVIDENCE ALWAYS. FAIL CLOSED.**
