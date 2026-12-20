# Engelsiz Meydan - Proje Durumu

Son güncelleme: 2026-12-18

## Genel
Topluyo açık kaynağı ("Engelsiz Meydan" kimliği) üzerinde çalışılıyor.
Çalışma dizini: `D:\topluyo-new` - Git deposu, dal: `main`.

## Yerel yığın
- MariaDB (3306), API (30301), online (3021), access (3031), direct (3041),
  cable (3051), auth (3061), uygulama (3001), router (8080)
- Başlat: `D:\tmp\opencode\start-stack.ps1` · Durdur: `stop-stack.ps1`
- Router: `D:\tmp\opencode\router.js` (8080 -> servisler, `/!cdn` statik)
- OAuth kimlikleri: `sites/auth.topluyo.com/.env` (git'e girmez)

## Öne çıkan işler
- Marka yenilemesi (amber/mürekkep tema, logolar, dil metinleri)
- Giriş/kayıt: landing giriş sayfası + sağlayıcı seçenekleri (Google/Kick/QR)
- Sunucular paneli (Katıl): arama + popüler sunucular, a11y (aria, ESC)
- Kullanıcı menüsü popup'ı (profil kartı) ve paylaşılan `User.Menu`
- Profil sayfası, afiş (banner) ayarı: 17:6 oranına otomatik kırpma (1360x480)
- phalanx-master: `phalanxd` L7 DDoS koruma katmanı (Go, stdlib)
- İkon sistemi: engelsizmeydan ikon paketi (`/icons/`, `/icons/ui/sprite.svg`);
  header/footer/sol ray ve kullanıcı menüsü yeni `em-icon` setine geçirildi.
  Kalan şablonlarda eski `documenter-icon` kullanımı ICON-MAP.md'ye göre
  kademeli değiştirilecek.
- Hero bileşeni (`Main/Hero/`): kelime döndüren tanıtım hero'su, landing'de.
  `prefers-reduced-motion` ve sekme gizlenince durur.
- Sol ray (`Main/GroupsRail/`): `MyGroupsList` - üye olunan sunucular rayda.

## Arayüz hata listesi
Bkz. `docs/UI-BUGS.md`.
