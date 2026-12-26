# COMMUNITY ARCHITECTURE

Mevcut topluluk sisteminin gerçek kaynak kodundan çıkarılmış mimarisi
(6. dilim öncesi durum + 6. dilimde yapılan değişikliklerin işaretlendiği yerler).
Yetki modeli için bkz. [`COMMUNITY-AUTHORIZATION.md`](COMMUNITY-AUTHORIZATION.md).

## Terminoloji eşlemesi

| Kavram | Kodda | Not |
|---|---|---|
| Topluluk | `group` tablosu, `/!api/group/*` | "Sunucu" olarak da anılır |
| Üyelik | `member` tablosu | `UNIQUE(group_id, user_id)` |
| Özel (eski) rol | `role` tablosu + `member.role_ids` | Grup bazlı, `power_*` bayraklı serbest roller |
| Kanal | `channel` tablosu | Metin/ses/web/market tipli |
| Gönderi | `post` tablosu | Kanal mesajları |
| DM mesajı | `message` tablosu | Topluluktan bağımsız |

## Tablolar

### `group` (topluluk)

- `id`, `nick` (benzersiz), `name`, `description`, `image`, `color`, `home`
- `owner_id` — **topluluk sahibi; tek doğruluk kaynağı bu alandır** (`NOT NULL`)
- `everyone_member` — `1`: herkes doğrudan katılır; `0`: katılım isteği + onay
  (`group_joinlist` tablosu)
- `discover_me`, `blocked`, `partner_status`, sosyal alanlar, `model`, `level`, `turbo`
- Tam liste: `install/db.sql` (`CREATE TABLE group`)

### `member` (üyelik)

- `group_id`, `user_id`, `role_ids` (virgüllü özel rol kimlikleri),
  `crew_ids`, `block` (`0` normal, `1` kısıtlı, `2` listelerden gizli/terk),
  `hide`, `order`, `created_at`
- `UNIQUE(group_id, user_id)`

### `role` (özel roller — eski sistem)

- `group_id`, `name`, `color`, `image`
- `power_group`, `power_role`, `power_member`, `power_channel`, `power_post`,
  `power_room`, `power_team`, `power_mention` (0/1 bayraklar)
- Kullanıcıya `member.role_ids` CSV'si ile atanır.

### `channel`

- `group_id`, `nick`+`group_id` benzersiz, `title`, `description`, `color`, `image`
- `type`: `-20` market uygulaması, `0/1` metin, `2` ses, `10/20` web uygulaması
- `read_role_ids`, `write_role_ids`, `control_role_ids` (virgüllü)
- `read_plus_user_ids`, `read_minus_user_ids`, `write_plus_user_ids`,
  `write_minus_user_ids`, `control_plus_user_ids`, `control_minus_user_ids`

### Diğer

- `post`: `channel_id`, `user_id`, `text`, `hide`, `editor_user_id`, `reply_to`,
  `code`; tepkiler `post_reaction`, geçmiş `post_log`.
- `group_joinlist`: bekleyen katılım istekleri (`UNIQUE(user_id, group_id)`).
- `crew`/`team`: ekipler (bu dilimin kapsamı dışı, mevcut hâlleriyle korundu).
- `online` (MEMORY): anlık varlık (`id`, `group_id`, `channel_id`).

## Oluşturma ve yaşam döngüsü

- `Route_Group_Add` (`sites/apis.topluyo.com/Build/main.go`):
  - `owner_id` = oluşturan kullanıcı; sahip için `Add_Member` ile üyelik satırı.
  - Varsayılan kanallar: `beraber-izle` (tip -20, `read_role_ids="0"`),
    `kurallar`/`duyurular` (tip 0/1, okuma `"-1"`),
    `paylasimlar`/`sohbet` (okuma `"-1"`, yazma `"0"`),
    `muhabbet`/`oyun` ses (okuma `"0"`).
  - `user_id > 4` için model-0 grubu zaten varsa yeni grup engeli vardır.
- `Route_Group_Del`: yalnızca `owner_id` eşleşirse; kanallar ve grup silinir
  (üyelik/rol/gönderi yetim kalır — mevcut davranış, 6. dilimde değiştirilmedi).
- `Route_Group_Join`: `everyone_member=1` ise doğrudan `Add_Member`;
  değilse `group_joinlist` isteği. Onay: `Route_Member_Waiter_Accept`.
- `Route_Group_Leave`: sahip ayrılamaz; `block != 0` üye ayrılamaz.
- `Route_Member_Kick`: `power.Member` gerekir; sahip atılamaz.
- `Route_Group_Set*`: profil/home/izinler/sosyal ayarları `power.Group` ister.
  `Route_Group_Set` genel ucu bir taslaktır (`Success(1)` döner).

## Yetki fonksiyonları (6. dilim öncesi)

### `Func_Permission_Power(group_id, user_id)`

1. **Platform moderatörü her toplulukta tam yetki alıyordu** (`Is_Moderator`
   → tüm bayraklar 1). 6. dilimde **kaldırıldı** (bkz. COMMUNITY-AUTHORIZATION).
2. Engelli kullanıcı → boş yetki.
3. Topluluk sahibi → tüm bayraklar 1.
4. Diğerleri → `Model_Permission_Power`: üyeliğin özel rollerinin bayraklarının
   `MAX` değeri (`member.block=0` koşuluyla).

### `Func_Permission_Channel(channel_id, user_id)` → bitmask

Sonuç: `1` okuma, `2` yazma, `4` kontrol (gönderi silme/düzenleme).

- Engelli kullanıcı veya `member.block != 0` → `0`.
- Topluluk sahibi → `7`.
- `read_plus/write_plus/control_plus_user_ids` listeleri ilgili biti ekler;
  `*_minus_user_ids` listeleri biti çıkarır.
- Rol listesi semantiği (`read` için; `write` aynı, `control` yalnızca kesişim):
  - `-1` içerirse → **herkes** (misafir dahil) okuyabilir/yazabilir.
  - `0` içerirse → **topluluk üyeleri**.
  - Belirli rol kimlikleri → `member.role_ids` ile kesişenler.
- Grup `blocked` alanı ve `everyone_member` bu fonksiyonda denetlenmez.

### Gönderi rotaları

- `Route_Post_Add`: `access & 2` (yazma) ister.
- `Route_Post_List`/`Route_Post_Get`: herhangi bir bit ister; geçmiş yetkisize dönmez.
- `Route_Post_Del`/`Route_Post_Set`: `access & 4` veya gönderi sahibi.
- `Route_Channel_Show`/`Route_Channel_Show_Info`: kanal kimliğiyle bulunur,
  `power == 0` ise reddedilir; metin kanallarında son 20 gönderiyi döner.
  (Kimliği bilmek yetki vermez; denetim zaten vardı.)

## Gerçek zamanlı katman

- `Signal(group_id, channel_id, user_id, message)` (`main.go`):
  `http://0.0.0.0:3041/!direct-signal` adresine GET atar.
- **`direct`** servisi (`sites/direct.topluyo.com/main.go`, :3041): WebSocket.
  İstemci ilk mesajda oturum belirtecini gönderir (`TopluyoACCESS` çerezi de
  kabul edilir); belirteçsiz bağlantı negatif karma kimliğiyle "misafir" olur.
  Sonraki her `grup,kanal` mesajı abonelik olarak kaydedilirdi — **6. dilimde
  yetki denetimi eklendi** (`CanSubscribeChannel`).
- **`online`** servisi (`sites/online.topluyo.com/main.go`, :3021): aynı
  abonelik biçimiyle varlık (`online` tablosu + `$room` yayınları).
  **6. dilimde aynı denetim eklendi.**
- **`cable`** servisi (ses, :3051): kanal iznini kendi kopyası
  `TOPLUYO_User_Permission_IN_Channel` ile denetlerdi (zaten vardı).
  Sabit topluluk rollerini bilmez — bkz. bilinen sınırlar.
- Frontend (`Main/Channel.Home/Channel.js`): kanal açılışında
  `Route.direct.send(grup,kanal)` ve `Route.onlineWS.send(grup,kanal)`.

## Arayüz giriş noktaları (6. dilim öncesi)

- Topluluk ayarları: grup menüsündeki "Sunucu Ayarları"
  (`Header/ContextMenuGroupProfile/`, `hide-permission-group-0` koşullu) →
  `Form.Group` sekme penceresi (Profil / Hesaplar / İzinler / Rozetler / Partnerlik).
- Üye listesi sağ menüde; özel rol atama sağ menüdeki üye bağlam menüsünden
  (`LeftRightMenu/Group/RightMenu/ContextMenuMemberInfo.js` → `/!api/member/role/set`).
- Kanal yönetimi kenar çubuğundaki kanal bağlam menülerinden yapılır.

## 6. dilimde bulunan sorunlar

| # | Bulgu | Çözüm |
|---|---|---|
| 1 | Platform moderatörü **tüm topluluklarda** tam yetkiliydi (`Func_Permission_Power` god-mode) | Kaldırıldı; platform rolü topluluk yetkisi vermez |
| 2 | `Route_Permission_Channel` istemcinin gönderdiği `user_id` ile başkasının iznini hesaplıyordu | Artık yalnızca oturum kullanıcısı |
| 3 | `Route_Permission_Power` istemci `user_id` kabul ediyordu | Artık yalnızca oturum kullanıcısı |
| 4 | `Route_Member_List` kimlik doğrulamasız herkesin üye listesini almasına açıktı | `Can_View_Community` denetimi eklendi |
| 5 | WebSocket abonelikleri (`direct`, `online`) yetkisizdi; kanal kimliğini bilen herkes özel kanal yayınlarına abone olabiliyordu | `CanSubscribeChannel`/`CanViewGroupWS` eklendi (iki serviste de) |
| 6 | `Route_Member_Role_Set`: `power_member` taşıyan herkes kendine rol atayabiliyordu | Kendine atama yasağı + `power_role`/sabit admin koşulu eklendi |
| 7 | `Route_Member_Kick`: eşit/yüksek sıradaki üye atılabiliyordu | Hiyerarşi denetimi eklendi; sabit rol satırı da temizlenir |
| 8 | `Route_Abuse_Post`: herhangi bir giriş yapmış kullanıcı herhangi bir gönderiyi şikâyet edebiliyordu | Korundu (kuyruk görünürlüğü yetkili); yalnızca rapor oluşturma |

Kalan bilinen sınırlar için bkz. COMMUNITY-AUTHORIZATION.md § "Bilinen sınırlar".
