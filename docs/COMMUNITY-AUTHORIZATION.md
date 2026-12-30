# COMMUNITY AUTHORIZATION — Community RBAC v1 (6. dilim)

Platform RBAC'ten **tamamen bağımsız** topluluk bazlı yetki modeli.
Platform rolleri için bkz. [`AUTHORIZATION.md`](AUTHORIZATION.md);
mevcut sistemin envanteri için bkz. [`COMMUNITY-ARCHITECTURE.md`](COMMUNITY-ARCHITECTURE.md).

## Temel model

- **Sahip (`owner`) saklanmaz, türetilir:** tek doğruluk kaynağı
  `group.owner_id` alanıdır. `Get_Community_Role`, önce bu alanla karşılaştırır.
  Böylece sahiplik hiçbir zaman tablolar arası kopyayla çelişemez.
- **Yönetici (`admin`) ve moderatör (`moderator`)** `community_user_roles`
  tablosunda tutulur; `UNIQUE(community_id, user_id)` ile kullanıcı topluluk
  başına tek sabit rol taşır.
- **Üye (`member`) kayıt gerektirmez:** `member` satırı var, üye `block=0` ve
  sabit rol satırı yoksa rolü `member`'dır.
- **Eski özel roller (`role` + `member.role_ids`) aynen korundu.** Sabit roller,
  `Func_Permission_Power` içinde özel rol yetkilerinin **üzerine** eklenir (OR).
  Sabit roller, özel rol sistemini ortadan kaldırmaz; yönetim yetkisinin
  kaynağı sabit rollerdir.
- Rol sıralaması: `owner(4) > admin(3) > moderator(2) > member(1) > yok(0)`.

## Rol matrisi

| Yetenek | Owner | Admin | Moderator | Member |
|---|---|---|---|---|
| Topluluk ayarları (profil/izinler/home) | ✓ | ✓ | — | — |
| Grup silme (`Route_Group_Del`, sahip eşleşmesi) | ✓ | — | — | — |
| Üye davet/onay (`waiter/accept`) | ✓ | ✓ | — | — |
| Üye atma (kick) | ✓ | ✓ (yalnızca düşük sıra) | — | — |
| Erişim kısıtlama (`block=1`) | ✓ | ✓ (düşük sıra) | ✓ (yalnızca üyeye) | — |
| Admin atama/kaldırma | ✓ | — | — | — |
| Moderator atama/kaldırma | ✓ | ✓ | — | — |
| Admini moderatöre indirme | ✓ | — | — | — |
| Kanal oluşturma/düzenleme/silme | ✓ | ✓ | — | — |
| Özel kanal dahil tüm kanalları görme | ✓ | ✓ | ✓ | yalnızca kanal kuralları |
| Mesaj gönderme | ✓ | ✓ | kanal kuralları + üye | kanal kuralları + üye |
| Mesaj silme/düzenleme (kontrol) | ✓ | ✓ | ✓ | yalnızca kanal `control` kuralı/sahibi |
| Topluluk şikâyetlerini görme/değiştirme | ✓ | ✓ | ✓ | — |
| Denetim geçmişini görme | ✓ | ✓ | ✓ | — |
| Sahiplik devri | ✓ | — | — | — |
| Kendi rolünü değiştirme | — | — | — | — |

Notlar:

- `power.Role` yalnızca sahip ve özel rollerden gelen yetkiyle açılır;
  sabit admin özel rol tasarlayıcısını (`/!api/role/*`) kendiliğinden açmaz.
- Admin, admin'i moderatöre indirerek sahip yetkisini dolanamaz
  (`Can_Change_Community_Role`: hedef adminse değişiklik yalnızca sahip).
- Eski sahip devir sonrası **sabit rol kazanmaz**, normal üye olur (uygulama
  devir onayı metninde bunu açıkça söyler).

## Merkezi fonksiyonlar (`community_roles.go`)

| Fonksiyon | Davranış |
|---|---|
| `Get_Community_Role(group_id, user_id)` | `owner/admin/moderator/member/""`. DB hatası, engelli kullanıcı, kısıtlı üyelik, tanınmayan kayıtlı rol → `""` (fail closed). |
| `Is_Community_Owner/Admin/Moderator` | Sıralama tabanlı kontrol (`admin`, moderatör haklarını kapsar). |
| `Can_View_Community` | Üye ise ✓; açık toplulukta (`everyone_member=1`) herkes ✓; `group.blocked=1` ise yalnızca sahip. |
| `Can_View_Channel` | moderator+ sabit rol → ✓; değilse `Func_Permission_Channel & 1`. |
| `Can_Send_Channel_Message` | owner/admin → ✓; üye ise `& 2`; misafir/üye olmayan → ✗. |
| `Can_Control_Channel` | moderator+ → ✓; değilse `& 4`. |
| `Can_Manage_Community` / `..._Members` / `..._Roles` | owner/admin. |
| `Can_Change_Community_Role(actor, actor_role, target, target_role, new)` | Saf kural: admin altı atayamaz; admin atama yalnızca sahip; admin hedefi yalnızca sahip değiştirir; kendine değişiklik yok; sahibi kimse değiştiremez; `owner` doğrudan atanamaz. |
| `Change_Community_Role` | `group` satırı `FOR UPDATE` kilidi + rol yazımı + audit aynı transaction'da. Audit başarısızsa rollback (`"audit failed"`). |
| `Transfer_Community_Ownership` | Sahip doğrulaması kilit altında; `group.owner_id` güncellenir; hedefin sabit rol satırı silinir; iki audit kaydı (yeni sahip + eski sahip) aynı transaction'da. |
| `Set_Community_Member_Restricted` | moderator+; yalnızca düşük sıradakine (`block=1/0`); audit yazar. |
| `Ensure_Community_Tables` | Açılışta idempotent `CREATE TABLE IF NOT EXISTS` (en fazla 30 deneme). |

### `Func_Permission_Power` birleşimi

- Engelli kullanıcı / olmayan grup → boş yetki (platform rolü fark etmez).
- Sahip: tüm bayraklar 1 + `community_role="owner"`.
- `admin`: `IsMember, Group, Member, Channel, Post, Room, Team, Mention = 1`.
- `moderator`: `IsMember, Post = 1`.
- Diğerleri: özel rol yetkileri (`Model_Permission_Power`) aynen.
- Yanıta bilgi amaçlı `community_role` alanı eklendi (arayüz görünürlüğü;
  yetki için kullanılmaz).

### `Func_Permission_Channel` birleşimi

Mevcut bit hesabının üzerine: admin → `power |= 7`, moderator → `power |= 5`.
**Açık yasaklar (`*_minus_user_ids`) sabit rol yetkisini de engeller**
(sahip erken dönüşü `7` hariç — mevcut davranış korundu).

### Kanal görünürlük eşlemesi

| Model | `read_role_ids` karşılığı | Kimler görür |
|---|---|---|
| `public` | `-1` içerir | Herkes (misafir dahil) |
| `community` | `0` içerir (ve `-1` yok) | Topluluk üyeleri |
| `private` | yalnızca özel rol kimlikleri (+ `read_plus_user_ids`) |_listedeki_ kullanıcılar + owner/admin/moderator |

Kanal gönderme de aynı kurallarla `write_*` alanlarına uygulanır; ayrıca üye
olma zorunludur (`Can_Send_Channel_Message`).

## API'ler

Tümü tekil rotalar + `/!apis` toplu dağıtıcıda kayıtlıdır; oturum kullanıcısı
sunucuda doğrulanır, istemci rol alanına güvenilmez.

| Yol | Yetki | Açıklama |
|---|---|---|
| `POST /!api/community/members/list` | `Can_View_Community` | Sayfalı üye listesi; sabit rol rozetiyle; `my_role` döner |
| `POST /!api/community/members/restrict` | moderator+ (düşük sıra) | Erişim kısıtlama/kaldırma (`restrict: 1/0`) |
| `POST /!api/community/roles/list` | moderator+ | Sahip + adminler + moderatörler |
| `POST /!api/community/roles/assign` | hiyerarşi (bkz. matris) | `role: admin\|moderator`, opsiyonel `reason` |
| `POST /!api/community/roles/revoke` | hiyerarşi | Sabit rolü kaldırır (üyeye döner) |
| `POST /!api/community/ownership/transfer` | yalnızca mevcut sahip | Gerekçe opsiyonel |
| `POST /!api/community/audit/list` | moderator+ | Salt okunur denetim geçmişi |
| `POST /!api/community/channel/permission` | oturum kullanıcısının kendisi | `{can_view, can_send, can_control, role}` |
| `POST /!api/community/moderation/abuse/list` | topluluk moderator+ veya platform moderatörü | Bu topluluğun kanal gönderisi şikâyetleri |

İlgili değişiklikler (mevcut uçlar):

- `GET` yerine POST desenindeki tüm rotalar hız sınırına (`Limiter`) tabidir.
- `/!api/moderation/abuse/set`: platform moderatörü **veya** gönderinin
  topluluğunun moderator+ üyesi durumu değiştirebilir.
- `/!api/permission/channel` ve `/!api/permission/power`: artık yalnızca
  oturum kullanıcısı için hesaplar (istemci `user_id` yok sayılır).
- `/!api/member/list`: `Can_View_Community` denetimi eklendi.
- `/!api/member/kick`: hiyerarşi denetimi + `community_user_roles` temizliği.
- `/!api/member/role/set` (eski özel roller): kendine atama yasak; `power_role`
  veya sabit admin/sahip şartı eklendi.
- `/!api/group/leave`: ayrılışta sabit rol satırı temizlenir.
- `Struct_List_Member` / `Struct_Model_Member`: bilgi amaçlı `community_role`.

## WebSocket denetimleri

- **`direct`** (:3041) ve **`online`** (:3021): abonelik mesajı
  (`grup,kanal`) artık `CanSubscribeChannel` ile doğrulanmadan uygulanmaz;
  grup-only abonelik `CanViewGroupWS` ister. Kurallar apis
  `Func_Permission_Channel` ile aynıdır (sahip/admin/moderator override,
  açık yasaklar, `-1/0/rol` semantiği). Reddedilen abonelik sessizce yok sayılır.
- **`cable`** (ses): `TOPLUYO_User_Permission_IN_Channel` sabit rolleri tanır
  (`admin → 7`, `moderator → 5`); açık yasak listesi (`*_minus`) sabit rol
  yetkisini de engeller (`TestCableChannelPermissionFixedRoles`).
- **`direct` `/!direct-signal`**: yalnız `DIRECT_SIGNAL_SECRET` +
  `X-Signal-Secret` sabit zamanlı doğrulamasıyla kabul edilir; anahtar yoksa
  401 (fail-closed). `apis` `Signal()` bu başlığı taşır
  (`TestDirectSignalSharedSecret`).

## Veritabanı

`install/db.sql` + canlıda uygulandı (2026-12-26, `CREATE TABLE IF NOT EXISTS`;
migration hiçbir rol üretmez — sahiplik yalnızca `group.owner_id`'den türetilir).

- `community_user_roles(id, community_id, user_id, role, assigned_by, created_at)`,
  `UNIQUE(community_id, user_id)`, `KEY(community_id, role)`.
- `community_role_audit(id, community_id, actor_user_id, target_user_id, action,
  old_role, new_role, reason, created_at)`; FK yok (kullanıcı silinse de kayıt kalır).

## Platform RBAC ile ayrım (§8)

- Platform admin/moderatör olmak **hiçbir toplulukta** yetki vermez.
  `Func_Permission_Power` içindeki eski platform-moderatör god-mode'u kaldırıldı.
- Platform moderasyon kuyruğu (`/!api/moderation/abuse/*`) platform yetkisiyle
  çalışmaya devam eder; topluluk kuyruğu (`/!api/community/moderation/abuse/list`)
  yalnızca ilgili topluluğun moderator+ üyelerine ve platform moderatörüne açıktır.
- Platform yöneticisinin topluluk içine "destek erişimi" **uygulanmadı**:
  böyle bir yol, ayrı yetki kontrolü + gerekçe + audit gerektirir; uydurma
  bir baypas bırakmaktansa hiç baypas bırakmamak tercih edildi.

## Arayüz

Topluluk ayarları (`Form.Group`) penceresine 5 sekme eklendi:
**Üyeler** (arama, rol rozetleri, hiyerarşiye göre düğmeler, kısıtlama),
**Roller** (sahip/admin/moderatör listesi), **Kanallar** (görünürlük özeti —
yönetim kenar çubuğundadır), **Moderasyon** (topluluk şikâyetleri + durum),
**Denetim Geçmişi**. Kaynak: `Main/CommunityAdmin/*` (bundle'lara elden senkron).

Ayrıca topluluk menüsüne "Topluluk yönetimi" öğesi eklendi; yalnızca
`permission-community-role="moderator"` iken görünür (sabit admin/sahip
mevcut "Sunucu Ayarları" öğesini kullanır). Düğme görünürlüğü yetki değildir;
tüm işlemler API'de tekrar denetlenir.

## Test eşlemesi (istenen 17 madde)

Gerçek MariaDB scratch DB (`db_community_test`), `community_roles_test.go`:

| # | Madde | Test |
|---|---|---|
| 1 | Sahip tüm yönetim işlemleri | `TestCommunityRoleResolution`, `TestCommunityCrossGroupAndPlatformIsolation` |
| 2 | Admin moderatör atar | `TestCommunityRoleChangeFlowAndAudit`, `TestCommunityApiRoutes` |
| 3 | Moderator yönetim kazanamaz | aynı + `TestCommunityRolePureRules` |
| 4 | Member rol atayamaz | `TestCommunityRoleChangeFlowAndAudit` |
| 5 | Topluluklar bağımsız | `TestCommunityCrossGroupAndPlatformIsolation` |
| 6 | Platform moderator her yeri yönetemez | aynı (god-mode regresyonu) |
| 7 | Yetkisiz özel kanalı göremez | `TestCommunityChannelPermissions` |
| 8 | Yetkisiz WS kanalına katılamaz | `sites/direct.topluyo.com/main_test.go` (`TestCanSubscribeChannel`) |
| 9 | Yetkisiz özel geçmiş alamaz | `TestCommunityPostRoutesRequireChannelAccess` |
| 10 | URL bilmek yetki sağlamaz | aynı testler + olmayan kanal durumu |
| 11 | Son owner kaldırılamaz | `TestCommunityOwnershipTransfer` (ayrılma/rol kaldırma reddi) |
| 12 | Devir güvenli | aynı + `TestCommunityTransferConcurrent` |
| 13 | Audit hatasında rollback | `TestCommunityAuditRollback` |
| 14 | DB hatasında yetki verilmez | `TestCommunityRoleDBErrorFailClosed` |
| 15 | Geçersiz kimlikler reddedilir | `TestCommunityRoleResolution`, `TestCommunityRoleChangeFlowAndAudit` |
| 16 | Üyelik/rol tutarlılığı | `TestCommunityKickConsistency`, `TestCommunityRestrictFlow` |
| 17 | Eşzamanlı değişiklikte yükseltme yok | `TestCommunityTransferConcurrent` (tam 1 başarılı devir) |

Ayrıca: Go paketinin tamamı (7. dilim sonrası tam koşu PASS), `direct` WS
testleri, `cable` sabit rol testi, `cargo test` yeşil. Tarayıcıda uçtan uca
(6. dilim): katılım → moderatör atama → kısıtlama/kaldırma → sekmeler → denetim
kaydı doğrulandı. 7. dilimde eklenen güvenlik regresyon testleri:
`TestCommunityCrossGroupAndPlatformIsolation` (kanal god-mode kaldırıldı),
`TestCableChannelPermissionFixedRoles`, `TestDirectSignalSharedSecret`.

## Bilinen sınırlar

- Eski özel rol sistemi duruyor: `power_*` bayrakları ve kanal rol listeleri
  hâlâ geçerli. Sabit roller bunların üzerine eklenir; tamamen kaldırılmadı.
- `/!api/member/role/set` eski ucu korunuyor (kısıtlı: kendine atama yok,
  `power_role` veya sabit admin/sahip şartı).
- `cable` ses servisi kendi izin kopyasını kullanır; sabit roller artık
  tanınır ancak kural kümesi apis `Can_*_Channel` ile birebir ortak fonksiyon
  değildir (kopya; gelecekte tek kaynağa taşınması önerilir).
- `direct` `/!direct-signal` ucu artık kimlik doğrulamasız değildir:
  `DIRECT_SIGNAL_SECRET` yoksa 401 döner (fail-closed); secret yalnız
  `apis`/`direct` süreç ortamındadır.
- CSRF: toplu `/!apis` dağıtıcısı ve `/!upload` çift gönderim belirteci
  doğrular; tekil `POST /!api/<ad>` rotaları bu kontrolü ayrıca çağırmaz
  (SameSite=Lax birincil savunma; kalan risk `SECURITY-AUDIT.md` R-01).
- Topluluk silme (`Route_Group_Del`) üyelik/rol/gönderi satırlarını yetim
  bırakır (mevcut davranış); audit kayıtları geçmiş olarak korunur.
- Audit değişmezliği uygulama düzeyindedir (API salt okunur); DB yetkisi
  (`master`) teknik olarak değiştirebilir.
- Uygulama sunucusu `_styles.css`/`_views.js` gibi bundle'ları açılışta
  belleğe alır; bundle değişiklikleri stack yeniden başlatılınca görünür.
