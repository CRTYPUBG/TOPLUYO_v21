# Arayüz Hataları

Durum: `[x]` düzeltildi · `[ ]` açık

## Kullanıcı menüsü popup'ı (sol alt profil kartı)

- [x] **İsim banner'ın üstüne takılıyordu.** Banner 4.4em/esnek yükseklikteydi, isim
  bloğu avatar satırına `align-items:flex-end` + negatif margin ile bağlıydı.
  Şimdi: banner 96px sabit, avatar 72px ve `margin-top:-36px` ile yarı yarıya biniyor,
  isim bloğu banner'ın altından `padding-top:8px` ile başlıyor; satır
  `flex; align-items:flex-start; gap:12px; padding:0 16px 12px`.
  Uzun isim/kodda `nowrap + ellipsis` çalışıyor.
  (Dosya: `Main/User.Menu/User.Menu.html`, `Header/ContextMenuUserProfile/ContextMenuUserProfile.html`)

- [x] **Menü listesi yatay dizilmişti, "Kullanıcı ID'sini Kopyala" görünmüyordu.**
  Kök neden: stil seçicisi `#user-profile-book [user-profile-box] > div` hem satırları
  hem de `[user-profile-actions]` *kapsayıcısını* hedefliyordu; kapsayıcıya
  `display:flex` uygulanınca öğeler yan yana dizildi ve taşan öğe `overflow:hidden`
  ile kırpıldı. Düzeltme: kapsayıcı hariç tutuldu
  (`> div:not([user-profile-actions])`), liste
  `flex-direction:column; gap:2px; padding:6px`, tüm satırlar
  `min-height:40px; padding:0 12px; font-size:14px; gap:12px`.
  "Uygulamalar ›" oku `margin-left:auto` ile sağa yaslı.

## Notlar
- Test genişlikleri: 360 / 768 / 1280+ (popup her genişlikte viewport içinde).
- Dışarı tıklama ve ESC ile kapatma korunuyor; `aria-haspopup` / `aria-expanded`
  senkron çalışıyor, kitap `role="menu"`.
