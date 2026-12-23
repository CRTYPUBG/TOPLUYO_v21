# Engelsiz Meydan - Proje Durumu

Son güncelleme: 2026-12-23

## Genel
Topluyo açık kaynağı ("Engelsiz Meydan" kimliği) üzerinde çalışılıyor.
Çalışma dizini: `D:\crty-topluyo` - Git deposu, çalışma dalı: `ajan/duzeltmeler`
(`guncelle.ps1` ile `origin/main` ve `origin/tasarim-gecisi` birleştirilir).

## Yerel yığın
- MariaDB (3306), uygulama (3001), API (30301), online (3021), access (3031),
  direct (3041), cable (3051), auth (3061), router (8080); isteğe bağlı Cloudflare tüneli.
- Başlat: `server_baslat.bat` (yalnızca yerel için `local_server.bat`) · Durdur: `server_stop.bat`
- `server.ps1`: servisleri gizli pencerelerde başlatır, logları tek pencerede gösterir;
  düşen çocuk süreçleri üstel geri çekilme ile yeniden başlatır (`.bin\logs\host.log`).
- Router: `router.js` (8080 -> servisler, `/!cdn` statik)
- OAuth kimlikleri: `sites/auth.topluyo.com/.env` (git'e girmez)
- Ön yüz derleme: `cd sites\app.topluyo.com` + `php frontend\rendex.php`; çıktılar
  `frontend\build\` altında üretilir ve `backend\public\` altına kopyalanır (bkz. DESIGN.md).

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

## Açık teknik konular
- Sesli görüşme: uygulama `sites\pro.topluyo.com\meet\v2.5` sürümünü kullanıyor;
  `meet\v2.8` ayrı bir kopya ve uygulamaya bağlı değil (sürüm kararı/QA bekliyor).
- TURN kimlik bilgileri istemcide statik; sunucudan kısa ömürlü kimlik üretimi yok.
  `window.PEER_SERVER` tanımlanırsa istemci sunucudan gelen yapılandırmayı kullanır.

## Arayüz hata listesi
Bkz. `docs/UI-BUGS.md`.
