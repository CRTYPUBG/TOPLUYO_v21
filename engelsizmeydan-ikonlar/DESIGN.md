# DESIGN.md — Engelsiz Meydan Tasarım Sistemi

Bu doküman repodaki mevcut dosyalardan (DEV-PLAN.md, PROJECT-STATE.md, UI-BUGS.md) derlendi.
`[doğrula]` işaretli yerler dosyalarda yoktu; kodla karşılaştırıp doldurun.

## 1. Yığın

| Katman | Teknoloji |
|---|---|
| Frontend | Düz HTML/CSS/JS parçaları, `php frontend/rendex.php` ile birleştirilir |
| Backend | Go (uygulama `public/` klasörünü gömer) |
| Koruma | `phalanxd` (Go, L7 DDoS katmanı, :8079) |
| Veritabanı | MariaDB |

Bu bir React/Tailwind/shadcn projesi değildir. Bileşenler vanilla HTML/CSS/JS olarak yazılır.

## 2. Marka

- Ad: **Engelsiz Meydan**
- Tema: **"Topluyo Kraft"**
- Logolar: gülücük logoları (logo, market, turbo, favicon.ico)

### 2.1 Uygulama ikonu

Tek kaynak: `icons/logo.svg` (512x512, `rx=128` yani kenarın %25'i). Diğer tüm boyutlar bu dosyadan üretilir; ikonu elle yeniden çizmeyin.

```svg
<svg width="512" height="512" class="logo" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg">
  <rect width="512" height="512" rx="128" fill="#F2B233"/>
  <circle cx="186" cy="206" r="27" fill="#1A1508"/>
  <circle cx="326" cy="206" r="27" fill="#1A1508"/>
  <path d="M152 298 Q256 398 360 298" stroke="#1A1508" stroke-width="30" stroke-linecap="round" fill="none"/>
</svg>
```

| Dosya | Boyut | Nerede kullanılır |
|---|---|---|
| `logo.svg`, `favicon.svg` | vektör | Modern tarayıcı sekmesi, uygulama içi logo |
| `favicon.ico` | 16/32/48 | Eski tarayıcılar, `/favicon.ico` isteği |
| `favicon-16.png`, `favicon-32.png`, `favicon-48.png` | 16/32/48 | Sekme, yer imi |
| `apple-touch-icon.png` | 180 | iOS "Ana Ekrana Ekle" (tam kenar, iOS köşeleri kendisi yuvarlar) |
| `android-chrome-192.png`, `android-chrome-512.png` | 192/512 | Android/PWA, yuvarlak köşeli |
| `maskable-512.png` | 512 | Android uyarlanabilir ikon (tam kenar, yüz güvenli alanın içinde) |
| `mstile-150.png` + `browserconfig.xml` | 150 | Windows döşemesi |
| `safari-pinned-tab.svg` | vektör | Safari sabitlenmiş sekme (tek renk) |
| `icon-1024.png` | 1024 | Mağaza ve ana kaynak (tam kenar, saydamlık yok) |
| `og-image.png` | 1200x630 | Paylaşım önizlemesi (Open Graph / Twitter) |
| `logo-square.svg` | vektör | Tam kenar kaynak; platform köşeleri kendisi keser |

Kurallar:

- Rengi, yüz ifadesini ve oranları değiştirmeyin. Yüz yalnızca `#1A1508` ile `#F2B233` kullanır.
- Yuvarlak köşeli sürüm (`logo.svg`) kendi başına durduğunda; tam kenar sürüm (`logo-square.svg`) platformun kendisi maskelediğinde kullanılır. İkisini karıştırmayın, yoksa köşelerde çift yuvarlama görünür.
- Küçük boyutta (16 px) sadece yüz kalır; yazı eklemeyin.
- Mürekkep zeminde (`#131210`) ikon doğrudan konur, çevresine ek çerçeve çizilmez.
- Minimum boş alan: ikon genişliğinin %25'i (köşe yarıçapı kadar).
- Yüklemek için `head-snippet.html` içeriğini `!INDEX/index.go.html` `<head>` bölümüne ekleyin. Dosyalar `/icons/` altında servis edilir; router `/!cdn` kullanıyorsa yolları buna göre değiştirin.

### 2.2 Uygulama içi ikonlar (`icons/app/`)

Aynı yüz (`#1A1508` göz/ağız, `#F2B233` zemin) arayüzün içinde de kullanılır. Boyutlar ekran görüntüsünden yaklaşık ölçüldü, kodla doğrulayın.

| Yer | Dosya | Gösterim boyutu | PNG dosyaları |
|---|---|---|---|
| Üst başlık logosu (marka adının solu) | `logo-header.svg` | ~40 px | `logo-header-40/80/120.png` |
| Sol ray, Market düğmesi | `market.svg` (gülen alışveriş çantası, saydam zemin) | ~32 px, 40 px'lik düğme içinde | `market-32/64/128.png` |
| Sol alt profil paneli, fotoğrafı olmayan kullanıcı | `avatar-default.svg` | ~32 px | `avatar-default-32/64/128/256.png` |
| Turbo göstergesi | `turbo.svg` (şimşek, tahmini tasarım) | 32 px ve üstü | `turbo-32/64/128.png` |

Kurallar:

- Vektör (`.svg`) tercih edilir; PNG yalnızca SVG desteklemeyen yerlerde. Retina ekranlar için gösterim boyutunun 2 katını yükleyin (40 px → `-80.png`).
- Boş avatar her yerde aynı: yuvarlak köşeli (`rx` = %25), düz amber. Kullanıcı fotoğrafı yüklediğinde köşe oranı korunur.
- Market çantası saydam zeminlidir, koyu yüzeyde doğrudan durur; ek kutu çizmeyin.
- Gri tonlu ray düğmeleri (ev, mesaj, `+`) çizgi ikondur ve marka ikonu değildir; amber ve yüz sadece marka ikonlarında kullanılır.
- Turbo ikonu mevcut turbo logosunun yerine geçecekse önce onaylayın. Şimşek biçimi tahmindir.

## 3. Renk

| Token | Değer | Kullanım |
|---|---|---|
| `--em-amber` | `#F2B233` | Ana vurgu rengi |
| `--em-ink` | `#131210` | Mürekkep, ana koyu zemin, `theme-color` |
| `--em-icon-ink` | `#1A1508` | Yalnızca ikon yüzü (göz ve ağız). `--em-ink`'ten bilerek biraz farklı, arayüz zemini olarak kullanılmaz |
| Yüzey tonları | `[doğrula]` | Kart, panel, ayırıcı renkleri |
| Metin tonları | `[doğrula]` | Ana/ikincil metin |

## 4. Tipografi

- Font: **Space Grotesk** (`!INDEX/index.go.html` içinde yüklenir)
- Boyut ölçeği: `[doğrula]`

## 5. Bileşen ölçüleri

### Kullanıcı menüsü popup'ı (`Main/User.Menu/User.Menu.html`)

- Banner: **96px** sabit yükseklik
- Avatar: **72px**, `margin-top: -36px` (banner'a yarı yarıya biner)
- İsim bloğu: banner altından `padding-top: 8px`
- Satır: `display:flex; align-items:flex-start; gap:12px; padding:0 16px 12px`
- Uzun isim/kod: `white-space:nowrap` + `text-overflow:ellipsis`
- Menü listesi: `flex-direction:column; gap:2px; padding:6px`
- Menü satırı: `min-height:40px; padding:0 12px; font-size:14px; gap:12px`
- "Uygulamalar ›" oku: `margin-left:auto`
- Seçici kuralı: satırlar `> div:not([user-profile-actions])` ile hedeflenir; kapsayıcıya `display:flex` uygulanmaz

### Profil afişi (banner)

- Oran **17:6**, otomatik kırpma, çıktı **1360x480**

### Yerleşim

- Sol ray: DM butonu (`#button-message`) + ayırıcı çizgi
- Profil paneli: sol altta (footer dock)
- DM sayfası: solda sohbet listesi, sağda konuşma; mobilde liste → konuşma geçişi

## 6. Erişilebilirlik

- Popup'larda `aria-haspopup` ve `aria-expanded` senkron tutulur
- Menü kapsayıcısı `role="menu"`
- Dışarı tıklama ve **ESC** ile kapanır
- Sunucular paneli: aria etiketleri + ESC
- Hareketli bileşenler `prefers-reduced-motion` altında durur (Hero bileşeni bunu uygular)

## 7. Duyarlılık

Her yeni arayüz şu genişliklerde denenir: **360 / 768 / 1280+**. Popup her genişlikte viewport içinde kalmalıdır.

## 8. Derleme kuralları

- Çıktı hem `frontend/build/` hem `backend/public/` altında birebir aynı olmalı (`build.sh` kopyalar)
- Windows'ta `rendex.php` dosya sırasını Linux'tan farklı üretebilir; splice betikleri `D:\tmp\opencode\` altında
- Frontend değişince: `go build -o D:\tmp\opencode\topluyo-app.exe .` ve yığını yeniden başlatın

## 9. Yeni bileşen ekleme

1. `Main/<Bileşen>/<Bileşen>.html`, `.css`, `.js` olarak oluşturun
2. Renkleri yalnızca CSS değişkenlerinden alın (bölüm 3)
3. ARIA ve klavye davranışını bölüm 6'ya göre ekleyin
4. 360 / 768 / 1280 genişliklerinde deneyin
5. Derleyip `frontend/build` ile `backend/public` eşitliğini doğrulayın
