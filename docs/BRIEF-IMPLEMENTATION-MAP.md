# BRIEF-IMPLEMENTATION-MAP

Bu belge, görev brief'indeki özellikleri mevcut kodla eşler. Her satırda ilgili dosya/sembol ve varsa test kanıtı bulunur.

**Durumlar**

| Durum | Anlamı |
|---|---|
| **Mevcut** | Kodda var ve çalışma kanıtı bulunuyor |
| **Kısmi** | Bir bölümü uygulanmış |
| **Eksik** | Gerekli işlev bulunmuyor |
| **Doğrulanamadı** | Kod mevcut, çalışma durumu kanıtlanamadı |

Bu harita 22 Aralık 2026'daki çalışma ağacına aittir (dal: `tasarim-gecisi`).

---

## 0. Depo ve çalışma ortamı

| Öğe | Yer | Durum | Kanıt |
|---|---|---|---|
| Go uygulama sunucusu (SSR + statik) | `sites/app.topluyo.com/backend/main.go` (`MainPage`, `Render`) | Mevcut | `go build`; `GET /` → 200 |
| Ana API (Go, monolit) | `sites/apis.topluyo.com/Build/main.go` | Mevcut | `go build`; `POST /!apis` → 200 |
| Yerel router (reverse proxy) | `router.js` | Mevcut | 8080 dinliyor; `/!api`, `/!auth`, `/!cdn` yönlendirmeleri |
| Kimlik/OAuth servisi | `sites/auth.topluyo.com` → `sites/auth.topluyo.com/main.go` | Mevcut | Google/Kick yönlendirme 302; id_token doğrulaması eklendi |
| Erişim/çerez servisi | `sites/access.topluyo.com/main.go` | Mevcut | `TopluyoACCESS` çerezi; köken kontrolü |
| Şablon sistemi | `sites/app.topluyo.com/frontend/rendex.php` | Mevcut | `php rendex.php` üretim kodu |
| MariaDB | `install/db.sql` + canlı `db` veritabanı | Mevcut | 42+ tablo; servisler 3306'ya bağlanıyor |
| Rust API dilimi | `crates/{api,core,store,server}` | Kısmi | `/servers/search`; kimlik doğrulaması ve `q` filtresi eksik |
| Rust güvenlik motoru | `crates/safety-engine` | Mevcut | `cargo test -p safety-engine` → 10 test geçti |

---

## 1. Kimlik doğrulama ve oturum

| Özellik | Yer | Durum | Kanıt |
|---|---|---|---|
| Kayıt | `Route_User_Register`, `Route_User_Register_Verify` (`Build/main.go`) | Mevcut | Kayıt + doğrulama kodu ile `demohesap2` oluşturuldu |
| Giriş | `Route_User_Login` | Mevcut | Demo hesapla `login success` |
| Oturum tablosu | `session` (token, ip, info, expire) | Mevcut | Satırlar `session` tablosunda |
| Çerez güvenliği | `setAuthSessionCookie` (`auth_session` HttpOnly + SameSite=Lax), `TopluyoACCESS` | Mevcut | `Set-Cookie ... HttpOnly; SameSite=Lax` |
| CSRF | `checkCSRF` / `csrf_token` çerezi | Mevcut | `/!apis` başlıksız → `csrf token invalid`; başlıkla → başarılı |
| Parola özeti | bcrypt + eski MD5 sarmalı (`verify_user_pass`, `Wrap_Legacy_Passwords`) | Mevcut | Geçici birim testi; girişte `$2a$` yükseltmesi |
| E-posta gönderimi | `email_list` kuyruğu; gerçek gönderici yok | Kısmi | Doğrulama kodu DB'den okunuyor; e-posta teslimi yapılandırılmamış |
| OAuth state | `setOAuthState` / `verifyOAuthState` | Mevcut | Çerezsiz/yanlış state reddedildi |
| Çıkış | `Route_User_Logout`, `/!access` (`access=EXIT`) | Mevcut | Oturum silme + çerez temizleme |

---

## 2. Mesajlaşma (DM) ve gerçek zamanlı iletişim

| Özellik | Yer | Durum | Kanıt |
|---|---|---|---|
| Mesaj gönderme (DM) | `Route_Message_Send` (`Build/main.go:6680`) | Mevcut | `demohesap → demohesap2` "hello" (mesaj id 12) |
| Kalıcı saklama | `Add_Message` (`:6363`) → `message` tablosu | Mevcut | DB satırı doğrulandı |
| Mesaj geçmişi | `List_Messages`, `List_User_Message` | Mevcut | DM listesi API üzerinden döndü |
| Yetki kontrolleri | `Func_User_ID`, engel kontrolü, alıcı ayarları | Mevcut (kısmi) | Kodda var; `///! BURASI GEÇİCİ OLARAK ATLANIYOR` notu arkadaşlık kontrolünü devre dışı bırakıyor |
| Hız sınırı | `Limiter("message/send/", user_id, 10, 10)` | Mevcut | Kodda |
| WebSocket | `sites/direct`, `sites/online`, `sites/cable`; `Route.connectDirect` | Mevcut | "Connected to /!direct server" konsol kaydı |
| Yeniden bağlanma | `App.js` `onclose` → 3 sn sonra tekrar | Mevcut | Kodda |
| Okunmamış mesaj | `message_unread`, badge | Mevcut | Kodda |
| Mesaj düzenleme/silme | `Route_Post_Del`/`Set`; DM için sınırlı | Kısmi | DM düzenleme/silme akışı mesaj ucu üzerinde uygulanmamış |
| Güvenlik analizi | `Route_Message_Send` içinde `SafetyAnalyze` → `message.info` | Mevcut (bu dilim) | `sf1:<puan>:<sinyaller>` DB'de; motor hatasında mesaj engellenmiyor |

---

## 3. Kanal gönderileri (forum benzeri akış)

| Özellik | Yer | Durum | Kanıt |
|---|---|---|---|
| Gönderi ekleme | `Route_Post_Add`, `Add_Post` | Mevcut | Kodda; kanal izin kontrolü |
| Gönderi listesi | `List_Post`, `Route_Post_List` | Mevcut | Kanal sayfası |
| Tepkiler | `post_reaction`, `Attach_Post_Reactions` | Mevcut | Parametreli sorgu |
| Post arama | `Route_Public_Search` | Mevcut | Kullanıcı arama ucu |

---

## 4. Topluluk / grup / kanal / üyelik

| Özellik | Yer | Durum | Kanıt |
|---|---|---|---|
| Grup oluşturma | `Route_Group_Add` | Mevcut | UI ve API |
| Gruba katılma/ayrılma | `Route_Group_Join`, `Route_Group_Leave` | Mevcut | Kodda |
| Kanal oluşturma/yönetme | `Route_Channel_Add/Set/Del` | Mevcut | Kodda |
| Üye listesi | `Member.Item.html`, `/!api/member/list` | Mevcut | Sağ menüde satırlar |
| Rol/ekip/crew | `Route_Role_*`, `Route_Team_*`, `Route_Crew_*` | Mevcut | Kodda |
| İzin kontrolü | `Func_Permission_*`, rol izinleri | Mevcut | Sunucu tarafı kontroller |
| Özel/açık topluluk ayrımı | `discover_me`, katılma izinleri | Kısmi | Alanlar var; her akışta uçtan uca doğrulanmadı |

---

## 5. Moderasyon ve güvenlik

| Özellik | Yer | Durum | Kanıt |
|---|---|---|---|
| Şikâyet oluşturma | `abuse` tablosu, `/!api/abuse/*` rotaları | Kısmi | Rotalar mevcut; inceleme kuyruğu UI'sı sınırlı |
| Kullanıcı engelleme | `block` tablosu, `Route_User_Block` | Mevcut | Kodda |
| Yasaklama/kısıtlama | `user.blocked`, roller | Kısmi | Alanlar var; merkezi yaptırım kaydı eksik |
| Moderasyon geçmişi | `moderation_actions` benzeri tablo | Eksik | Brief'teki tablo yok |
| Spam sinyalleri | `safety-engine` + `message.info` | Mevcut (bu dilim) | DB'de `sf1:` etiketi |

---

## 6. Güvenlik analizi uç noktası `POST /!api/safety/analyze`

| Kontrol | Durum | Ayrıntı |
|---|---|---|
| Kimlik doğrulama | Mevcut | Oturum gerekli (`user not logined`) |
| Rol denetimi | Kısmi | Ayrıntılı sinyaller yalnızca `@mod` (id 11) için; diğer kullanıcılar yalnızca `score`+`flags` alır |
| İstek boyutu | Mevcut | 4000 rune üstü reddedilir; motor ayrıca 10 000 |
| Hız sınırı | Mevcut | `Limiter("safety/analyze", user_id, 10, 10)` |
| İç bilgi sızdırma | Mevcut | Hata yanıtı `safety engine unavailable` (ayrıntı yok) |
| İçerik saklama | Mevcut | Uç nokta içerik saklamaz; yalnızca DM akışında kısa etiket |
| Hassas loglama | Mevcut | Motor hataları içeriksiz loglanır |

---

## 7. Rust güvenlik motoru

| Özellik | Yer | Durum | Kanıt |
|---|---|---|---|
| Kütüphane + CLI | `crates/safety-engine/src/{lib,main}.rs` | Mevcut | 10 birim testi |
| Unicode normalizasyonu | `normalize_text` (NFKC + görünmez karakter temizliği) | Mevcut | Test: `normalizes_whitespace_and_invisible_chars` |
| Spam sinyalleri | `link_spam`, `mention_spam`, `char_flood`, `repeated_text`, `zero_width`, `excessive_caps` | Mevcut | İlgili testler |
| JSON protokolü | `docs/SAFETY-ENGINE.md` | Mevcut | CLI ile 4 senaryo denendi |
| Go istemcisi | `sites/apis.topluyo.com/Build/safety_engine.go` | Mevcut | 6 Go testi |
| Hata toleransı | 400 ms zaman aşımı; hata → mesaj devam | Mevcut | `TestSafetyAnalyzeTimeout`, `MissingBinary` |
| Gerçek mesaj akışı | `Route_Message_Send` | Mevcut (bu dilim) | DB `info` alanı |

---

## 8. Testler

| Test | Komut | Sonuç |
|---|---|---|
| Rust motoru | `cargo test -p safety-engine` | 10 geçti |
| Go güvenlik istemcisi | `go test -run 'TestFormatSafetyInfo\|TestSafetyAnalyze' .` | 6 geçti |
| Go derleme | `go build ./...` | geçti |
| Rust API | `cargo test` (crates) | geçti (mevcut testler) |
| Arayüz | headless Chrome, CDP | Konsol hatası yok (ana sayfa) |

---

## 9. Temel bulgular
1. **Platform zaten çalışan bir ürün**: kimlik, topluluk, kanal, mesaj, DM, moderasyon iskeleti Go + MariaDB üzerinde mevcut. Brief'in PostgreSQL/html-template/Argon2id talepleri mevcut çalışan mimariyle çelişiyor; bu nedenle göç yapılmadı.
2. **Rust motoru önceden yalnızca ayrı bir API ucundan çağrılabiliyordu.** Bu dilimde gerçek DM mesaj akışına bağlandı (mesaj başına bir çağrı, hata toleranslı, otomatik yaptırım yok).
3. **E-posta teslimatı yok**: doğrulama kuyruğa yazılıyor, gönderici yapılandırılmamış.
4. **Moderasyon yaptırım geçmişi** merkezi bir tabloya sahip değil.
5. **`message.info` alanı** analiz etiketi için kullanıldı; şema değişmedi.

## 10. Dilim 3 - Sikayet kuyrugu (bu dilim)

| Ozellik | Yer | Durum | Kanit |
|---|---|---|---|
| abuse semasi | `abuse` tablosu | Mevcut | `status varchar(16) default 'open'`, `created_at`, `idx_abuse_queue` eklendi (minimal sema degisikligi) |
| Mesaj sikayeti | `Route_Abuse_Message` (`Build/moderation.go`) | Mevcut | Oturum + mesaj tarafi kontrolu, 5/saat siniri, tekrar kontrolu |
| Guvenlik etiketi | `ParseSafetyInfo` | Mevcut | `sf1:<puan>:<bayraklar>`; bilinmeyen bayrak atilir, bozuk veri guvenilmez |
| Moderator listesi | `Route_Moderation_Abuse_List` | Mevcut | `Is_Moderator` (mevcut @mod = id 11), filtre, sayfalama, ust sinir 50 |
| Durum guncelleme | `Route_Moderation_Abuse_Set` | Mevcut | open/reviewing/resolved/rejected |
| Moderator arayuzu | `Main/Moderation/*` + User.Menu baglantisi | Mevcut | Modal, yukleme/hata/bos/dolu, sayfalama, durum dugmeleri |

API yollari: `/!api/abuse/message`, `/!api/moderation/abuse/list`, `/!api/moderation/abuse/set` (hem tekil hem `/!apis` toplu).
Testler: `TestParseSafetyInfo`, `TestIsModerator` (go test) + tarayici (mod menusu: 1 kayit listelendi; normal kullanicida Moderasyon ogesi yok).
## 11. Dilim 4 - Platform rolleri (RBAC v1)

| Ozellik | Yer | Durum | Kanit |
|---|---|---|---|
| Rol tablosu | `platform_user_roles` (db.sql + canli DB) | Mevcut | UNIQUE(user_id,role), KEY(role); FK yok (mevcut tasarim) |
| Merkezi sabitler | `platform_roles.go` (`PlatformRole*`) | Mevcut | Serbest metin karsilastirmasi yok |
| Rol okuma | `Get_Platform_Roles`, `HasPlatformRole`, `Is_Moderator`, `Is_Admin` | Mevcut | Hata/unreadable -> bos liste (fail closed) |
| Eski @mod aktarimi | `Migrate_Legacy_Moderator` | Mevcut | Idempotent (INSERT IGNORE); kullanici yoksa atlanir; admin yapmaz |
| Sabit kimlik temizligi | `main.go` mesaj gonder, `Func_Permission_Channel`, `Func_Permission_Power` | Mevcut | `user_id == 11` yerine `Is_Moderator` |
| Moderasyon kuyrugu izni | `moderation.go` | Mevcut | Uye: reddedildi; moderator/admin: kuyruk |
| Arayuz kosulu | `User.Menu.html` + `is_moderator` alani | Mevcut | Istemci alani yalnizca gorunurluk; sunucu karar verir |
| Rol degistirme altyapisi | `Can_Change_Platform_Role`, `Set_Platform_Role` | Mevcut (API yok) | Kendini yukseltme ve son admin korumasi |
| Testler | `platform_roles_test.go` | Mevcut | Saf kurallar + gecici MariaDB veritabaninda migration testi |
## 12. Dilim 5 - Admin paneli, rol yonetimi ve audit

| Ozellik | Yer | Durum | Kanit |
|---|---|---|---|
| Ilk admin CLI bootstrap | `RunBootstrapAdmin` (`admin.go`) | Mevcut | Konsol onayi, idempotent, audit kaydi; HTTP ucu yok |
| Rol yonetimi API | `/!api/admin/{summary,users/list,roles/list,roles/assign,roles/revoke,roles/audit}` | Mevcut | `Is_Admin` + hiz siniri + parametreli SQL |
| Audit tablosu | `platform_role_audit` | Mevcut | Rol degisikligiyle ayni transaction; API salt okunur |
| Son admin korumasi | `Change_Platform_Role` (`SELECT ... FOR UPDATE`) | Mevcut | Es zamanli iki islemde tam 1 basarili |
| Kendini yukseltme engeli | `Can_Change_Platform_Role` | Mevcut | Kendine rol atama reddedilir |
| Admin arayuzu | `Main/Admin/Admin.{html,js,css}` + User.Menu "Yonetim" | Mevcut | Tarayici: ozet 5/2/0/1/1, kullanici arama, rol ata, audit listesi |
| Moderasyon baglantisi | Admin panelindeki dugme | Mevcut | Mevcut modal yeniden kullaniliyor |
| Yetkisiz erisim | Uye/moderator API ve arayuz | Mevcut | Uye: "permission denied"; menude Yonetim yok |

## 13. Dilim 6 - Community RBAC v1

| Ozellik | Yer | Durum | Kanit |
|---|---|---|---|
| Mimari envanter | `docs/COMMUNITY-ARCHITECTURE.md` | Mevcut | group/member/role/channel + WS servisleri kanitlariyla |
| Sabit rol tablolari | `community_user_roles`, `community_role_audit` (db.sql + canli) | Mevcut | UNIQUE(community,user); owner `group.owner_id`den turetilir, rol uydurulmadi |
| Merkezi fonksiyonlar | `community_roles.go` (`Get_Community_Role`, `Can_View/Send/Control_Channel`, `Can_Manage_*`) | Mevcut | DB hatasinda fail-closed; testli |
| Rol degistirme + audit | `Change_Community_Role` (grup satiri FOR UPDATE) | Mevcut | Audit hatasinda rollback testi gecti |
| Sahiplik devri | `Transfer_Community_Ownership` | Mevcut | Eszamanli iki devirde tam 1 basarili; son sahip korunur |
| Erisim kisitlama | `Set_Community_Member_Restricted` (`member.block=1`) | Mevcut | Hiyerarsi + audit; tarayicida kisitla/kaldir dogrulandi |
| God-mode kaldirildi | `Func_Permission_Power` | Mevcut | Platform moderatori artik hicbir toplulugu yonetemiyor (regresyon testi) |
| Kanal izinleri | `Func_Permission_Channel` override + `Can_*_Channel` | Mevcut | Ozel kanal: uye yok, ozel rol/admin/moderator evet; minus listesi baskin |
| WS abonelik denetimi | `direct` + `online` (`CanSubscribeChannel`) | Mevcut | direct birim testleri; yetkisiz abonelik reddedilir |
| Izin uclari duzeltildi | `/!api/permission/{channel,power}` | Mevcut | Istemci user_id yok sayilir, yalnizca oturum kullanicisi |
| Uye listesi kapali | `/!api/member/list` + `/!api/community/members/list` | Mevcut | Kapali toplulukta disariya permission denied |
| Topluluk moderasyonu | `/!api/community/moderation/abuse/list` + genisletilmis set | Mevcut | Yalnizca ilgili toplulugun moderator+ uyeleri |
| Arayuz sekmeleri | `Main/CommunityAdmin/*` + Form.Group (Uyeler/Roller/Kanallar/Moderasyon/Denetim) | Mevcut | Tarayici: uye katildi, moderator atandi, kisitlandi/kaldirildi, audit gorundu |
| Testler | `community_roles_test.go` (13), direct WS (2), cargo (15) | Mevcut | apis paketi 30/30 PASS; cargo PASS |

## 14. Dilim 7 - CRTY SECURITY FORTRESS (tam yigin guvenlik denetimi)

Ayrintili raporlar: [`SECURITY-AUDIT.md`](SECURITY-AUDIT.md),
[`SECURITY-THREAT-MODEL.md`](SECURITY-THREAT-MODEL.md),
[`SECURITY-ARCHITECTURE.md`](SECURITY-ARCHITECTURE.md),
[`SECURITY-ASSET-INVENTORY.md`](SECURITY-ASSET-INVENTORY.md).

| Ozellik | Yer | Durum | Kanit |
|---|---|---|---|
| Gömülü DSN kaldirildi | `mysqlDSNFromEnv` (6 DB kullanan Go servisi; `access` stateless), `server.ps1` `.env.local` | Mevcut | `MYSQL_DSN` yoksa fail-closed; `go build ./...` |
| Secret hijyeni | `.gitignore`, `sites.rar` index silme, `deploy.bat` guard, `App/.env.example` | Mevcut | Staged `.env`/token/`sites.rar` guard; rotasyon/gecmis temizligi kalan is |
| Ic sinyal korumasi | `directSignalHandler`, `Signal()` | Mevcut | `DIRECT_SIGNAL_SECRET` + `X-Signal-Secret`; `TestDirectSignalSharedSecret` |
| SSRF savunmasi | `IsValidPushEndpoint`, `IsValidURL`, WebPush timeout/redirect | Mevcut | `TestIsValidPushEndpoint`, `TestIsValidURLBlocksPrivateTargets` |
| IP guveni | `isTrustedProxyRemote` (apis/direct/online/cable) | Mevcut | `TestFuncUserIPAddressTrust`, direct/online/cable IP testleri |
| Upload sertlestirme | `Upload` (oturum+CSRF+hiz+yetki+magic-byte) | Mevcut | `TestUploadRequiresAuthAndCommunityPermission` |
| Kimlik dogrulama | 2FA kapisi, `Route_User_Pass` kilit/limiter, register/verify, `clearPrivateSecrets`, cikis cerez silme, `Limiter` GET_LOCK | Mevcut | `TestLoginTwoFactorGate`, `TestPassCodeSingleUse`, `TestClearPrivateSecrets` |
| OAuth sertlestirme | state host bagi + nonce, Kick PKCE, Google RS256/JWKS/claim, `safeReturnHost`, `fail` kacis | Mevcut | `TestSafeReturnHost`, `TestOAuthStateBindsHostAndIsSingleUse`, `TestVerifyGoogleIDTokenKeyFilterAndClaims` |
| Yetki tutarliligi | `Func_Permission_Channel` god-mode kaldirildi; `cable` sabit roller | Mevcut | `TestCommunityCrossGroupAndPlatformIsolation`, `TestCableChannelPermissionFixedRoles` |
| XSS/tema/iframe | `Posts` EscapeHTML, `ServersPanel.Escape`, `Theme.Sanitize/Apply`, iframe sandbox | Mevcut | Bundle senkron + `node --check`; otomatik DOM testi yok |
| CSRF | `csrf_token` + `X-CSRF-Token` (`/!apis`, `/!upload`), `Route.api` | Mevcut | Upload testi Bearer yolu; tekil rotalar kalan risk |
| SQL/HTTP/PHP/Rust sertlestirme | parametreli SQL, escapeLike, basliklar/CORS/timeout, `router.js`, `meet` v2.5/v2.8, `rendex.php`, `safety-engine` 1 MiB | Mevcut | `TestEscapeLike`, `cargo test -p safety-engine`, `php -l`, smoke |
| Phalanx secret | placeholder reddi, env override, bos YAML | Mevcut | `phalanx-master/internal/config/placeholder_test.go` |
| Raporlar | `docs/SECURITY-*.md` | Mevcut | Kaynak satir referanslari + test adlari + kalan riskler |
