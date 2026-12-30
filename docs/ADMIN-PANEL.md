# ADMIN PANELİ

Platform yönetimi: rol yönetimi, denetim kaydı (audit) ve moderasyon bağlantısı.

## 1. İlk admin oluşturma (CLI bootstrap)

İlk admin yalnızca sunucunun yerel işletim ortamından, açık onayla atanır.
**HTTP üzerinden admin oluşturma ucu yoktur.**

```bat
rem Konsolda onay istenir (evet/hayir)
.bin\apis.exe --bootstrap-admin <USER_ID>
```

Davranış:
- Hedef kullanıcı veritabanında yoksa işlem yapılmaz.
- Kullanıcı adı/nick gösterilir ve onay istenir.
- `admin` rolü `platform_user_roles` tablosuna yazılır.
- Aynı işlem `platform_role_audit` tablosuna `action='bootstrap'`, `actor_user_id=0` olarak kaydedilir.
- Idempotenttir: kullanıcı zaten admin ise "zaten admin" der, yeni kayıt/audit üretmez.
- Web sunucusunu başlatmaz; main() CLI dalında çıkar.

Geliştirme/üretim farkı:
- Yerelde `USER_ID` demo kullanıcıdır (ör. 5) ve onay konsoldan verilir.
- Üretimde gerçek yönetici hesabının kimliği verilmelidir; varsayılan veya otomatik admin üretilmez.

## 2. Rol sistemi

Rol modeli ve yetki matrisi için bkz. [`AUTHORIZATION.md`](AUTHORIZATION.md).

Roller: `member` (varsayılan, kayıt gerekmez), `moderator`, `admin`.

## 3. API yolları

Tümü `POST`, JSON gövde, oturum **ve** sunucu tarafında `Is_Admin()` gerektirir.
Normal üye ve moderatör erişemez. Hız sınırı vardır (10-30 istek / 10 sn).

| Yol | Gövde | Açıklama |
|---|---|---|
| `/!api/admin/summary` | `{}` | Kullanıcı, topluluk, moderatör, admin, açık şikâyet sayıları |
| `/!api/admin/users/list` | `{q, page, limit}` | Kullanıcı arama/ listeleme (limit ≤ 50) |
| `/!api/admin/roles/list` | `{user_id}` | Bir kullanıcının platform rolleri |
| `/!api/admin/roles/assign` | `{user_id, role, reason}` | Rol atama |
| `/!api/admin/roles/revoke` | `{user_id, role, reason}` | Rol kaldırma |
| `/!api/admin/roles/audit` | `{page, limit, target_user_id?, actor_user_id?, action?}` | Denetim kaydı (salt okunur) |
| `/!api/admin/turbo/load` | `{user_id, quantity, reason?}` | Kullanıcıya TURBO yükleme (0.01–9999.99) |

Yanıtlar mevcut Go zarfındadır: `{status, data, message}`.
Hata mesajları iç ayrıntı sızdırmaz (`permission denied`, `invalid role`, `last admin can not be removed`, …).

## 4. Rol atama / kaldırma kuralları

| İşlem | Kural |
|---|---|
| Yalnızca admin | Aktörün rolü istek parametresiyle değil, veritabanından okunur |
| Kendine rol verme | Reddedilir (kendini yükseltme engeli) |
| Kendinden rol alma | Son admin değilse serbest (kendi adminliğini bırakabilir) |
| Son admin | Rolü kaldırılamaz |
| Aynı rol tekrar atama | Reddedilir, audit kaydı üretilmez |
| Olmayan rolü kaldırma | Reddedilir |
| Geçersiz rol adı | Reddedilir |
| Eşzamanlı istekler | `SELECT … FOR UPDATE` ile admin satırları kilitlenir; iki eşzamanlı işlemden biri son admini kaldıramaz |

## 4b. Turbo yükleme

- Yönetim → **Kullanıcılar** sekmesinde her kullanıcının TURBO bakiyesi görünür.
- **Turbo yükle** butonu miktar (0.01–9999.99) ve opsiyonel gerekçe ister.
- Bakiye artışı, `turbo_transfer_history` kaydı (`source_user_id=0`) ve
  `platform_role_audit` kaydı (`action='turbo_load'`, `role='turbo'`,
  eski → yeni bakiye) aynı transaction içinde yazılır; herhangi biri
  başarısız olursa işlem geri alınır.
- Bakiye `user.turbo` üst sınırını (9999.999) aşamaz.
- İşlem sonrası ilgili kullanıcıya canlı bakiye güncellemesi (`=user.turbo`) gönderilir.

## 5. Audit sistemi

Tablo: `platform_role_audit` (`actor_user_id`, `target_user_id`, `action`, `role`, `old_role`, `new_role`, `reason`, `created_at`).

- Rol değişikliği ve audit kaydı **aynı transaction** içinde yazılır; audit yazılamazsa rol değişikliği geri alınır.
- Foreign key yoktur → kullanıcı silinse de audit kaydı korunur.
- API yalnızca listeler; **güncelleme/silme ucu yoktur**.
- Parola, token veya özel mesaj içeriği audit'e yazılmaz (yalnızca rol eylemi ve gerekçe).

Sınırlar: Uygulama düzeyinde değişmezlik vardır; veritabanı kullanıcısı (`master`) teknik olarak tabloyu değiştirebilir. Gerçek sınır veritabanı yetkileridir; ileride yalnızca ekleme yetkili bir kullanıcı ve `BEFORE UPDATE/DELETE` trigger'ı değerlendirilebilir.

## 6. Yönetim paneli (arayüz)

Kullanıcı menüsü → **Yönetim** (yalnızca `is_admin`). Modal içinde sekmeler:
- **Genel:** gerçek veritabanı sayıları.
- **Kullanıcılar:** arama, rol rozetleri, rol ata/kaldır (onay + gerekçe).
- **Denetim:** aktör, hedef, işlem, eski→yeni rol, gerekçe, zaman; sayfalama.
- **Moderasyon:** mevcut moderasyon kuyruğunu açar (aynı işlev iki kez kodlanmaz).

Yükleme, hata ve boş durumları gösterilir; butonlar klavyeyle kullanılabilir, odak halkası görünür.

## 7. Güvenlik sınırları

- `is_admin`/`is_moderator` yalnızca arayüz görünürlüğü içindir; her istekte rol veritabanından yeniden doğrulanır.
- Rol verisi okunamazsa yetki verilmez (fail closed).
- Tüm SQL parametrelidir; sayfalama üst sınırlıdır.
- Bootstrap yalnızca yerel süreçten çalışır; HTTP üzerinden taklit edilemez.

## 8. Test

```sh
cd sites/apis.topluyo.com/Build
go test -count=1 .
go build ./...
```

Testler geçici bir MariaDB veritabanı oluşturur (root erişimi yoksa atlanır) ve canlı veriye dokunmaz.
