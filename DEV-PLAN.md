# Engelsiz Meydan - Geliştirme Planı

Son güncelleme: 2026-12-17

## Proje durumu
Topluyo açık kaynağı Engelsiz Meydan kimliğine uyarlanıyor.
Çalışma dizini: `D:\topluyo-new`

## Çalışan sistem
- Yerel yığın: MariaDB (3306), API (30301), online (3021), access (3031),
  direct (3041), cable (3051), uygulama (3001), router (8080)
- Başlat: `powershell -ExecutionPolicy Bypass -File D:\tmp\opencode\start-stack.ps1`
- Durdur: `powershell -ExecutionPolicy Bypass -File D:\tmp\opencode\stop-stack.ps1`
- Public: https://engelsizmeydan.engelsizforum.com (Cloudflare tünel: `engelsizmeydan`)
- Bakımda sayfası: Cloudflare Worker `engelsizmeydan-edge` (origin kapalıyken 503 gösterir)
- Test hesabı: test@gmail.com / Test1234!

## Tamamlananlar
- [x] Tema yenileme: "Topluyo Kraft" paleti (amber #F2B233, mürekkep #131210)
- [x] Gülücük logoları modernize edildi (logo, market, turbo, favicon.ico)
- [x] Marka: Engelsiz Meydan (başlık, meta, header, footer, dil metinleri)
- [x] Giriş: e-posta Giriş/Kayıt sekmeleri, doğrulama kodu, QR, Google OAuth
- [x] Kick OAuth kodu yazıldı (`sites/auth.topluyo.com/main.go`)
- [x] Sol raya DM butonu + ayırıcı çizgi taşındı
- [x] Görsel hattı: /!cdn router'da servis ediliyor, boş img'ler gizli
- [x] DM tam sayfa: içerik alanında solda sohbet listesi, sağda konuşma
  (`Message.Home`, `Main/Message.Home/Message.Home.html`); ray butonu
  (`#button-message`) bu sayfayı açar; kitap açılır penceresi sadece bağlam
  menülerinden açılan mesajlar için korunuyor; mobilde liste → konuşma geçişi
- [x] Kullanıcı bağlam menüsü: ortak `User.Menu` (`Main/User.Menu/User.Menu.html`)
  profil kartı, sağ panel üyesi, arkadaş listesi, gönderi yazarı, kullanıcı sayfası
  ve kendi profil menüsünde; Profil, Bahset, Mesaj Gönder, Not Ekle, Uygulamalar,
  Sunucuya Davet Et, Arkadaş/Eylem, Yok Say, Engelle, Roller, ID kopyala
- [x] Profil paneli Discord'daki gibi sol alta taşındı (footer dock)
- [x] Gönderi mesaj menüsü: Discord tarzı menü (kendi/başkası ayrımı), hızlı
  tepkiler + Tepki Ekle, Yanıtla (alıntı önizlemesi + gönderide alıntı bloğu),
  Metni Kopyala, Gönderi Hakkında, Uygulamalar, Bağlantı kopyala/paylaş,
  Mesajı Bildir, Gönderiyi Düzenle/Sil, Mesaj ID'sini Kopyala
  - API: `post.reply_to`, `post_reaction` tablosu, `/!api/post/reaction/set`,
    `/!api/abuse/post`; tepkiler `post/list` ve `post/get` yanıtlarında,
    gerçek zamanlı `$post.<kanal>.<gönderi>.reactions` sinyaliyle

- [x] Gönderi kartı yenilemesi (`Main/Channel.Home/Posts.html`): yanıtlanan
  gönderi üstte çizgi olarak görünüyor (tıklayınca kaydırır), gönderi tepkileri
  listeleniyor, yazma alanında yanıt önizlemesi + kapatma, `App.PostMenu`
  (düzenleme/silme yetkisi kontrolü)
- [x] Marka/tema rötuşları (`backend/rendex/views.go`, `!INDEX/index.go.html`):
  Engelsiz Meydan başlığı ve keyword'leri, theme-color `#131210`,
  Space Grotesk fontu, sosyal linkler engelsizforum.com'a yönlendirildi
- [x] Grup sağ menü (`GroupRightMenu_Content.html`) ve sağ menü stilleri
  (`RightMenu.css`) güncellendi

- [x] `phalanx-master/` - **phalanxd**: Go (yalnızca stdlib) ile L7 DDoS koruma
  katmanı + reverse proxy (:8079). Gerçek IP çözümleme (CGNAT dostu), beyaz liste,
  jail/ban, bot doğrulama (ters DNS), hibrit parmak izi, uç nokta rate limit,
  şüphe puanı + PoW challenge, gövde/bağlantı sınırları; config (yaml),
  limiter (memory/redis), guard (score/fingerprint/jail), botverify, metrics,
  admin, proxy, challenge, netutil modülleri + testler, Dockerfile,
  docker-compose, start betikleri, PHALANXD.md

## Sıradaki adımlar (sırayla)
1. **DM mesaj menüsü** - aynı menünün `message` tarafına uygulanması
   (`message.reply_to`, mesaj tepkileri) ve mesaj menüsünün kalanı
   (ilet, işaretle, hatırlatıcı, okunmadı işaretle).

## Önemli teknik notlar
- Derleme çıktıları hem `frontend/build/` hem `backend/public/` altında
  birebir aynı olmalı (`build.sh` kopyalar).
- Yerel Windows'ta `php frontend/rendex.php` dosya sırasını Linux'a göre
  farklı üretir. Değişen bölümleri scratch build'den çıkarıp gerçek pakete
  işlemek için: `D:\tmp\opencode\` altındaki splice betikleri.
- Uygulama backend'i `public/` klasörünü gömer: frontend değişince
  `go build -o D:\tmp\opencode\topluyo-app.exe .` + yeniden başlatma gerekir.
- Go kurulumu onarıldı: `D:\programs\go` (1.22.12).
- MariaDB: `D:\programs\mariadb`, veri: `D:\tmp\opencode\mariadb-data`.
- WSL dağıtımlarına dokunulmaz (başka projelere ait).
