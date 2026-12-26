# AUTHORIZATION

Engelsiz Meydan platform yetkilendirme modeli (RBAC v1).

## Rol modeli

Platform rolleri `platform_user_roles` tablosunda tutulur. Topluluk (grup) rolleri
ayrı ve bağımsız bir sistemdir (`community_user_roles`, türetilen sahiplik ve
eski `role`/`member.role_ids` katmanı); bu belge yalnızca site geneli
yetkileri kapsar. Topluluk modeli: [`COMMUNITY-AUTHORIZATION.md`](COMMUNITY-AUTHORIZATION.md).

| Rol | Sabit | Anlamı |
|---|---|---|
| `member` | `PlatformRoleMember` | Normal platform üyesi (varsayılan; kayıt gerekmez) |
| `moderator` | `PlatformRoleModerator` | Platform moderatörü |
| `admin` | `PlatformRoleAdmin` | Platform yöneticisi (moderatör yetkilerini de kapsar) |

Roller Go tarafında sabittir (`sites/apis.topluyo.com/Build/platform_roles.go`);
serbest metin karşılaştırması yapılmaz.

## Yetki matrisi

| İşlem | Member | Moderator | Admin |
|---|---:|---:|---:|
| Normal sohbet | Evet | Evet | Evet |
| Şikâyet oluşturma | Evet | Evet | Evet |
| Moderasyon kuyruğu | Hayır | Evet | Evet |
| Şikâyet durumunu değiştirme | Hayır | Evet | Evet |
| Platform rolü yönetimi | Hayır | Hayır | Evet |
| Platform yönetim ayarları | Hayır | Hayır | Evet |

Yetkilendirme her zaman sunucu tarafındadır. İstemciden gelen `role`,
`is_admin`, `is_mod` gibi alanlar yetki kanıtı sayılmaz. `/!api/user/info`
yanıtındaki `is_moderator` yalnızca arayüz koşulu içindir (menü görünürlüğü).

## Veritabanı şeması

`platform_user_roles`:

| Alan | Tip | Not |
|---|---|---|
| `id` | int, PK | |
| `user_id` | int | Kullanıcı kimliği |
| `role` | varchar(32) | `member` / `moderator` / `admin` |
| `assigned_by` | int | Atayan kullanıcı (migration'da 0) |
| `created_at` | datetime | Varsayılan `current_timestamp()` |

- `UNIQUE (user_id, role)` → aynı rol iki kez atanamaz.
- `KEY (role)` → "son admin" sayımı ve rol sorguları için.
- Foreign key **yok**: mevcut veritabanında hiç FK kullanılmıyor (0 kayıt);
  kullanıcı silme/veri saklama davranışını değiştirmemek için bu tercih korundu.
  Kullanıcı silinirse rol satırları yetim kalır ve erişim vermez.

## Migration ve eski moderatörün aktarımı

`Migrate_Legacy_Moderator()` (apis açılışında, arka planda):

1. Eski `@mod` kullanıcısı (`user id = 11`) `user` tablosunda aranır.
2. Kullanıcı **yoksa hiçbir şey yapılmaz** - başka bir kullanıcıya yetki verilmez.
3. Varsa `INSERT IGNORE ... VALUES (11, 'moderator', 0)` çalışır; `UNIQUE`
   kısıtı sayesinde tekrar çalıştırma yinelenen kayıt oluşturmaz.
4. Bu kullanıcı **admin yapılmaz**; yalnızca moderatör olur.

Yerel test veritabanında 11 numaralı kullanıcı bulunmadığı için log:
`Migrate_Legacy_Moderator: eski moderator kullanicisi bulunamadi, atlandi`
ve rol tablosu boş kalır (yetki kimseye verilmez).

## Yetki fonksiyonları

| Fonksiyon | Davranış |
|---|---|
| `Get_Platform_Roles(user_id)` | Rolleri okur. **Hata/okunamayan veri → boş liste** (fail closed). Bilinmeyen roller yok sayılır. |
| `HasPlatformRole(user_id, role)` | Geçersiz rol adı → `false`. |
| `Is_Moderator(user_id)` | `moderator` veya `admin` → `true`. |
| `Is_Admin(user_id)` | Yalnızca `admin` → `true`. |
| `Can_Change_Platform_Role(...)` | Saf kural değerlendirmesi (DB'siz test edilebilir). |
| `Set_Platform_Role(actor, target, role, remove)` | Kuralı uygular ve yazar. Genel API'si yoktur. |
| `Migrate_Legacy_Moderator()` | Tek seferlik, idempotent aktarım. |

Eski sabit kimlik kullanımları (`if user_id == 11`) şuralarda merkezi fonksiyona
taşındı: mesaj gönderme kısıtı atlaması, kanal izni (`Func_Permission_Channel`),
grup yetkisi (`Func_Permission_Power`).

> 6. dilim düzeltmesi: `Func_Permission_Power` daha önce platform moderatörüne
> her toplulukta tam yetki veriyordu. Bu kaldırıldı — platform rolü artık
> hiçbir topluluk yetkisi üretmez (bkz. COMMUNITY-AUTHORIZATION.md).

## Güvenlik kuralları

- Yalnızca `admin` rol değiştirebilir; **kimse kendi rolünü değiştiremez**
  (kendini yükseltme ve yanlışlıkla kendini düşürme engellenir).
- **Son admin kaldırılamaz** (`total_admins <= 1`).
- Geçersiz rol adı, zaten atanmış rol veya olmayan rolü kaldırma reddedilir.
- Rol verisi okunamazsa erişim verilmez.
- Rol değiştiren kullanıcı, hedef kullanıcı, eski/yeni rol ve zaman ileride
  denetim kaydı için hazırdır (`assigned_by`, `created_at`).

## Yeni rol ekleme

1. `platform_roles.go` içindeki sabitlere ve `validPlatformRoles` haritasına yeni rolü ekle.
2. `Can_Change_Platform_Role` içindeki özel kuralları (ör. son admin koruması) değerlendir.
3. Yetki matrisini `docs/AUTHORIZATION.md` ve ilgili handler kontrollerini güncelle.
4. `platform_roles_test.go`'ya kabul/ret senaryoları ekle.
5. Veritabanına rol adını eklemek için migration yaz (mevcut kullanıcılara toplu rol verme).

## Rol yönetimi ve audit (5. dilim)

- İlk admin yalnızca CLI ile atanır: `.bin\apis.exe --bootstrap-admin <USER_ID>` (onay ister, idempotent, audit yazar). HTTP ucu yoktur. Ayrıntı: [`ADMIN-PANEL.md`](ADMIN-PANEL.md).
- Admin API'leri: `/!api/admin/summary`, `/!api/admin/users/list`, `/!api/admin/roles/{list,assign,revoke,audit}`; hepsi `Is_Admin()` + hız sınırı ister.
- Rol değişikliği ve audit kaydı aynı transaction'dadır; audit yazılamazsa işlem geri alınır.
- `platform_role_audit` tablosu salt okunur API'ye sahiptir; kullanıcı silinse de kayıt korunur (FK yok).

## Topluluk rolleriyle ayrım (6. dilim)

- Platform admin/moderatör olmak, topluluk sahibi/yöneticisi/moderatörü olmak
  değildir; iki sistem tek tabloda birleştirilmez.
- Topluluk sabit rolleri: `community_user_roles` (`admin`/`moderator`);
  sahiplik `group.owner_id`'den türetilir; normal üye kayıt gerektirmez.
- Platform moderasyon kuyruğu ayrıdır; topluluk kuyruğu yalnızca o topluluğun
  moderator+ üyelerine açılır. Ayrıntı ve yetki matrisi:
  [`COMMUNITY-AUTHORIZATION.md`](COMMUNITY-AUTHORIZATION.md).

## Bilinen sınırlar

- Audit tablosunun değişmezliği uygulama düzeyindedir; veritabanı yetkileri gerçek sınırdır.
- Platform yöneticisinin topluluk içine destek erişimi uygulanmadı (ayrı,
  gerekçeli ve audit'li bir yol gerekir; bkz. COMMUNITY-AUTHORIZATION.md).
