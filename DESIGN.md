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

## 3. Renk

| Token | Değer | Kullanım |
|---|---|---|
| `--em-amber` | `#F2B233` | Ana vurgu rengi |
| `--em-ink` | `#131210` | Mürekkep, ana koyu zemin, `theme-color` |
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
