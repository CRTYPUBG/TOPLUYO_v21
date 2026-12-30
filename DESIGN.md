# DESIGN.md — Engelsiz Meydan Tasarım Sistemi

**Sürüm:** 2.0 — hedef sistem ve sayfa güncelleme kılavuzu  
**Tarih:** 23 Aralık 2026  
**Ürün:** Engelsiz Meydan (`sites/app.topluyo.com`)  
**Çalışma dalı:** `ajan/duzeltmeler`  
**Durum:** Hedef tasarım standardı. Uygulama aşamalı yapılacak; her sayfa bu belgeye göre güncellenecek.

> Bu belge, önceki `DESIGN.md` sürümünün ve `DESIGN-1.md`'nin yerine geçer. Önceki belgelerde geçen `assets/tokens.css`, `assets/js/ui.js`, `em-theme`, `/giris`, `/kesfet`, `/ayarlar`, `Form.Group.html` gibi kaynak ve rotalar bu kod tabanında **yoktur**; dikkate alınmaz. Teknik doğruluk kaynağı çalışan koddur. Bu belge, çalışan koddan türetilmiş hedef tasarım kurallarını ve uygulama sırasını tanımlar.

## İçindekiler

1. [Tasarım yönü ve ilkeler](#1-tasarım-yönü-ve-ilkeler)
2. [Teknik temel, derleme ve kaynak hiyerarşisi](#2-teknik-temel-derleme-ve-kaynak-hiyerarşisi)
3. [Renk ve temalar](#3-renk-ve-temalar)
4. [Tipografi](#4-tipografi)
5. [Boşluk, biçim, gölge, hareket ve katmanlar](#5-boşluk-biçim-gölge-hareket-ve-katmanlar)
6. [Kabuk ve yerleşim](#6-kabuk-ve-yerleşim)
7. [Bileşen sözleşmeleri](#7-bileşen-sözleşmeleri)
8. [Erişilebilirlik standardı](#8-erişilebilirlik-standardı)
9. [İçerik, ses ve terminoloji](#9-içerik-ses-ve-terminoloji)
10. [İkon, marka ve görsel kullanımı](#10-ikon-marka-ve-görsel-kullanımı)
11. [Sayfa sayfa yeniden tasarım planı](#11-sayfa-sayfa-yeniden-tasarım-planı)
12. [Yasak desenler ve kod inceleme kuralları](#12-yasak-desenler-ve-kod-inceleme-kuralları)
13. [Uygulama sırası, dosya haritası ve doğrulama](#13-uygulama-sırası-dosya-haritası-ve-doğrulama)

---

## 1. Tasarım yönü ve ilkeler

### 1.1 Tasarım fikri: "Sakin Meydan"

**Tek cümle:** Sıcak mürekkep ve kâğıt yüzeyler üzerinde tek bir amber vurgu; içerik önde, arayüz geri planda.

Engelsiz Meydan bir "oyun içi gösteri sahnesi" değil, herkesin rahatça kullanabildiği **kamusal bir buluşma alanı** ve sakin bir çalışma masasıdır. Mevcut marka kimliği korunur: amber (`#F3B335`), sıcak mürekkep (`#131210`), kâğıt tonları, Space Grotesk başlıklar ve Nunito gövde. Değişen şey, bu renklerin **miktarı, hiyerarşisi ve disiplinidir**.

Hedef his: güvenilir, okunaklı, olgun, erişilebilir, hafif sıcak. Lüks değil; gösterişli değil; ama özensiz değil. Kullanıcı sayfaya girdiğinde önce ne yapacağını, sonra içeriğini görür; arayüz dikkat çalmak için yarışmaz.

### 1.2 Discord'dan ve "topluyo.com tarzı" desenlerden ayrışma

| Konu | Discord benzeri desen | Topluyo.com tarzı kaçınılan desen | Engelsiz Meydan hedefi |
|---|---|---|---|
| Yüzey | Koyu, yoğun, oyunlaştırılmış | Reklam/kampanya baskısı, katman kalabalığı | Sıcak mürekkep/kâğıt, tek katman, net sınır |
| Renk | Doygun mor/mavi/macenta, çok renkli rol etiketleri | Rastgele gradient, parlayan kartlar | Amber yalnızca birincil eylem, odak ve marka için |
| Hareket | Zıplayan, dönen, sürekli nabız atan öğeler | Dikkat çeken kampanya animasyonları | Kısa, amaçlı, azaltılabilir geçişler |
| Tipografi | Küçük, sıkışık, gölgeli başlıklar | Aşırı büyük, iç içe geçmiş başlıklar | Net ölçek, 1.5–1.6 satır yüksekliği, okunaklı Türkçe |
| Navigasyon | Simge yığını, şekil değiştiren sunucu ikonları | Çok sayıda çağrı, üst üste açılan pencereler | Sabit ray + tek yan panel + tek içerik odağı |
| Güven | Oyunlaştırılmış sayaç ve gürültü | Sahte aciliyet, şişirilmiş sosyal kanıt | Dürüst, sade, gerçek veri; sayaç yalnızca anlamlıysa |
| Erişilebilirlik | Sonradan eklenen katman | Sonradan eklenen katman | Baştan tasarım kuralı: WCAG 2.2 AA |

**Yasak ilham:** Topluyo tarzı "her yeri saran kampanya/duyuru", "kapatması zor üst üste modal", "sahte kullanıcı/çevrimiçi mockup'ı", "anlamsız gradient ve parıltı", "her butonu amber yapmak", "ikonu tek başına bırakmak". Bunlar ürün güvenini doğrudan zedeler.

### 1.3 Mevcut arayüzde "absürt" bulunan ve kaldırılacak desenler

Bu tespitler Aralık 2026 kodu ve `docs/ui-scan-report.md` bulgularına dayanır:

1. **`Main/Explore/Explore.Deal.css` + `#ozellikler[data-deal]`:** Altın leke takipçisi, 3D eğilen kartlar, maskeyle açılan ikinci kopya metin. Tamamı kaldırılır; yerine sakin `.em-card` ızgarası gelir.
2. **`Main/Explore/Explore.Index.html` içindeki `lp-*` bloğu:** Sahte tarayıcı pencereleri, sahte sohbet balonları, sahte sesli oda, sahte erişilebilirlik toggle'ları, sahte grup kartları ve pembe/amberli dekoratif gradient avatarlar. Bunlar yanıltıcı "mock ürün" izlenimi verir. Landing yeniden yazılır; gerçek ürün ekran görüntüsü kullanılacaksa gerçek ekran görüntüsü olur, dekoratif sahte arayüz olmaz.
3. **`Main/Group.Home/Group.Home.html` ve `GroupLeftMenu_Content.html`:** `app_image_get_palette` ve `--primary`/`--secondary` tabanlı gradient yüzeyler. Palet tabanlı arka plan yerine `--surface-1/2` ve `--border` kullanılır; renkli arka plan en fazla çok düşük opaklıkta tek amber tonu olur.
4. **Inline hardcoded renkler:** `#landing-auth` içindeki `#b9b2a4`, `#f0708d`, `#fff`, `Posts.html` içindeki `#8882`, `Login.html` içindeki `#EEE/#222`, `Market_Item.html` fallback renkleri vb. Tümü token'a bağlanır.
5. **İki paralel sistem:** `KRAFT` (öznitelik seçicileri `[button]`, `[book]`, `[menu-channel]`) ile yarım kalmış `em-*` sistemi yan yana. Hedef tek sistem: **global `em-*` bileşenleri + mevcut token ömrü**; eski seçiciler yalnızca geçiş süresince desteklenir.
6. **Görsel gürültü:** Discord tarzı yüzen footer kartları, her yerde blur/glass, sürekli morphing ray ikonları, tüm `body button` öğelerinin amber dolgulu olması. Hedef: zemine oturan sakin kabuk, net yüzeyler, az sayıda güçlü birincil eylem.
7. **Erişilebilirlik borcu:** Açık temada amber metin (1.7–1.9), koyu temada `--danger` metni (4.18), etiketsiz form alanları, eksik `aria-label`, çift `context-menu-member` id'si, klavye ile çalışmayan `div` kontroller, `documenter-icon` kalıntıları.

### 1.4 İlkeler

1. **Erişilebilirlik kabul koşuludur.** WCAG 2.2 AA, klavye ile tam kullanım, ekran okuyucu etiketi ve yeterli kontrast olmadan sayfa "bitti" sayılmaz.
2. **Bir ekranda bir birincil eylem.** Amber dolgusu yalnızca ana CTA, odak halkası ve marka işareti içindir. İkincil işler nötr yüzeyli butonlardır.
3. **İçerik önce gelir.** Kart, gölge ve süsleme içerikten daha fazla dikkat çekemez. Dekoratif görsel yoksa boşluk ve tipografi kullanılır.
4. **Dürüst arayüz.** Sahte istatistik, sahte çevrimiçi kullanıcı, sahte pencere/mockup, yapay aciliyet ve gizli maliyet yoktur.
5. **Tek kaynak, tek desen.** Aynı iş için tek global bileşen ve tek CSS tanımı vardır. Sayfa içi kopya CSS bırakılmaz.
6. **Sakin yüzey, net sınır.** Düz yüzey + 1px hairline kenarlık esastır. Blur/glass yalnızca modal arka planındadır.
7. **Hareket amaçlıdır.** Animasyon yalnızca durum değişimini açıklar; 320ms'yi aşmaz; `prefers-reduced-motion` ile tamamen susar.
8. **Türkçe önce.** Metinler kısa, doğal, kapsayıcı Türkçedir. Teknik jargon ve çeviri kokusu kullanılmaz.
9. **Klavye görünürdür.** Odak halkası her temada net biçimde görünür; odak sırası mantıklıdır; modal/menü kapanınca odak tetikleyiciye döner.
10. **Token yoksa stil yoktur.** Renk, boşluk, yarıçap, gölge, süre ve katman değerleri token'dan gelir. Yeni hardcoded değer eklenmez.

### 1.5 Başarı ölçütleri

- Üç tema (koyu, açık, yüksek kontrast) ve 320 / 360 / 600 / 768 / 1024 / 1280 / 1440 px genişliklerde yatay taşma yok.
- Tüm metinlerde normal metin ≥ 4.5:1, büyük metin ≥ 3:1, arayüz sınırı ve odak ≥ 3:1.
- Tüm etkileşimli hedefler en az 44×44 CSS px (komşu hedefler arasında en az 8px boşluk).
- Klavye ile tüm akışlar tamamlanabilir; hiçbir yerde yalnızca renkle anlam aktarılmaz.
- Landing'de sahte mock arayüz, 3D/deal efekti, dekoratif gradient yok; ilk bakışta tek ana CTA ve tek yardımcı CTA görünür.
- `body` genel buton stili amber dolgusu üretmez; amber dolgu `.em-btn--primary` ile açıkça seçilir.
- `documenter-icon` kullanımı sıfırdır; `var(--primary)` gibi tanımsız/eski token kullanımı yoktur.
- Her sayfa derleme sonrası üç temada ve klavyeyle kabul kontrolünden geçer.

---

## 2. Teknik temel, derleme ve kaynak hiyerarşisi

### 2.1 Yığın ve sınırlar

- **Frontend:** Vanilla HTML + CSS + JavaScript. React, Vue, Tailwind, SASS, bundler yoktur. `documenter` / `$Base` / `$Rendex` tabanlı mevcut çalışma zamanı korunur.
- **Şablonlar:** `frontend/rendex/` altındaki `.html`, `.go.html` ve `.js` dosyaları. Sunucu tarafı Go şablonları `backend/rendex/views.go`, istemci görünümleri `_views.js`, stiller `_styles.css`, scriptler `_scripts.js` içine derlenir.
- **Derleyici:** `sites/app.topluyo.com/frontend/rendex.php`. PHP yalnızca derleme aracıdır.
- **Backend:** Go; API `/!api/...`, rotalar ve gerçek zamanlı kanallar. Tasarım değişikliği backend iş mantığını değiştirmez; ancak eksik rota (ör. Market 404) tasarım kabulünü engeller.
- **Temel dizin:** Bu belgedeki `rendex/...` yolları `sites/app.topluyo.com/frontend/rendex/` altındadır. `public/...` yolları `sites/app.topluyo.com/backend/public/` altındadır.

### 2.2 Derleme sırası ve CSS'in gerçek yüklenme düzeni

`rendex.php` tüm dosyaları `rendex/` altından toplar ve şu kurallarla sıralar:

1. Önce `cssFirst` listesindeki temel dosyalar, bu sırayla:
   `!\Standart.css` → `!\Layout.css` → `!\theme.css` → `!\menu.css` → `!\Scrollbar.css` → `!\favicon.css` → `!\markdown.css`
2. Sonra klasör derinliği az olan önce gelir (kök dosyalar alt klasörlerden önce).
3. Aynı derinlikte yollar alfabetik sıralanır.
4. Her `.html` dosyasındaki `<css>...</css>` blokları `_styles.css` içine, dosyanın sıralamadaki yerinde eklenir; `<script>` blokları `_scripts.js` içine eklenir; `.html` görünümleri `$Rendex[...]` fonksiyonlarına, `.go.html` dosyaları `views.go` içine dönüşür.

Sonuçlar `frontend/build/` altına yazılır:

- `build/_styles.css`, `build/_scripts.js`, `build/_views.js`, `build/views.go`
- Ayrıca `_documenter.js` ve benzeri mevcut çıktılar yerinde korunur.

**Kritik sonuç:** CSS yükleme sırasına güvenerek "sonra yazdım, kazanır" denemez. Sayfa içi `<css>` blokları derlemede global pakete karışır ve beklenmedik yerde ezebilir. Yeni kurallar düşük özgüllüklü, kapsamı belli seçicilerle yazılır; `!important` eklenmez.

### 2.3 Katman modeli

| Katman | Sorumluluk | Dosya / yer | Kural |
|---|---|---|---|
| L0 — Tokenlar ve temalar | Renk, tipografi, boşluk, radius, gölge, süre, z-index | `!\Standart.css` içindeki `:root` ve tema blokları | Tek doğruluk kaynağı. `icons.css` yalnızca ikon geometrisi/sınıfı tanımlar, tema rengi ezmez. |
| L1 — Reset ve temel öğeler | `html/body`, tipografi temeli, form reset, odak stili, scrollbar | `!\Standart.css`, `!\Layout.css` | Eski `--primary`, `--light` vb. yalnızca geçici köprüde. |
| L2 — Kabuk | Header, footer, rail, sidebarlar, içerik alanı | `!\Layout.css` + `!\INDEX\index.go.html` (yalnızca yapı) | Ölçüler token'dan; inline shell CSS kaldırılır. |
| L3 — Global bileşenler | Buton, alan, kart, menü, modal, sekme, avatar, yükleyici, boş durum | `!\Standart.css` sonunda **"EM DESIGN SYSTEM"** bölümü | Tüm `em-*` sınıfları burada tanımlanır. Yeni sayfa içi bileşen CSS'i eklenmez. |
| L4 — Sayfa yerleşimi | Yalnızca o sayfaya özgü düzen | Sayfanın kendi dosyasındaki `<css>` veya yanındaki `.css` | `.page-...` veya `[page="..."]` kapsamı; ortak görünüm L3'ten gelir. |

**Kural:** Bir sınıf iki farklı sayfada kullanılıyorsa artık global bileşendir; tanımı `!\Standart.css`'e taşınır. Bir sayfa yalnızca kendi düzenini (grid sütunları, max-width, sıralama) tanımlar; renk, radius, gölge, buton görünümü yazmaz.

### 2.4 Mevcut gerçekler ve borç envanteri

Bu belge yazılırken kodda gözlenen ve göç sırasında kapatılacak durum:

- `!\Standart.css` içinde KRAFT tokenları, üç tema, `--em-*` uyumluluk katmanı ve "KRAFT COMPONENT PASS 1–3 / FORUM EDITION" blokları vardır. Bileşenlerin bir kısmı hâlâ `[button]`, `[book]`, `[menu-item]`, `[info]` gibi eski öznitelik seçicileriyle çalışır.
- `backend/public/icons/ui/icons.css`, `/icons/ui/sprite.svg` ikon sistemi ve `.em-icon` sınıfını tanımlar. Ancak kendi `:root` bloğunda `--em-amber: #F3B335`, `--em-danger: #E5484D`, `--em-success: #06C505` değerlerini sabitler; tema duyarlı değildir ve `!\Standart.css`'teki `--em-amber` ile çakışır.
- `!\INDEX\index.go.html`, `<style>` içinde `body { --primary: #F3B335; }` hardcode eder ve geniş bir inline kabuk CSS'i barındırır. Kodda `var(--primary)` yaklaşık 51 yerde geçer; `--primary` yüksek kontrast temasında `#FFC940` olmaz, açık temada metin için uygun değildir.
- `--primary-text`, `--primary-outline`, `--secondary`, `--ink`, `--color`, `--light` gibi eski değişkenler farklı dosyalarda farklı anlamlarda kullanılır (`Forms/Modal.html`, `Market_Item.html`, `Explore.Index.css`, `Hero.css`, `User.Home.html` vb.). `--light` bazı yerde kenarlık bazı yerde yüzey tonu olarak kullanılır.
- `em-*` sınıflarının bir bölümü yalnızca sayfa içi CSS'te tanımlıdır: `Main/Explore/Explore.Index.html` (`em-card`, `em-panel`, `em-server-card`, `em-field`), `Main/Explore/Explore.Index.css` ve `Explore.Deal.css`, `Main/Hero/Hero.css` (`.em-hero`, `.em-btn`), `Market/Market_Item.html` (`.em-tabs`, `.em-app-card`, `.em-tab`), `Market/Market_App.html`, `Main/Group.Home/Group.Home.html` (`.em-grup-karti`), `Main/User.Home/User.Home.html`, `Main/Message.Home/Message.Home.html`, `Main/User.Menu/User.Menu.html`, `Header/ContextMenuUserProfile/Form.ProfileDevices.html` (`.em-sr`), `Main/Main.css`, `Main/Channel.Home/Channel.css`.
- `Main/Design/Design.css` ortak `.em-panel`, `.em-app-card`, `.em-grup-karti` vb. için radius/border/hover tanımlar; ancak hover'ı tıklanmayan kartlara da uygular ve tüm yüzeyleri 16px'e zorlar. Bu dosya global katmana çözülür.
- `documenter-icon="..."` eski ikon mekanizması hâlâ yaklaşık 111 yerde kullanılır (`Header/ContextMenuUserProfile`, `GroupLeftMenu_Content`, `GroupRightMenu_Content`, `Forms/Modal`, `Posts.html`, `user` sayfaları vb.). Yeni `.em-icon` sistemi yaklaşık 150 yerde kullanılır.
- `em-theme`, `em-dialog`, `em-empty`, `em-skeleton`, `em-avatar`, `em-toast` gibi isimlerin bir kısmı gerçek kodda **yoktur**; belge bunları yeni hedef sınıflar olarak açıkça işaretler.
- Eski belgelerdeki `assets/tokens.css` yolu, `/giris` rotası, `/ayarlar` rotası gibi anlatımlar gerçek dışıdır. Gerçek rotalar `App.js` / `Route.view()` içindedir; gerçek dosya adları bu belgede listelenmiştir.

### 2.5 Eski tokenlar için geçici köprü

Göç tamamlanana kadar `!\Standart.css` içindeki `:root` bloğuna şu köprüler eklenir; yeni kodda **kullanılmaz**:

```css
:root{
  --primary: var(--brand);              /* yalnızca eski amber dolgular için */
  --primary-text: var(--brand-contrast);
  --ink: var(--text);                   /* metin bağlamı; buton ise --brand-contrast */
}
```

Kurallar:

- `var(--primary)` ile metin/ikon rengi verilmez; metin için `var(--accent-text)` kullanılır.
- Mevcut `var(--primary)` kullanımları gözden geçirilir: amber **dolgu** ise `var(--brand)`, metin/link/ikon ise `var(--accent-text)`, odak ise `var(--focus-ring)` yapılır.
- `index.go.html` içindeki `--primary: #F3B335` satırı kaldırılır. `--light` kullanımları anlamına göre `--border` / `--hover` / `--surface-3` ile değiştirilir.
- `--lp-*`, `--deal-*`, `--lp-rose` gibi pazarlama/dekorasyon değişkenleri tamamen silinir.
- `frontend/icons/ui/icons.css` / `backend/public/icons/ui/icons.css` içindeki sabit renk tanımları kaldırılır; ikon renkleri `.em-icon--amber` için `var(--accent-text)`, `--danger` için `var(--danger-text)`, `--success` için `var(--success-text)` kullanır. Varsayılan `.em-icon` `currentColor` kalır.

---

## 3. Renk ve temalar

### 3.1 Token modeli

Renkler iki eksende anlam taşır:

1. **Yüzey ölçeği:** `--bg` (kanvas) → `--surface-1` (kart/kabuk) → `--surface-2` (ikincil yüzey/input) → `--surface-3` (üçüncül/hover).
2. **İşlevsel ton:** Dolgu (`--brand`, `--danger`, `--success`, `--warning`) ve metin (`--accent-text`, `--danger-text`, `--success-text`, `--warning-text`). Dolgu tonu metin olarak kullanılmaz.

Mevcut tokenlar korunur: `--bg`, `--surface-1..3`, `--border`, `--border-strong`, `--text`, `--text-muted`, `--hover`, `--front`, `--back`, `--back-opacity`, `--light`, `--brand`, `--brand-deep`, `--brand-soft`, `--brand-contrast`, `--success`, `--warning`, `--danger`, `--accent` (yalnızca eski uyumluluk).

**Eklenecek hedef tokenlar:**

| Token | Anlamı |
|---|---|
| `--text-faint` | Üçüncül metin, yardımcı etiket; yine en az 4.5:1 |
| `--accent-text` | Amber/metin bağlamı: link, vurgu, anlamlı ikon |
| `--danger-text` / `--success-text` / `--warning-text` | İlgili durumun metin/ikon tonu |
| `--on-danger` | `--danger` dolgusu üzerindeki metin/ikon |
| `--border-input` | Form alanı sınırı; yüzeylere karşı ≥ 3:1 |
| `--focus-ring` | Klavye odak halkası; her temada yüzeylere karşı ≥ 3:1 |
| `--scrim` | Modal/menü arkası karartma |

### 3.2 Üç tema için kanonik değerler

| Token | Koyu (`data-theme="dark"`) | Açık (`data-theme="light"`) | Yüksek kontrast (`data-theme="contrast"`) |
|---|---|---|---|
| `--bg` | `#131210` | `#F6F3EC` | `#000000` |
| `--surface-1` | `#1A1815` | `#FFFFFF` | `#000000` |
| `--surface-2` | `#211E1A` | `#FBF9F4` | `#0F0F0F` |
| `--surface-3` | `#2A2621` | `#F1EDE4` | `#1A1A1A` |
| `--border` | `rgba(244,240,230,.09)` | `rgba(26,24,21,.10)` | `#8C8C8C` |
| `--border-strong` | `rgba(244,240,230,.18)` | `rgba(26,24,21,.18)` | `#FFFFFF` |
| `--border-input` | `#77726A` | `#8A8478` | `#FFFFFF` |
| `--text` | `#F4F1EA` | `#1A1815` | `#FFFFFF` |
| `--text-muted` | `#B8B2A6` | `#5E5A52` | `#D6D6D6` |
| `--text-faint` | `#9A9488` | `#6B675D` | `#B0B0B0` |
| `--brand` | `#F3B335` | `#F3B335` | `#FFC940` |
| `--brand-deep` | `#D99A1B` | `#D99A1B` | `#E6B12E` |
| `--brand-soft` | `rgba(242,178,51,.14)` | `rgba(242,178,51,.14)` | `rgba(255,201,64,.18)` |
| `--brand-contrast` | `#1A1508` | `#1A1508` | `#000000` |
| `--accent-text` | `#F3B335` | `#8A5A00` | `#FFC940` |
| `--danger` | `#E05D4B` | `#B3261E` | `#FF7A6B` |
| `--danger-text` | `#FF9B8E` | `#A8281C` | `#FF9C90` |
| `--on-danger` | `#1A0A07` | `#FFFFFF` | `#000000` |
| `--success` | `#4CAF7D` | `#2E8B5F` | `#4CE0A0` |
| `--success-text` | `#8BE3B9` | `#146C46` | `#7BF2BE` |
| `--warning` | `#E8A33D` | `#A66A00` | `#FFD23F` |
| `--warning-text` | `#F4C97E` | `#7A4E00` | `#FFD23F` |
| `--focus-ring` | `#F3B335` | `#7A4E00` | `#FFC940` |
| `--hover` | `rgba(244,240,230,.06)` | `rgba(26,24,21,.05)` | `rgba(255,255,255,.14)` |
| `--scrim` | `rgba(8,7,6,.64)` | `rgba(26,24,21,.38)` | `rgba(0,0,0,.82)` |
| `--back-opacity` | `rgba(19,18,16,.85)` | `rgba(246,243,236,.85)` | `rgba(0,0,0,.88)` |
| `--light` (geçiş) | `rgba(244,240,230,.07)` | `rgba(26,24,21,.06)` | `rgba(255,255,255,.12)` |

Notlar:

- `--text-muted` artık alfa değil **opak hex** olarak tanımlanır; böylece her yüzeyde ölçülebilir kontrast garanti edilir. Mevcut `rgba(26,24,21,.6)` açık temada `#F1EDE4` üzerinde ~3.98:1 kalıyordu; yeni değer 5.87:1'dir.
- `--brand` açık temada yalnızca dolgu ve marka işaretidir. Metin/ikon için `--accent-text` kullanın; `#F3B335` beyaz üzerinde ~1.86:1'dir.
- `--danger`, `--success`, `--warning` dolguları durum göstergesi, ikon, ince çizgi ve grafik içindir. Normal metin için daima `*-text` token'ı kullanılır. Solid tehlike butonu `.em-btn--danger` için `--on-danger` kullanılır; başarı/uyarı için solid buton üretilmez, yumuşak tonlu yüzey + `*-text` kullanılır.
- `--back-opacity` artık cam efektini değil, yalnızca modal arka planı gibi zorunlu katmanları tanımlar.

### 3.3 Ölçülmüş minimum kontrast oranları

Aşağıdaki oranlar WCAG 2.x bağıl parlaklık formülüyle `--bg` ve `--surface-1..3` yüzeylerine karşı hesaplanan **en düşük** değerlerdir (Aralık 2026). Renk değiştirildiğinde yeniden hesaplanmalıdır.

| Token | Koyu | Açık | Kontrast | Gereksinim |
|---|---:|---:|---:|---|
| `--text` | 13.32 | 15.16 | 17.40 | ≥ 4.5 (AA normal) |
| `--text-muted` | 7.12 | 5.87 | 11.97 | ≥ 4.5 |
| `--text-faint` | 4.98 | 4.83 | 8.03 | ≥ 4.5 |
| `--accent-text` | 8.09 | 5.07 | 11.34 | ≥ 4.5 |
| `--brand-contrast` (üzerinde `--brand`) | 9.80 | 9.80 | 13.68 | ≥ 4.5 |
| `--brand-contrast` (üzerinde `--brand-deep`) | 7.44 | 7.44 | 10.69 | ≥ 4.5 |
| `--danger-text` | 7.39 | 6.02 | 8.63 | ≥ 4.5 |
| `--success-text` | 9.86 | 5.51 | 12.67 | ≥ 4.5 |
| `--warning-text` | 9.66 | 6.16 | 12.05 | ≥ 4.5 |
| `--on-danger` (üzerinde `--danger`) | 5.35 | 6.54 | 8.25 | ≥ 4.5 |
| `--border-input` | 3.15 | 3.18 | 17.40 | ≥ 3.0 (UI bileşeni) |
| `--focus-ring` | 8.09 | 6.16 | 11.34 | ≥ 3.0 (odak göstergesi) |

`--success`/`--warning` dolguları açık temada sırasıyla ~3.61 / 3.84'tür; bu yüzden metin değildir. `--danger` koyu temada `--surface-3` üzerinde ~4.18'dir; metin için `--danger-text` zorunludur. Yarı saydam yüzey veya `color-mix` kullanılan yerlerde kontrast bu tabloya göre varsayılamaz; birleşik arka plan üzerinden yeniden ölçülür.

### 3.4 Tema sözleşmesi ve geçiş

- Depolama anahtarı: `localStorage._theme`; değerler: `theme-dark`, `theme-light`, `theme-contrast`. Varsayılan: `theme-dark`.
- Kanonik kaynak: `<html data-theme="dark|light|contrast">`. Geriye dönük uyum için `html` üzerinde `theme-light`/`theme-dark` sınıfları ve gerekli yerlerde `body` sınıfları senkron tutulur. `color-scheme`, `data-theme`'e göre `light` veya `dark` olur (`contrast` = `dark`).
- `!\Standart.css` tema blokları tüm yeni tokenları (metin, durum, focus, border-input, scrim) üç temada da tanımlar.
- `index.go.html` ve `Header/ContextMenuUserProfile/ContextMenuUserProfile.html` aynı uygulama mantığını kullanır; birbirinden kopuk tema döngüsü kalmaz. Mümkünse iki-üç satırlık ortak bir yardımcı fonksiyon kullanılır; yeni dosya/kütüphane eklenmez.
- Kullanıcıya üç seçenekli tema kontrolü sunulur (radyo/bölümlü kontrol); sadece "bir sonraki temaya geç" diyen belirsiz satır kullanılmaz. Her seçenek `aria-checked`/seçili durum bildirir.
- QR kod istisnası: QR kodu her temada **beyaz zemin üzerinde siyah** kalır; `filter: invert(1)` ile ters çevrilmez. Bu tek istisna `Login_WithQR.html` içinde açıkça belgelenir.
- Üçüncü taraf marka ikonları (Google, Kick vb.) kendi logo renklerini koruyabilir; metin ve buton zemini yine token kullanır.

### 3.5 Renk kullanım kuralları

- Sayfa/ bileşen CSS'inde **çıplak hex/rgb/rgba yasak**; yalnızca tokenlar ve `color-mix(in srgb, var(--token) N%, transparent)` kullanılır. İstisnalar: QR kodu, üçüncü taraf logo renkleri, token tanım dosyası.
- Büyük yüzeylerde gradient yoktur. Tek istisna, `!\theme.css`'in çok düşük opaklıktaki sıcak üst ışık geçişidir; düşük kontrastı veya okunabilirliği etkilememelidir. Kart arka planlarında gradient kullanılmaz.
- Durum anlamı yalnızca renkle aktarılmaz: hata ikonu + metin + `aria-invalid`; çevrimiçi durum noktası + erişilebilir metin; doğrulanmış rozet ikon + metin; canlı yayın `Canlı` etiketi.
- Seçim (`::selection`): `background: var(--brand-soft); color: var(--text)`. Odak: `outline: 2px solid var(--focus-ring); outline-offset: 2px` (açık temada koyu amber/brown halka).

---

## 4. Tipografi

### 4.1 Aileler ve yükleme

- **Başlık / display:** `Space Grotesk`, yedek `Nunito, system-ui, sans-serif`
- **Gövde / arayüz:** `Nunito`, yedek `system-ui, -apple-system, "Segoe UI", sans-serif`
- **Kod / teknik metin:** `ui-monospace, "Cascadia Code", Consolas, monospace`
- Token olarak `--font-display`, `--font-body`, `--font-mono` tanımlanır; bileşenlerde sabit font adı yazılmaz.
- Google Fonts yüklemesi `!\INDEX\index.go.html` içindeki CSS `@import`'undan çıkarılıp `<head>` içinde `<link rel="preconnect">` + `<link rel="stylesheet" ... display=swap>` olarak yüklenir. Space Grotesk 500/600/700; Nunito 400/600/700/800 ağırlıkları yeterlidir. Yeni font ailesi eklenmez.
- Yedek fontla oluşan düzen kaymasını sınırlamak için `font-display: swap` ve satır yüksekliği token'ları kullanılır.

### 4.2 Ölçek

| Token | Px | Kullanım | Satır yüksekliği | Ağırlık |
|---|---:|---|---:|---:|
| `--text-display-lg` | 56 (mobil `--text-display-lg-mobile`: 32) | Landing hero `h1` yalnızca | 1.05–1.1 | 700 |
| `--text-headline-lg` | 32 | Sayfa ana başlığı (profil, market, ayarlar) | 1.15 | 700 |
| `--text-headline-md` | 24 | Bölüm başlığı, modal başlığı | 1.2 | 700 |
| `--text-title-lg` | 20 | Kart/panel başlığı | 1.3 | 700 |
| `--text-title-md` | 16 | Alt başlık, liste öğesi adı | 1.35 | 600–700 |
| `--text-body-lg` | 16 | Ana gövde, profil açıklaması, landing paragrafı | 1.55–1.6 | 400–600 |
| `--text-body-md` | 14 | Yoğun arayüz metni, açıklamalar | 1.55 | 400–600 |
| `--text-label-lg` | 14 | Buton, form etiketi, menü satırı | 1.35 | 600–700 |
| `--text-label-md` | 12 | Yardımcı etiket, rozet, zaman | 1.35 | 600–700 |
| `--text-label-sm` | 12 | Minimum yardımcı metin | 1.3 | 600 |

**Kurallar:**

- Gövde metni 14px'in altına inmez; ana okuma metni 16px'tir. 12px yalnızca yardımcı etiket, zaman, rozet ve yoğun meta içindir.
- Landing hero `h1` dışında hiçbir başlık 32px'i aşmaz. 404 sayfasındaki dev 104px rakam kaldırılır; `headline-lg`/display 56 sınırına uyulur.
- Uzun başlık ve paragraflar ortalanmaz; landing hero ve CTA dışında sol hizalıdır. Landing hero açıklaması en fazla 42rem, akış/ayar içerikleri okunabilir genişlikte tutulur.
- `text-transform: uppercase` Türkçe içerikte kullanılmaz (`i → I` yerine `İ` sorunu ve bağırma etkisi). Kısa İngilizce teknik etiketler gerekiyorsa `lang="en"` ve küçük harf aralığı kullanılabilir; Türkçe `[menu-title]` başlıkları cümle düzenindedir.
- Sayısal sayaç, saat ve tablo hücrelerinde `font-variant-numeric: tabular-nums`.
- `b/strong` görsel vurgu için 700 ağırlıktır; marka rengi vermek için kullanılmaz (`[markdown] strong` `--text` renginde kalır).
- Başlık hiyerarşisi atlanmaz (`h1` → `h2` → `h3`); kart başlıkları gerekmedikçe `h2/h3` düzeyinde olur, modal başlığı kendi `h2`'sidir.
- Satır sonu ve kelime kırma: uzun URL/kod için `overflow-wrap: anywhere`; başlıklarda `text-wrap: balance`, paragraflarda `text-wrap: pretty` desteklenen tarayıcılarda kullanılır.

---

## 5. Boşluk, biçim, gölge, hareket ve katmanlar

### 5.1 Boşluk ölçeği

Mevcut tokenlar korunur; 4px tabanlıdır:

| Token | Değer | Tipik kullanım |
|---|---:|---|
| `--gutter-xs` | 4px | İkon-metin arası, rozet içi dikey |
| `--gutter-sm` | 8px | Buton içi yatay, komşu ikonlar, kart başlığı altı |
| `--gutter-md` | 12px | Form alanı içi, liste satırı dikey boşluğu |
| `--gutter-lg` | 16px | Kart içi (kompakt), grid boşluğu, sayfa yan boşluğu (mobil) |
| `--gutter-xl` | 24px | Kart/panel içi (geniş), sayfa yan boşluğu (desktop) |
| `--section-space` | 48px | Landing bölümleri arası, büyük form bölümleri |

- İçerik yoğunluğu: sohbet/akış satırları kompakt (8–12px), ayarlar/profil/market ferah (16–24px), landing bölümleri 48px ritimle.
- Sayfa yan boşluğu: ≥1024px'te 24px, 601–1023px'te 16px, ≤600px'te 12px. Sidebar'lar kendi iç boşluklarını 12–16px tutar.
- Kart içi boşluk: kompakt kart 16px, standart kart 20–24px; modal içeriği 20–24px. Aynı kart tipinde iç boşluk sayfa sayfa değişmez.
- Negatif margin veya `space` özniteliğiyle rastgele boşluk açma yerine grid/flex `gap` kullanılır.

### 5.2 Biçim ve yarıçap

| Token | Değer | Kullanım |
|---|---:|---|
| `--radius-xs` | 4px | Küçük etiket, code, kompakt menü satırı |
| `--radius-sm` | 8px | Buton, input, select, menü satırı, sekme |
| `--radius-md` | 12px | Kart, panel, context menu, book, alert |
| `--radius-lg` | 16px | Modal, hero görsel çerçevesi (yalnızca gerekliyse) |
| `--radius-pill` | 999px | Rozet, filtre çipi, durum etiketi |

- **Avatar ve topluluk ikonları:** `border-radius: 25%` (kareye yakın yumuşak köşe) korunur — marka imzasıdır. Ray ikonları `radius-md` (12px) kullanır; hover'da şekil değiştirmez.
- Tüm butonlar/inputlar `radius-sm`; alanlar 44px yüksekliğinde ve `border: 1px solid var(--border-input)` ile net sınırlıdır. Focus'ta kenarlık `--focus-ring` ve dış halka token'ı devreye girer.
- Modallar `radius-lg`; içindeki kartlar `radius-md`. Rastgele `1.25rem`, `.7em`, `100px` gibi tek seferlik radius değerleri kaldırılır.
- Tam yuvarlak (circle) yalnızca durum noktası, sayaç ve avatar seçenekleri gibi gerçekten dairesel öğelerde kullanılır; dekoratif daire/avatar üretilmez.

### 5.3 Gölge ve derinlik

- Düz yüzey + 1px kenarlık varsayılandır. Statik kart, panel, sidebar bölümü ve liste satırı gölge kullanmaz.
- Gölgeler yalnızca gerçekten üstte yüzen katmanlarda: dropdown, context menu, `[book]`, tooltip, modal, toast. Tokenlar: `--shadow-sm` (hafif, küçük yükseltiler), `--shadow-md` (menü/tooltip), `--shadow-lg` (modal/book).
- Açık temada gölge sertliği azaltılır:
  `--shadow-sm: 0 1px 2px rgba(26,24,21,.08); --shadow-md: 0 6px 18px rgba(26,24,21,.12); --shadow-lg: 0 18px 40px rgba(26,24,21,.18);`
  Koyu ve contrast temada mevcut koyu gölgeler korunur.
- **Blur/glass yok:** Header, footer, sidebar, kartlar, context menu ve modal içeriği opak token yüzey kullanır. Yalnızca modal/menü arkasındaki `[backdrop]`/`.topluyo-modal` katmanı `backdrop-filter: blur(4px)` + `--scrim` kullanabilir. `18px`/`20px` saturation blur'ları kaldırılır.
- Hover'da kart yalnızca 1px yükselir (`translateY(-1px)`) ve yalnızca gerçekten tıklanabilir kartlarda; dokunmatikte ve `prefers-reduced-motion` altında yoktur.

### 5.4 Hareket

| Token | Değer | Kullanım |
|---|---:|---|
| `--dur-state` | 120ms | Hover, focus, basma, renk değişimi |
| `--dur-exit` | 150ms | Menü/modal kapanışı |
| `--dur-enter` | 220ms | Menü/modal açılışı, sayfa yükleme |
| `--dur-slow` | 320ms | Yalnızca hero kelime rotasyonu gibi sınırlı büyük geçiş |
| `--ease` | `cubic-bezier(.22,.8,.24,1)` | Tüm standart geçişler |

- Geçiş yalnızca `transform`, `opacity`, `background-color`, `border-color`, `box-shadow` üzerinde yapılır; `width/height/top/left` animasyonu yalnızca drawer açma/kapama için ve sınırlı biçimde kullanılır.
- Basma geri bildirimi abartısız: `translateY(1px)` veya kısa opacity değişimi; `scale(.94)` gibi zıplayan küçültmeler kaldırılır.
- Sonsuz döngü, otomatik carousel, dikkat çeken pulse yoktur. Hero kelime rotasyonu sekme görünmez olunca durur; hover/focus'ta durdurulabilir; `prefers-reduced-motion: reduce` altında tamamen durur ve ilk kelime statik görünür.
- Skeleton shimmer yalnızca hareket azaltma kapalıyken yumuşakça akar; azaltma açıkken sabit yüzey olur.
- Global `prefers-reduced-motion` bloğu korunur; tüm yeni animasyonlar bu bloğa uyar. Sayfa açılış fade'i (`body.opening .main`) yalnızca bir kez, 220ms.

### 5.5 Z-index ölçeği

Mevcut rastgele `1, 9, 10, 11, 50, 100` değerleri yerine:

| Token | Değer | Katman |
|---|---:|---|
| `--z-base` | 0 | Normal akış |
| `--z-sticky` | 10 | Sticky title-bar, sidebar başlıkları |
| `--z-chrome` | 30 | Header, footer |
| `--z-drawer` | 40 | Mobil sidebarlar, rail drawer |
| `--z-menu` | 60 | Context menu, book, dropdown, tooltip |
| `--z-modal` | 80 | Modal, question |
| `--z-toast` | 90 | Alert/toast |
| `--z-skip` | 110 | Skip-link |

### 5.6 Diğer hedef tokenlar

```css
:root{
  /* tipografi aileleri */
  --font-display: "Space Grotesk", "Nunito", system-ui, sans-serif;
  --font-body: "Nunito", system-ui, -apple-system, "Segoe UI", sans-serif;
  --font-mono: ui-monospace, "Cascadia Code", Consolas, monospace;

  /* kabuk ve ölçüler */
  --header-h: 56px;
  --footer-h: 56px;
  --rail-w: 64px;
  --sidebar-w: 280px;
  --sidebar-w-compact: 300px;
  --content-pad-x: 24px;
  --titlebar-h: 52px;
  --reading-max: 860px;
  --profile-max: 960px;
  --market-max: 1160px;
  --form-max: 760px;
  --landing-max: 1120px;
  --auth-max: 440px;
  --target-min: 44px;

  /* ek süre */
  --dur-slow: 320ms;
}
```

Breakpoint'ler CSS özel değişkeniyle media query'de kullanılamaz; aşağıdaki sabit ölçek kullanılır: **600 / 768 / 1024 / 1280**. JS'teki mobil davranış eşiği (`!App.html` / `isMobile`, 600px) ayrı bir koordineli değişiklik yapılmadıkça korunur. `Layout.css`'teki 900px, `index.go.html`'deki 991px, `Design.css`'teki 700px, `Explore.Deal.css`'teki 640px gibi tek seferlik eşikler kaldırılır.

---

## 6. Kabuk ve yerleşim

### 6.1 Bölgeler

Uygulama kabuğu dört katmanlı sakin bir çerçevedir:

```
[ Header — 56px, zemine oturur ]
[ Rail 64px ][ Sidebar sol 280px ][ İçerik ][ Sidebar sağ 280px ]
[ Footer — 56px, zemine oturur ]
```

- `html, body` taşma gizli kalır; yalnızca `.content` ve sidebar listeleri kendi içinde kaydırılır. Bu davranış mevcut JS ve `100%` yükseklik varsayımlarıyla uyumludur.
- **Header ve footer** zemine oturan opak `var(--surface-1)` çubuklardır; `border` hairline, gölge yok, blur yok. Mevcut "yüzen kart" footer düzeni (`#user-profile-dock` / `#footer-actions` ayrık yuvarlak kartlar, `pointer-events:none` hileleri) kaldırılır. Footer tek parça çubuktur: solda kullanıcı profili, ortada varsa bildirim/duyuru alanı, sağda yardımcı eylemler.
- **Rail** `.groups`: 64px genişlik, `var(--back)` zemin, sağda hairline; ikonlar 44×44, köşe `radius-md`; aktif toplulukta sol kenarda 3px amber çizgi. İkonlar hover'da şekil değiştirmez.
- **Sidebarlar** `.left-menu` / `.right-menu`: `var(--surface-1)`, hairline kenarlık, 280px; kendi iç kaydırmaları vardır; başlıklar sticky. İçerik `var(--back)` üzerindedir; kartlar `var(--surface-1)`.
- **İçerik** `.content`: tek kaydırma kabı; üstte sticky `.title-bar` (52px, surface1/backdrop yok, `border-bottom`). Sayfa düzenleri kendi `max-width` ve boşluklarını belirler.

### 6.2 Ölçüler ve sınıf eşlemesi

| Bölge | Mevcut seçici | Hedef | Not |
|---|---|---|---|
| Header | `body > header` | 56px, `position: fixed`, `top:0`, `left/right:0`, `z-index: var(--z-chrome)` | `padding: 0 12px`, `gap: 8px`, `background: var(--surface-1)`, `border-bottom: 1px solid var(--border)` |
| Footer | `body > footer` | 56px, `position: fixed`, `bottom:0`, `z-index: var(--z-chrome)` | `background: var(--surface-1)`, `border-top: 1px solid var(--border)`; mobile'da `env(safe-area-inset-bottom)` desteği |
| Ana alan | `.main` | `top: var(--header-h)`, `bottom: var(--footer-h)`, `height: auto` | `position: absolute; left:0; right:0;` |
| Rail | `.groups` | `width: 64px` (mobilde drawer) | `padding: 8px 0; gap: 8px; align-items: center; scrollbar gizli` |
| Rail öğesi | `.groups .group` | `44×44`, `border-radius: var(--radius-md)` | `background: var(--surface-2)`, `border: 1px solid var(--border)`; hover'da radius değişmez |
| Sol panel | `.left-menu` | 1280+ açıkken `width: 280px`; içerik itilir | 1024–1279 overlay; ≤1023 drawer |
| Sağ panel | `.right-menu` | 1280+ açıkken `width: 280px`; içerik itilir | İçerikte üye listesi gibi ikincil bağlam |
| İçerik | `.content` | esnek, `min-width: 0` | Sayfa yan boşluğu 24/16/12; kendi başlık çubuğu ve kaydırması |
| Başlık çubuğu | `.title-bar` | 52px, sticky `top:0` | `background: var(--surface-1)`; blur kaldırılır |

**`!Layout.css` hedef ölçü bloğu (özet):**

```css
body > header{
  height: var(--header-h);
  background: var(--surface-1);
  border-bottom: 1px solid var(--border);
  padding: 0 12px;
  gap: 8px;
  z-index: var(--z-chrome);
}
body > footer{
  height: var(--footer-h);
  background: var(--surface-1);
  border-top: 1px solid var(--border);
  padding: 0 12px;
  z-index: var(--z-chrome);
}
.main{
  position: absolute;
  top: var(--header-h);
  bottom: var(--footer-h);
  left: 0;
  right: 0;
  height: auto;
}
.groups{ width: var(--rail-w); }
.left-menu, .right-menu{ width: var(--sidebar-w); }
```

Bu değerler `index.go.html` içindeki inline `@media (min-width: 991px)` bloklarıyla değil, `!\Layout.css` içinde tek yerde tanımlanır. `index.go.html` içindeki eski kabuk/footer/blur/scrollbar kuralları taşındıktan sonra silinir; yalnızca o şablona özgü erişilebilirlik bağlantısı ve gerekli yapı kalır.

### 6.3 Header düzeni

Mevcut DOM ve kimlikler korunur (`#channel-code-input`, `#header-join-button`, `#servers-panel`, `#user-profile` vb.). Görsel düzen:

1. **Sol:** Menü düğmesi `[icon-button]` (44×44, `aria-label="Menü"`) ve marka bloğu: `[favicon]` + `#header.name` (Space Grotesk 600, 16px). Marka bloğu hover'da yalnızca hafif yüzey değişimi alır; pill içine hapsedilmez.
2. **Orta:** İsteğe bağlı topluluk seçici / `#header-join-button` (mevcut davranış) ve kanal kodu girişi. Kanal kodu alanı görünür etiket veya erişilebilir ad taşır (`aria-label="Kanal kodu"`), 120–160px genişlik, 40–44px yükseklik. Placeholder tek başına etiket sayılmaz.
3. **Sağ:** Paylaş, sosyal bağlantılar (ikon-only + `aria-label`), `#notification-info`, pencere sürükleme bölgesi. Düşük öncelikli sosyal linkler 1024px altında overflow menüye veya yalnızca menüye taşınır; hedef dokunma boyutu korunur.
4. Tüm ikon düğmeleri `aria-label` + 44×44 hedef; ikonlar 20px (`em-icon--sm` 16px yalnızca yoğun meta içinde). Header yüksekliği 56px kaldığından 44px hedefler 6px dikey nefes alanıyla sığar.

### 6.4 Footer düzeni

- Sol: `#user-profile-dock` / `#user-profile` — 32px avatar (`25%`), 14px ad, gerekirse durum/çevrimiçi noktası; tıklanınca kullanıcı menüsü açılır (`aria-haspopup="menu"`, `aria-expanded`). Uzun ad `text-overflow: ellipsis` ile kısaltılır, tam ad `title`/erişilebilir metin olarak kalır.
- Orta: `#notification-info` — yalnızca gerçek bildirim/bağlantı durumu olduğunda görünür; dekoratif metin yok; `aria-live="polite"` gerektiren durumlar için uygun rol.
- Sağ: `#footer-actions` — üyeler (yalnızca DM/grup bağlamında anlamlıysa), dil seçici, widget, arama, bildirim ikon düğmeleri. Sıra sabit ve dokunma hedefleri 44px; ikon 20px. Bildirim sayacı `[badge]` yalnızca sayı 1+ ise görünür, ekran okuyucuya "3 okunmamış bildirim" olarak duyurulur.
- Footer içinde `pointer-events:none` / absolute konumlandırma hileleri kalmaz; tüm çubuk normal akıştadır.

### 6.5 Responsive davranış

| Genişlik | Davranış |
|---|---|
| ≥ 1280px | Rail 64 sabit; sol/sağ paneller açıkken `width: 280px` sütun olarak içeriği iter; içerik en az 520px kalır. İçerik `max-width` sayfa türüne göre sınırlanır. |
| 1024–1279px | Rail 64 sabit; paneller açıldığında `300px` overlay olarak rail'in yanından açılır, arka plan `--scrim`; içerik genişliği değişmez. |
| 601–1023px | Rail ve paneller drawer olarak çalışır; `.open-left-menu` / `.open-right-menu` sınıflarıyla yönetilir. Sol drawer rail + panel; sağ drawer `min(320px, 92vw)`. Arka plan karartılır; `ESC` ve arka plan tıklaması kapatır. |
| ≤ 600px | Tek sütun; header 56, footer 56 (safe-area). Drawer'lar mevcut mobil kalıbı korur: rail 64 + panel kalan genişlik. DM'de sohbet listesi ↔ konuşma görünümü arasında geri düğmesiyle geçilir. Yatay kaydırma yok; iç boşluk 12px. |

- `prefers-reduced-motion` açıkken drawer geçişi anlık olur.
- Klavye odağı drawer açıldığında panele, kapandığında tetikleyici düğmeye döner. Drawer açıkken arka plana Tab ile geçiş uygun biçimde sınırlandırılır veya `aria-hidden`/inert mantığıyla desteklenir; en azından odak tuzağı modal için zorunludur.
- 320px genişlikte uzun Türkçe kelimeler ve butonlar taşmaz; `min-width: 0` ve `overflow-wrap: anywhere` kullanılır. 200% zoom'da içerik tek sütuna akar.

### 6.6 Sayfa genişlikleri

| Sayfa türü | Maksimum genişlik | Not |
|---|---:|---|
| Landing | 1120px | Bölümler arası 48px; iç yan boşluk 24px (mobil 16px) |
| Auth kartı | 440px | Ortalanmış kart; form alanları tam genişlik |
| Akış / kanal | 860px | Mesaj satırları; composer aynı genişlikte |
| Profil | 960px | Başlık bandı tam genişlikte içeride; içerik 960 |
| Market | 1160px | Grid `minmax(260px, 1fr)`; eksik kartlarda boşluk korunur |
| Ayarlar / form | 760px | Modal içinde sol sekme + sağ panel; dar ekranda sekme üstte yatay kaydırma |
| DM | Esnek | Sol liste 320px sabit; sohbet kalan alan; ≤600px tek panel |

---

## 7. Bileşen sözleşmeleri

Tüm ortak bileşenler `!\Standart.css` sonundaki **EM DESIGN SYSTEM** bölümünde tanımlanır. Mevcut sayfa içi tanımlar buraya taşınır ve sayfadan silinir. Bileşenler `em-` önekini kullanır; yalnızca düzen yardımcıları (`flex-x`, `flex-y`, `gap`, `space`, `center`, `down`, `over`, `padding`, `single`) mevcut anlamıyla kalabilir. Duygu/renk yine token üzerinden gelir.

### 7.1 Butonlar

| Sınıf | Görünüm | Kullanım |
|---|---|---|
| `.em-btn` | Taban: 44px min yükseklik, `radius-sm`, 14px/700, yatay 20px, ikon+metin 8px boşluk | Tüm butonların temeli |
| `.em-btn--primary` | `--brand` zemin, `--brand-contrast` metin; hover `--brand-deep` | Ekrandaki tek ana eylem |
| `.em-btn--secondary` | `--surface-2` zemin, `--text`, 1px `--border-strong`; hover `--surface-3` | İkincil eylemler (İptal, Geri, Filtre) |
| `.em-btn--ghost` | Şeffaf zemin, `--text`; hover `--hover` | Düşük vurgulu eylem, ikon+metin |
| `.em-btn--danger` | `--danger` zemin, `--on-danger` metin | Yalnızca modal içindeki yıkıcı onay ("Sil", "Çık") |
| `.em-btn--link` | Şeffaf, `--accent-text`, hover'da alt çizgi | Satır içi bağlantı biçimli eylem |
| `.em-btn--sm` | Yükseklik yine 44px; yatay padding 12px, 13px yazı | Kart içi "Aç" gibi kompakt yerleşimler |
| `.em-btn--block` | `width: 100%` | Login sağlayıcıları, form gönderimi |
| `.em-icon-btn` / `[icon-button]` | 44×44 kare/daire, yalnız ikon, `aria-label` zorunlu | Header, footer, araç çubukları |

**Kurallar:**

- `body button` ve `[button]` için genel amber dolgu **kaldırılır**. Geçiş süresince eski `[button]` özniteliği nötr ikincil görünüm alır; yeni/ güncellenen tüm butonlar `em-btn` sınıfını açıkça kullanır. Sayfa güncellemesi biten yerde eski genel seçici kuralı silinir.
- Bir görünümde yalnızca bir `.em-btn--primary` bulunur. Landing hero'da "Ücretsiz Hesap Oluştur" primary, "Toplulukları Keşfet" secondary/ghost olur; her ikisi amber olmaz.
- İkon+metin butonunda ikon `aria-hidden="true"`; ikon tek başına butonda `aria-label` zorunlu, görünür metin yoksa `title` tek başına yetmez.
- Yükleniyor durumu: `aria-busy="true"`, düğme genişliği korunur, ikon yerine küçük spinner veya ilerleme metni; `disabled` ise gerçekten devre dışıdır. Tıklama sırasında ikinci kez istek atmaya izin verilmez (`Button.loader` mevcut davranışıyla uyumlu).
- Basma: `translateY(1px)` ve hafif renk koyulaşması. `scale(.94/.95)` kaldırılır.
- Odak: `outline: 2px solid var(--focus-ring); outline-offset: 2px` her varyantta görünür kalır; `outline: none` yalnızca yerine eşdeğer görünür odak konursa kullanılabilir.
- Dokunma hedefi 44×44; inline linkler metin içinde olduğunda hedef yüksekliği kuralından muaftır ancak satır aralığı yeterli olmalıdır.

### 7.2 Form alanları

Hedef `.em-field` yapısı:

```html
<div class="em-field">
  <label class="em-field__label" for="field-id">Görünen ad</label>
  <input id="field-id" name="name" aria-describedby="field-id-hint field-id-error" />
  <p class="em-field__hint" id="field-id-hint">Kısa yardım metni.</p>
  <p class="em-field__error" id="field-id-error" role="alert">Ne düzeltileceğini söyleyin.</p>
</div>
```

- Etiket **her zaman görünür**; placeholder yardımcı örnektir, etiketin yerini almaz. Eski yüzen etiketli `[input-placeholder]` deseni erişilebilirlik ve okunabilirlik için kaldırılır; varsa mevcut formlar sırayla `.em-field`'e taşınır.
- `input`, `select`, `textarea` yüksekliği min 44px; textarea min 96px; padding 10px 12px; `background: var(--surface-2)`; `border: 1px solid var(--border-input)`; `border-radius: var(--radius-sm)`; `color: var(--text)`.
- Focus: kenarlık `--focus-ring` + `box-shadow: 0 0 0 3px var(--brand-soft)`; açık temada `--focus-ring` koyu amber/brown olduğu için beyaz üzerinde nettir. Placeholder `--text-muted`, opaklık 1; `::placeholder` kontrastı etiketsiz kullanımı telafi etmez.
- Hata: `.em-field--error` + `aria-invalid="true"` + `aria-describedby`; hata metni `--danger-text`; ikon `i-circle-alert`; yalnızca kırmızı kenarlıkla bırakılmaz.
- Zorunlu alan: etiket yanında görünür "zorunlu" işareti veya form açıklamasında "Tüm alanlar zorunludur" bilgisi; `required` niteliği.
- Select/dropdown: 44px yükseklik, aynı tokenlar; açılır liste `--surface-1`, `--border`, `--shadow-md`, seçili öğe `--brand-soft` + `aria-selected`. Okunabilir `option` stili.
- Checkbox/switch: gerçek `input` görünür veya erişilebilir biçimde stilize edilir; etiket tıklanabilir; hedef alanı en az 44×44 olacak şekilde satır padding'i verilir; durum `aria-checked`/`checked` ile doğru yansıtılır.
- Form `topluyo-form` hata/başarı mesajları `role="status"`/`role="alert"` ile canlı bölgeye yazılır; odak ilk hatalı alana taşınır.

### 7.3 Kartlar ve yüzeyler

Ortak taban (tüm kartlar): `background: var(--surface-1)`, `border: 1px solid var(--border)`, `border-radius: var(--radius-md)` (12px), iç boşluk 20–24px, gölge yok, metin `--text`. Tıklanabilir kartlarda hover: `border-color: var(--border-strong)` + `translateY(-1px)` + `--shadow-sm`; `:focus-within` aynı vurguyu gösterir. Tıklanmayan kartta hover efekti yoktur.

| Bileşen | Mevcut dosya/kullanım | Hedef |
|---|---|---|
| `.em-card` | Landing özellik kartları | Başlık `title-lg`, alt başlık `label-md` `--text-muted`, metin `body-md`; büyük dekor ikon yerine 24px ikon + başlık. |
| `.em-panel` | Explore "Keşfet" paneli, oyun kodu kutusu | Bölüm kabı; başlık + alt açıklama + içerik; `[page="explore"] > div` özel kırılgan seçicileri kaldırılır. |
| `.em-app-card` | `Market/Market_Item.html` | 260px min grid; ikon 48px `radius-sm`; isim `title-md`; meta `label-sm` muted; açıklama 2 satır; alt satırda doğrulama etiketi + "Aç" `.em-btn--sm`; tüm kart `<a>` olarak erişilebilir ad taşır; içinde ikinci etkileşimli öğe olmaz (`.em-btn` bir `<span>` görünümüdür). |
| `.em-server-card` | `#explore-home` popüler topluluklar | İkon 48px `25%`; ad + üye/çevrimiçi meta; tüm kart tıklanabilir, iç içe bağlantı yok. |
| `.em-grup-karti` | `Main/Group.Home/Group.Home.html`, `GroupLeftMenu` | Palet gradient yok; `surface-1`, hairline; ikon 64px, ad `headline-md`, ID çipi `label-sm` pill, açıklama `body-md`, eylemler sağ üstte veya alt satırda; metrikler üst hairline ile ayrılır. |
| `.em-sunucu-satiri` | `Main/User.Home/User.Home.html` topluluk listesi | Satır 56px, ikon 40px `25%`, ad `body-md` 600, sağda chevron; hover `--hover`; `radius-sm`; kart değil satır gibi davranır. |
| `[explore-index-group]` | Popüler topluluk satırı/kartı | Mevcut attribute `em-*` sınıfına taşınır veya global kural alır; `is-live` etiketi `--danger` dolgu değil, `--danger-text` + `Canlı` metni; canlı olsa bile sadece renkle öne çıkmaz. |
| `[user-page-header]` | Profil başlığı | Kap olarak `radius-lg`/`radius-md`, taşma gizli; arka plan gerçek banner görseli, yoksa `--surface-2` + ince desen yok. |
| `[app_image_get_palette]` | Grup kartı/başlığı | Palet tabanlı gradient kaldırılır; düz `--surface-1` + border; görsel varsa ayrı banner/ikon. |

`Main/Design/Design.css` içindeki "tüm kartlara 16px radius ve hover" kuralı bu tabloya göre dağıtılır; dosya boşaltılıp kaldırılır. Kart başlıkları `h2/h3` düzeyinde anlamlı olmalıdır; kartın tamamı bağlantıysa başlık içindeki bağlantı tek erişilebilir ad sağlar, ikinci bağlantı eklenmez.

### 7.4 Avatar, topluluk ikonu ve görseller

- Yeni hedef sınıf `.em-avatar` (mevcut `img[icon]`, `[favicon]`, kart ikon kaplarıyla birlikte kullanılır): boyutlar `--avatar-sm: 24px`, `--avatar-md: 32px`, `--avatar-lg: 40px`, `--avatar-xl: 48px`, `--avatar-2xl: 64px`, `--avatar-3xl: 96px` (token olarak eklenir); `border-radius: 25%`; `object-fit: cover`; `flex: none`.
- Profil sayfası büyük avatar 96px; kullanıcı menüsü 40–48px; akış satırı 36–40px; DM listesi 40px; header/footer 32px.
- `img` için `alt=""` dekoratif (yanında ad varsa çift okuma olmasın), tek başına anlam taşıyan avatar/logo ise `alt` olarak adı verilir. `src=""` olan görseller `visibility: hidden` ile gizlenir; `onerror` ile `/_logo.svg` veya uygulama ikonu fallback'i korunur.
- Dekoratif kapak/banner üzerine gradient overlay eklenmez; metin okunurluğu için gerekirse alt kısımda `color-mix(in srgb, var(--bg) 70%, transparent)` tek yönlü, sakin bir katman kullanılabilir; metin yine kontrast testinden geçer.
- Durum noktası 10–12px, `box-shadow: 0 0 0 2px var(--surface-1)`; yalnızca nokta ile anlam verilmez, listede ekran okuyucuya durum metni sağlanır.
- Uygulama/oyun ikonları `border-radius: var(--radius-sm)`; topluluk/avatar `25%`.

### 7.5 Rozetler, etiketler ve durum göstergeleri

- `[badge]`, `[widget-badge]` ve `em-badge` ortak görünüm: `--brand` dolgu + `--brand-contrast`, 12px/800, pill veya `radius-xs`? Sayaçlar için `--radius-pill`, min 20px; yalnızca sayı/ikon taşır, çok uzun metin taşımaz. 0 ise gizlenir.
- Canlı yayın: `--danger` dolgu + `--on-danger` metin/ikon, `Canlı` yazısı; sadece kırmızı nokta kullanılmaz.
- Doğrulanmış yayıncı/uygulama: `i-badge-check` + `Doğrulanmış`, `--accent-text` (amber metin değil, `--accent-text`).
- Durum rozetleri (başarı/uyarı/hata): yumuşak zemin `color-mix(in srgb, var(--success) 14%, transparent)` + `--success-text`; aynı şekilde `--warning-text`, `--danger-text`. Solid kırmızı arka planlı etiketler yalnızca gerçek kritik durumda ve `--on-danger` ile kullanılır.
- Rol/etiket çipleri: `--surface-2` + `--border`, metin `--text`; rol rengi kullanıcı tarafından seçilebiliyorsa metin kontrastı otomatik hesaplanmış olmalıdır (açık zemin üzerine açık metin yasak). En güvenli varsayılan nötr çiptir.

### 7.6 Navigasyon, kenar menüleri ve satırlar

- `[menu-title]`: Space Grotesk 12px/800, `--text-muted`, cümle düzeni (uppercase yok), üstte 16px boşluk; sağda `+` ve aç/kapa düğmeleri 44×44 hedef (görsel 24px ikon). `+` için `aria-label="Yeni kanal"` vb. zorunlu.
- `[menu-item]`, `[menu-channel]`, `[menu-link]`, `.context-menu-item`: satır min yükseklik 40–44px, `radius-sm`, padding 0 12px, `gap: 8px`, ikon 20px. Hover `--hover`; aktif/konumlanılan satır `--surface-3` + sol 3px amber çizgi + 600 ağırlık (yalnız renk değil). Odakta focus ring görünür.
- `[menu-channel]`: düzenli satır; kanal türü ikonu 16–20px (`i-hash`, `i-volume-2`, `i-video` vb. sprite adı doğrulanır); sesli kanalda kullanıcı avatarları 24px, 2–3 adet + taşan sayısı; katılımcı listesi klavye ile erişilebilir olmalı, görsel yığın ekran okuyucuya "3 kişi" olarak özetlenir.
- `[menu-settings]`: satır hover/focus görünürlüğünde ortaya çıkar; yalnızca fareye bağlı gizleme erişilebilirlik ihlalidir. Klavye odağı (`:focus-within`) ve dokunmatikte her zaman görünür kalmalı; hedef 44px.
- `[toggle-next-button]`, `[new-channel-button]`: gerçek `<button type="button">` veya `role="button"` + `tabindex="0"` + Enter/Space desteği; `aria-expanded` ve `aria-controls` ile aç/kapa durumunu bildirir; chevron 180° döner, hareket azaltmada ani değişir.
- Sol menü topluluk başlığı: 48–64px ikon, ad `title-lg` Space Grotesk, ayarlar ikon düğmesi 44px; `GroupLeftMenu_Content` içindeki inline `<style>` görsel stiller global `.em-grup-*` kurallarına taşınır.
- Sağ menü bölümleri (Kurucu, Çevrimiçi, Roller, Ekipler, Katılım listesi, Çevrimdışı): `menu-title` başlıkları, `loading-box` iskeletleri, üye satırları `Member.Item`; satır min 48px, avatar 32px, ad + rol çipleri; çevrimdışı satırlar `--text-muted`, yine okunur. Boş bölümler başlıkla birlikte gizlenir veya "Kimse yok" kısa durumu gösterir.
- `LeftRightMenu/Home/LeftMenu/Favorites_Content.html` ve `UserRightMenu.html` aynı satır/başlık sözleşmesini kullanır; ayrı görsel dil yoktur.
- **Eski `Channel.Item.html`:** `[menu menu-channel]` yapısı korunur; içindeki `[menu-users]` avatarları `aria-hidden="true"` + erişilebilir özet; bağlantı `a[menu-link]` gerçek bağlantı olarak kalır, tıklama alanı tüm satırı kaplayacak şekilde CSS ile genişletilir; iç içe etkileşimli öğe kullanılmaz.

### 7.7 Context menu, kullanıcı menüsü ve `[book]`

- `.context-menu` ve `[book]` yüzeyi: opak `var(--surface-1)`, 1px `--border`, `radius-md`, `--shadow-lg`; blur yok. Genişlik 280–320px, `max-height: min(70vh, 520px)`, içeride kaydırma; ekran kenarına 8px mesafe bırakacak şekilde konumlanır (mevcut JS konumlandırması korunur, taşma düzeltilir).
- `.context-menu-item` yapısı: ikon/avatar (20–24px) + etiket + sağda kısayol/ok; 44px hedef; hover `--hover`; odak görünür; `role="menuitem"` (veya doğal `<button>`). Yıkıcı işlem (sil/engelle/çıkış) `--danger-text` ikon+metin, hover'da hafif `--danger` tonlu zemin; `--on-danger` metin yalnızca solid butonda.
- `.context-menu-separator`: 1px `--border`, dikey margin 4px 8px.
- Alt menü (tema seçimi gibi): `context-menu-submenu` klavye ile açılır/kapanır; `aria-haspopup="menu"`, `aria-expanded`; iç öğeler radyo/`menuitemradio` rolüyle seçili durumu `aria-checked` ile bildirir. Fareyle üzerine gelmenin yanında klavye girişi (Enter/Space/Sağ ok) desteklenir.
- `Header/ContextMenuUserProfile/ContextMenuUserProfile.html` ve `Main/User.Menu/User.Menu.html` iki ayrı kullanıcı menüsü sunumu içerir. Önce hangisinin aktif çağrıda kullanıldığı `Components.Book.show` / `App.Menu.ShowOwnProfile` çağrıları üzerinden doğrulanır; kullanıcıya aynı menünün iki farklı stil kopyası gösterilmez. Ortak içerik/parçalar tek stil sözleşmesini kullanır.
- `User.Menu.html` içindeki `.em-popup-kapat` 44px, `aria-label="Kapat"`; profil kartı 48px avatar + ad + kullanıcı ID kopyalama düğmesi (kopyalama sonrası `aria-live` geri bildirim); `.context-menu-item` satırları 12 aşırı yüksek satır yerine mantıksal gruplara ayrılır (Profil, Ayarlar, Cihaz bağla, Tema, Çıkış). QR/cihaz bağlama satırındaki "Cihaz Bağla" metni `--text` (kontrast hatası düzeltmesi).
- Kullanıcı menüsü açıldığında `aria-expanded` güncellenir, odak ilk öğeye gider, `ESC` kapatır ve odağı `#user-profile` düğmesine geri verir; dışarı tıklama kapatır. Aynı anda yalnızca bir menü açık kalır.

### 7.8 Sekmeler ve ayarlar modalı

- `[tab-panel]` / `.topluyo-modal` içindeki ayar ekranı (özellikle `Header/ContextMenuUserProfile/Form.Profile.html`): masaüstünde iki sütun — solda 240px dikey sekme listesi, sağda esnek içerik paneli. Modal genişliği `min(920px, calc(100vw - 32px))`, yükseklik `min(80vh, 760px)`; başlık ve footer sabit, içerik kaydırılır.
- `[tab-menu]`: 44px satır, 20px ikon, başlık + `--text-muted` açıklama; aktif sekmede `surface-3` zemin, sol 3px `--brand` çizgi, metin 700; tamamen amber doldurma yok. Klavye: `role="tablist"` / `role="tab"` veya gerçek düğmelerle mantıklı sıra; `aria-selected`, `aria-controls`; sol/sağ ok tuşları sekmeler arasında gezinebilir (veya basit düğme grubu ise tab rolu kullanılmaz; tutarlılık şart).
- Mobil ≤768px: sekme listesi yatay kaydırılabilir çip/başlık şeridine dönüşür; panel altına gelir. 10 sekme dikey listesi tüm ekranı kaplamaz.
- Form alanları 7.2 sözleşmesine uyar; 22+ etiketsiz input sorunu kapatılır. Bölüm başlıkları `h3`, açıklamalar `body-md --text-muted`; tehlikeli işlemler (hesap silme, engellenenler, cihaz çıkışı) ayrı ve net uyarıyla `--danger-text`/`.em-btn--danger` kullanır.
- Cihazlar (`Form.ProfileDevices.html`), 2FA (`2FAInstall.html`), engellenen kullanıcılar (`Form.Profile_BlockedUsers.html`) aynı modal/field/button dilini kullanır; `.em-sr` sayfa içi tanımından global `.em-sr-only` sınıfına taşınır.
- `Form.Profile.html` içindeki 10 `[tab-menu]` ikonu `em-icon` sprite adlarıyla doğrulanır; `documenter-icon` kalmaz.

### 7.9 Modal, soru ve bildirim diyalogları

- `Forms/Modal.html`, `Forms/Question.html`, `Forms/Modal.css` ve `Components.Modal` / `Components.Question` görünümü `em-*` sözleşmesine taşınır:
  - `.topluyo-modal`: sabit kaplama, `background: var(--scrim)`, `z-index: var(--z-modal)`; içerik `backdrop-filter` yalnızca burada ve blur(4px) ile sınırlı.
  - `.topluyo-modal-container`: `--surface-1`, 1px `--border`, `radius-lg`, `--shadow-lg`, genişlik varyantları `sm: 400px`, `md: 560px`, `lg: 760px`, `max-width: calc(100vw - 24px)`.
  - Başlık: Space Grotesk, `title-lg`/`headline-md`; kapatma düğmesi 44×44, `aria-label="Kapat"`, `em-icon i-x` (eski `documenter-icon="close"` değil).
  - İçerik: `padding: 20px 24px`, taşarsa dikey kaydırma; footer: sağa hizalı ikincil + birincil eylem, `gap: 8px`.
  - `role="dialog" aria-modal="true" aria-labelledby="..."`; açıldığında odak başlığa veya ilk kontrole gider, Tab döngüsü modal içinde kalır, `ESC` kapatır, kapanınca odak tetikleyiciye döner. Mevcut modal JS'i ile bu davranış doğrulanır; eksikse modal bileşeninde tamamlanır.
  - `Question` içinde `back`/`front` gibi inline renk parametreleri kaldırılır; onay için `tone: 'danger'`/sınıf yaklaşımı kullanılır. Tüm `.topluyo-modal-confirm-button` / close düğmeleri gerçek `<button>` veya klavye erişilebilir kontrol olur.
  - `Login.html` ve `Login_WithQR.html` içindeki `.topluyo-modal-*` inline stil kopyaları global kurallara taşınır; modal footer gizleme yalnızca bu görünümlerde gerekliyse sınıfla yapılır (`style` ile değil).
- `[documenter-alert]` / `documenter.alert` mevcut bildirim mekanizması global toast görünümüne bağlanır: `--surface-1`, kenarlık, `radius-md`, `--shadow-md`, `z-index: var(--z-toast)`, en fazla 360px; `role="status"` (hata ise `alert`). Toast'a yalnızca renkle değil ikon + metinle anlam verilir; otomatik kapanma süresi erişilebilir olmalı, hata mesajları kalıcı veya yeterince uzun süreli olmalı.

### 7.10 Post akışı ve gönderi oluşturucu

- `Main/Channel.Home/Posts.html` sayfa kökü `[page="posts"]`: flex dikey, `height: 100%`; `.title-bar` 52px sticky ve `background: var(--surface-1)`; `.posts` tek kaydırma kabı, `padding: 16px 24px 24px`, içerik maksimum `--reading-max` (860px) ortalanır. `padding` özniteliğiyle gelen dış boşluklar inline stil yerine sayfa CSS'inde yönetilir.
- `.post`: ayrı bir "balon kart" değil, akış satırıdır; alt hairline `--border` (son öğede yok), `padding: 12px 8px`, `border-radius: var(--radius-sm)`, hover `--hover` yumuşak. Yazı `[post-text]` 16px/1.6 (mobilde 15px), `overflow-wrap: anywhere`; linkler `--accent-text`, kod blokları `--surface-2` + `--border` + `radius-xs`.
- `[posts-user-view]`: avatar 36px, ad 14px/700, zaman `label-sm --text-muted` (`<time datetime>` kullanılabilir), rozetler 16px, sağda üç nokta menü düğmesi 44px fakat görsel ikon 20px; düğme hover'da görünür, klavye odağında (`:focus-within`) ve dokunmatikte her zaman görünür. `same-user` ardışık gönderilerde başlık satırı gizlenir; buna rağmen `aria-label` gönderi sahibini korur.
- Yanıt satırı `[post-reply-line]`: 2px dikey amber çizgi, 12px girinti, 13px metin; tıklanabilir alan 44px yüksekliğe yakın; `aria-label` "Yanıtlanan gönderiye git" gibi açıklayıcı.
- Tepkiler: pill 32–36px yüksekliğinde, `surface-2`, `border`, seçili tepki `brand-soft` + `--accent-text`; `aria-pressed` ve "3 kişi beğendi" erişilebilir adı. Tepki ekleme düğmesi 44px hedefli.
- Düzenleme/silme/bağlam menüsü (`Posts.html` içindeki `context-menu` bloğu): 7.7 kuralları; `documenter-icon` yok, `em-icon`; "Sil" ve "Şikayet et" `--danger-text`. Menü tetikleyicisi `aria-haspopup="menu" aria-expanded`.
- **Composer:** sayfanın altında zemine oturan `--surface-1` bölüm, üstte hairline, içerik max 860px ortalanmış; textarea `#post-send-text-area` auto-grow (mevcut `--height` mantığı korunur), `min-height: 48px; max-height: 168px`, `--surface-2`, `border: 1px solid var(--border-input)`, `radius-md`, placeholder `--text-muted`; görsel ekleme düğmesi 44px; gönder düğmesi `#post-send-button` 44×44, `--brand` zemin / `--brand-contrast` ikon; pasif/yükleniyor durumunda opaklık değil `disabled` + `aria-disabled`. Yanıt önizlemesi `[post-reply-preview]` üstte ayrı satır, kapatma düğmesi 44px.
- `MentionHelper.html` / `[post-mention-helper]`: `--surface-1`, 1px `--border`, `radius-md`, `--shadow-md`, öğe 44px, seçili öğe `--brand-soft` + `--accent-text` (sadece renk değil, `aria-selected`); klavye yukarı/aşağı/Enter mevcut davranışı korunur; ekran okuyucu için `role="listbox"` ve seçenek rolleri.
- Boş kanal durumu: `.em-empty` (yeni global sınıf) ortalanmış ikon 32px `--text-muted` + başlık + kısa açıklama + varsa eylem; "Henüz gönderi yok. İlk paylaşımı sen yap." gibi doğal Türkçe, sahte balon yok.
- Yazma izni olmayan kullanıcı için kilit satırı: `--surface-2`, `--border-top`, kısa açıklama + neden erişim olmadığı; kırmızı hata değil sakin bilgi.

### 7.11 Mesajlar (DM)

- `Main/Message.Home/Message.Home.html`: `[message-home]` yerleşimi 6.6'daki DM düzenine göre:
  - Sol liste 320px, `--surface-1`, sağ hairline; başlık 52px sticky: "Mesajlar" `title-md` + arama alanı 44px, aranabilir input; arama ikonu 16px absolute, input `padding-left: 36px`, `background: var(--surface-2)`, `border-input`. Liste satırları `Footer.Message.Panel.Preview` üzerinden: 64px min yükseklik, 40px avatar, ad 14px/700, önizleme 13px `--text-muted` tek satır, zaman `label-sm`, okunmamış için nokta + kalın ad (yalnız renk değil). Seçili satır `--surface-3` + sol 3px amber çizgi.
  - Sağ sohbet alanı `--back`; başlık `--surface-1` + hairline, 52px; kullanıcı avatarı 32px, ad + durum; geri düğmesi yalnızca ≤600px görünür, 44px.
  - Konuşma alanı: mesaj satırları maksimum 75% genişlik; kendi mesajı `--brand-soft` + `--text`, karşı taraf `--surface-2` + hairline; `radius-md`, `padding: 8px 12px`, 15px/1.5; zaman `label-sm --text-muted`; gruplama ve gün ayraçları sade hairline/metin. Renkli "balon" bombardımanı yok.
  - Boş durum `[message-home-empty]`: 32px ikon + "Bir sohbet seç" + kısa açıklama; `aria-live` yok (statik).
  - Composer mevcut Footer.Message.Panel yapısını kullanır; aynı composer tokenları (7.10), 44px ekleme/gönder; mobilde composer alt güvenli alanına uyar.
  - `App.Message.Show` ve `[chat-open]` sınıf mantığı korunur; mobil panel geçişi `aria-hidden`/odak yönetimiyle desteklenir. Kanal akışı ve DM composer'ı ayrı görünüm kopyası üretmez, ortak `.em-composer` / `.em-btn` sınıflarını kullanır.
- `Footer/Messages/Footer.Message.Panel.html` ve `Footer/Notification/Footer.Notification.Panel.html` listeleri 7.6 satır sözleşmesini kullanır; panel `[book]` yüzeyi `--surface-1`, `radius-md`; kapatma 44px; panel başlığında sayaç varsa `aria-label` ile okunur.

### 7.12 Market kartları ve uygulama detayı

- `Market/Market.html`: `.em-tabs` bir sayfa gezinme çubuğudur; `role="tablist"` yerine `<nav aria-label="Uygulama türleri">` ve gerçek bağlantılar kullanılır. `.em-tab` 44px yükseklik, pill `radius-pill`, `surface-2` + hairline, aktif kategoride `aria-current="page"` + `brand-soft` + `--accent-text` + 700 (tam amber dolgu değil). Kategori adları çok uzunsa yatay kaydırma, görünür kaydırma ipucu ve klavye erişimi; `overflow-x: auto` + `scrollbar-width: thin`.
- `.em-app-grid`: `grid-template-columns: repeat(auto-fill, minmax(min(260px, 100%), 1fr)); gap: 16px`. Kartlar eşit yükseklikte; açıklama 2 satır clamp; başlık taşarsa tek satır ellipsis; tüm kart `<a>` olarak `:focus-visible` net halka.
- `Market/Market_Item.html`: inline `<css>` bloğu global `.em-tabs`, `.em-app-card`, `.em-tab`, `.em-uygulama-*` tanımlarına taşınır. `style="order:var(--order)"` sıralaması kalabilir (fonksiyonel inline değişken); hardcoded renkler kaldırılır. Uygulama ikonu fallback `/icons/app/market.svg` korunur; `alt` uygulama adıdır veya dekoratifse boş bırakılır (başlık yanında).
- `Market/Market_App.html`: başlık düzeni — 96px uygulama ikonu, `h1` uygulama adı, doğrulanmış yayıncı işareti + yayıncı bağlantısı, puanlama `tabular-nums`, birincil "Kur" eylemi ve ikincil "Kütüphaneme ekle"/paylaş; meta bilgiler `body-md --text-muted`; açıklama `[markdown]` sözleşmesi; yorumlar 7.6 satırları ve 7.2 form alanları. Kurulum hedefi `select` alanı görünür etiketli, 44px, `id`/`for` doğru; aynı id'nin iki kez basılmaması sağlanır. Yorum formu etiketli; puan yıldızları gerçek radyo grubu veya `role="radiogroup"` + klavye desteğiyle erişilebilir olur. `style="background: var(--back)"` gibi inline görsel stiller kaldırılır.
- `Market/LeftMenu_Market.html` sol menüde kategori/uygulama gezinmesi; 7.6 satır sözleşmesi; aktif kategori vurgusu. `Form.Publish.html` / `Form.PublishEdit.html` 7.2 alan sözleşmesine taşınır; "Uygulama türü" görünür etiketli `select`, açıklama textarea'sı, yükleme/hata durumları; `style="display:none"` yerine `hidden`/`type="hidden"` uygun biçimde. Publisher sayfası başlık + kart grid düzeni; boş durumda `.em-empty`.
- **Bağımlılık:** `/-tr/~market/` rotası backend'de 404 döndürmeye devam ederse bu sayfaların hiçbiri kullanıcı tarafından görülemez. Tasarım kabulünden önce rota/API erişimi düzeltilmiş olmalıdır; bu belge yalnızca görünüm sözleşmesini tanımlar.

### 7.13 Yükleyiciler, boş durumlar ve geri bildirim

- Mevcut `.loading-box` / `.loading` sınıfları korunur; skeleton yüzeyi `var(--light)` ile `color-mix` arasında yumuşak geçiş, `radius-sm`, gerçek içerik ölçülerine yakın yükseklik. Skeleton içinde anlamsız "Test"/"User" metni yerine boş/`aria-hidden` bloklar; ekran okuyucuya `aria-busy="true"` + `role="status"` metni ("Yükleniyor…").
- Yükleme bittiğinde `aria-busy` kaldırılır, iskelet gerçek içeriğe dönüşür; ani zıplamayı azaltmak için sabit min yükseklik kullanılır.
- **Yeni `.em-empty`:** Başlık (16–20px), kısa açıklama, isteğe bağlı birincil/ikincil eylem; ortalanmış, maksimum 420px metin; dekoratif büyük illüstrasyon yok.
- Hata mesajları görünür ve erişilebilir; `documenter.alert` toast'ları 7.9'a uyar. Form doğrulama hataları alan altında gösterilir (7.2). Ağ hatası için "Bağlantı kurulamadı. İnternet bağlantını kontrol edip yeniden dene." gibi çözüm odaklı metin.
- Boş listelerde sahte içerik veya "yakında" vaadi olmadan gerçek durum anlatılır; eylem varsa düğme olur.

### 7.14 Markdown, tablolar ve uzun içerik

- `[markdown]` gövde 15–16px/1.6; `strong` **`var(--text)`** (amber değil); bağlantılar `var(--accent-text)` + alt çizgi hover; başlıklar Space Grotesk, 1.05–1.35 kat; kod `--surface-2` + `--border` + `radius-xs` + monospace; `pre` yatay kaydırma + `radius-sm`; `blockquote` sol 3px `--brand` kenarlık + `--text-muted`; tablolar `width:100%`, `border-collapse`, hücre padding 8px 12px, başlık `--surface-2`, küçük ekranda yatay kaydırma kabı. `markdown.css` eski `[markdown] strong { color: var(--primary) }` ve `--primary` kullanımları `--accent-text`/`--text` ile güncellenir.
- `[markdown]` gömülü medya iframe'leri (`youtube-iframe`, `kick-iframe`, `video-iframe`) `aspect-ratio` ile duyarlı, `radius-sm`, `max-width: 100%`; `float` tabanlı eski düzen kaldırılır; içerik metni etrafına sıkışmaz.
- Uzun kullanıcı içeriği `overflow-wrap: anywhere`; bağlantılar güvenli `noopener noreferrer` ile açılır.

### 7.15 Footer panelleri, arama, widget ve diğer ortak parçalar

- `Footer/Widget/Widget.html`, `Footer/Search/Footer.Search.Panel.html`, `Footer/Search/Footer.Search.Users.html`: `[book]` popup yüzeyi; arama input'u 7.2, sonuç satırları 7.6 (44–48px, avatar 32px, ad + ikincil meta, klavye ile seçim, `aria-live` sonuç sayısı). Boş sonuçta `.em-empty` kısa metni. Panel kapatma ve ESC davranışı kullanıcı menüsüyle aynı.
- `Footer/Main.Footer.html` (`[startup-footer]`): inline `<style>` bloğu kaldırılır; başlıklar `label-md --text-muted` (uppercase yok), bağlantılar `body-md`, alt çizgi hover; dış bağlantılar `target="_blank" rel="noopener noreferrer"`; "3. Taraf Lisanslar" gibi JS çağıran bağlantılar `href="#"` yerine gerçek `<button type="button">` (link görünümü `.em-btn--link`). `--light` kenarlık `--border` olur. Landing içinde kullanılan `.em-footer` ile görsel dil birleştirilir; iki farklı footer stili kalmaz.
- `Basic/ImageUserText.html`, `Groups/MyGroupsList.html`, `Footer/Badge.html`, `Main/GlobalBadge.html` gibi ortak parçalar yeni satır/badge/avatar tokenlarına uyar; hardcoded inline stil temizlenir.

---

## 8. Erişilebilirlik standardı

Hedef: **WCAG 2.2 AA**. Bu bölüm kabul kriterleridir; "iyi niyet" değil.

### 8.1 Kontrast ve görsel erişilebilirlik

- Normal metin en az 4.5:1; büyük metin (≥24px veya ≥18.66px bold) en az 3:1. Bileşen sınırları, form kenarlıkları, ikonlar ve odak göstergeleri en az 3:1.
- 3.3'teki token tablosu tek başına yeterli değildir: saydam yüzey (`--back-opacity`, `color-mix`, `--brand-soft`) üzerinde metin varsa birleşik renk üzerinden yeniden hesaplanır.
- Bilgi yalnızca renkle aktarılmaz: hata ikonu + metin, aktif nav çizgi + kalınlık, canlı yayın etiketi metinli, doğrulama ikon + metin, seçili öğe arka plan + işaret.
- Açık temada `--brand` / `#F3B335` asla metin veya anlamlı ikon rengi olmaz; `--accent-text` kullanılır. Koyu temada `--danger` metin olarak kullanılmaz; `--danger-text`.
- `prefers-contrast: more` veya yüksek kontrast teması seçildiğinde odak halkası 2px → 3px kalınlığa çıkarılabilir; kenarlıklar daha belirgin olur. `forced-colors: active` altında `ButtonText`, `Canvas`, `CanvasText`, `Highlight` gibi sistem renkleriyle çalışır; `background-image` ile çizilen ikon/odak anlamı kaybolmamalıdır.

### 8.2 Klavye ve odak

- Tüm etkileşimler klavyeyle yapılabilir: link, buton, form, sekmeler, menüler, modal, drawer, medya seçicileri. `div`/`span` üzerine `onclick` yazan her yer ya gerçek `<button>`/`<a>` olur ya da `role`, `tabindex="0"` ve Enter/Space tuş işleyicileri alır.
- Odak görünürlüğü: `:focus-visible` için `2px solid var(--focus-ring)` + `outline-offset: 2px`. `outline: none` tek başına kullanılmaz. Fare tıklamasında kalın odak görünmemeli; klavyede mutlaka görünmeli.
- Skip-link (`.skip-link`) `#main`'e gider; hedef `tabindex="-1"` ile programatik odaklanabilir. Skip-link görünür olduğunda `--focus-ring` ve yeterli kontrast kullanır; `href="#main"` hedefi doğru sayfada bulunur.
- Mantıksal DOM sırası görsel sırayla aynıdır. Header → rail → yan menü → içerik → sağ menü → footer sırası anlamlıdır; CSS `order` ile odak sırası bozulmaz (post sıralaması gibi gerçek veri sıralaması hariç).
- Modal: açılışta odak içe girer, Tab döngüsü modal içinde kalır, ESC kapatır, odak tetikleyiciye döner. Context menu aynı şekilde: ok tuşlarıyla gezinme (veya Tab), ESC kapatma, dış tıklama kapatma, tetikleyiciye odak iadesi. Aynı anda yalnızca bir katman açıktır.
- Drawer/overlay açıkken arka plan etkileşimi engellenir; `aria-hidden` veya `inert` kullanılabilir. En azından odak mantıksal olarak panelde tutulur ve ESC kapatır.

### 8.3 Formlar

- Her `input`, `select`, `textarea` için programatik etiket vardır: `<label for="id">` tercih edilir; görsel etiket gizliyse `.em-sr-only` ile ekran okuyucuya açık kalır. Placeholder etiket yerine geçmez.
- Hatalar: `aria-invalid="true"`, `aria-describedby` ile hata metni, hata metninde ne yapılacağı yazılı; form gönderiminde odak ilk hatalı alana taşınır; hata özeti varsa `role="alert"`.
- Zorunlu alanlar `required` + görsel işaret; isteğe bağlı alanlar açıkça "(isteğe bağlı)" etiketli. Otomatik tamamlama `autocomplete` uygun değerlerle kullanılır (`email`, `current-password`, `new-password`, `name`).
- Gizli görsel `input`'lar (`type="hidden"` veya `display:none`) erişilebilirlik ağacından çıkar; kullanıcıya görünen dosya seçici/buton erişilebilir ad taşır. `aria-hidden="true"` olan input'a `aria-label` vermek yeterli değildir; gerçek kontrolü görünür ve etiketli hale getirin.
- Hata önleme: hesap silme, yayınlama, engelleme gibi geri alınamaz işlemlerde onay diyaloğu ve eylemin adını taşıyan düğme ("Topluluğu sil", "Engeli kaldır").

### 8.4 Yapı, başlıklar, landmark'lar ve ekran okuyucu

- Sayfada tek `h1`; başlık seviyeleri atlanmaz. Header `<header role="banner">`, ana içerik `<main id="main" role="main">`, footer `<footer role="contentinfo">`; kenar menüler `<nav aria-label="...">` veya anlamlı bölüm başlığıyla `<aside>`.
- `html lang` doğru Türkçe (`tr`) olmalı; İngilizce teknik iframe/varlıklar gerekirse `lang="en"`. `title` her sayfada anlamlı ve tekil.
- İkon-only düğmeler `aria-label`; dekoratif ikonlar `aria-hidden="true"`; `svg/use` doğru sprite yolu. Görsel `alt`: dekoratif `alt=""`, bilgi taşıyan açıklayıcı kısa Türkçe.
- Dinamik içerik: akış `role="log" aria-live="polite"`; toast `role="status"`/`alert`; yüklenme durumu `aria-busy`; arama sonuç sayısı `aria-live="polite"`; hata alert. Aynı anda çok sayıda canlı bölge spam üretmez.
- `id` tekildir. `docs/ui-scan-report.md`'de görülen `context-menu-member` üçlü çoğaltımı gibi durumlar hem DOM üretiminde hem şablonda tekleştirilir; `aria-controls`/`aria-describedby` hedefleri gerçekten var ve tekil olmalıdır.
- "Cihaz Bağla" ve "Ana Sayfayı Düzenle" gibi düşük kontrastlı metinler 3.x bölümündeki tokenlarla okunur hale getirilir; bunlar için opacity hilesiyle soluklaştırma kullanılmaz.

### 8.5 Dokunma, hareket ve medya

- Dokunma hedefi en az 44×44 CSS px; birbirine yakın ikon düğmeleri arasında en az 8px boşluk. Görsel ikon 20–24px olabilir, tıklama alanı geniş kalır.
- `prefers-reduced-motion: reduce`: animasyonlar, hero kelime dönüşü, drawer geçişi, skeleton shimmer durur/azalır; işlevsellik kaybolmaz.
- Otomatik oynayan video/ses yoktur; varsa kullanıcı başlatır. Yanıp sönen içerik yoktur (fotosensitivite).
- Metin 200% büyütüldüğünde ve sayfa 320px genişlikte kullanılabilir; yatay kaydırma oluşmaz; sabit yükseklikli metin kapları içerik kesmez (`line-clamp` yalnızca önizleme amaçlı, tam içerik erişilebilir başka yerde).

### 8.6 Test protokolü

Her sayfa güncellemesinden sonra:

1. **Temalar:** koyu / açık / yüksek kontrast; tüm metinler ve sınırlar 3.3 tablosuna uygun.
2. **Klavye:** Sayfayı yalnızca Tab/Shift+Tab/Enter/Space/ESC/ok tuşlarıyla baştan sona kullan; odak görünürlüğü kaybolmasın, sıkışma olmasın.
3. **Ekran okuyucu:** Başlıklar, landmark'lar, form etiketleri, düğme adları, canlı bölgeler, menü/modal rolleri ve `aria-expanded` durumları doğru okunuyor.
4. **Responsive:** 320 / 360 / 600 / 768 / 1024 / 1280 / 1440 px; taşma yok; drawer'lar, grid'ler ve composer kullanılabilir.
5. **Zoom/metin:** Tarayıcı %200 zoom; yalnızca metin büyütme; sabit yükseklik kırılması yok.
6. **Kontrast:** Yeni/değişen renk çiftleri için oran hesaplanır; `--brand` metin olarak kullanılmamıştır.
7. **Form:** Etiketsiz alan, eksik hata mesajı, klavye sırası bozukluğu yok.
8. **İçerik:** Sahte mockup, `Test`/lorem, yarım çeviri, `$src` gibi işlenmemiş bağlama, kırık görsel, boş `src` yok.

---

## 9. İçerik, ses ve terminoloji

### 9.1 Ses tonu

- **Kısa, sakin, doğrudan.** Kullanıcıya "sen" diye hitap eden buyurgan oyunlaştırma yerine nötr emir kipi: "Gönder", "Kaydet", "Topluluk oluştur". Gerekli yerde "senin" samimiyeti korunabilir; tüm ekranlarda aynı ton.
- **Kapsayıcı ve saygılı.** Önce kişi, sonra gerekiyorsa durum; "engelli kullanıcı" gibi etiketlerle insanları tanımlamayız. "Engelsiz erişim", "herkes için erişilebilir" gibi ifadeler kullanılır. Tıbbi/yardımseverlik tonu yok. Yetersizlik veya acıma anlatısı yok.
- **Dürüst.** "Son 2 dakika!", "Binlerce kişiyle tanış!" gibi yapay aciliyet ve kanıtsız iddia yok. Topluluk sayıları gerçek veriden gelir; yoksa gösterilmez.
- **Suçlamayan hata dili.** "Hatalı giriş!" yerine "Bu alan gerekli" veya "Şifre en az 8 karakter olmalı." Ne olduğu + ne yapılacağı.
- **Türkçe karakter ve noktalama.** Üç nokta `…`, kesme işareti konuşma dilinde doğru, özel ad ekleri kesmeyle: "Engelsiz Meydan'a". Ekran metinlerinde ünlem birikmez; bir mesajda en fazla bir ünlem, gerekirse.

### 9.2 Terim sözlüğü

Kod, API, rota ve veri modelindeki `group`, `channel`, `post`, `messages` adları değişmez. Kullanıcıya görünen dilde tek terim kullanılır:

| Kavram | Kullanıcıya görünen terim | Kullanılmayan |
|---|---|---|
| Grup / Discord "server" | **Topluluk** | Sunucu, grup (karışık kullanım), server |
| Topluluk içindeki kanal | **Kanal** (metin/sesli kanal) | Oda (kanal için), text/voice |
| Kanal gönderisi | **Gönderi** | Post, mesaj (kanal içinde) |
| Özel mesaj (DM) | **Özel mesaj** / başlıkta "Mesajlar" | DM, direct message |
| Market uygulaması | **Uygulama** | App, eklenti (tutarsız karışım) |
| Yayıncı | **Yayıncı** | Publisher, geliştirici (Market bağlamında) |
| Üyelik isteği listesi | **Katılım istekleri** | "grup join list" |
| Üye rolleri / ekipleri | **Rol**, **Ekip** | Crew, rütbe |

- Landing'de "sunucu" geçen tüm CTA ve metinler "topluluk" olur: "Toplulukları Keşfet", "Topluluk oluştur", "Topluluk aranıyor...". Header'daki sunucular paneli "Topluluklar" olarak adlandırılır (erişilebilir ad dâhil).
- Teknik API dokümantasyonu (`/!api`) gibi geliştirici içerikleri teknik terimleri kullanabilir; ürün arayüzü yukarıdaki tabloya uyar.

### 9.3 Buton ve durum metinleri

- Butonlar eylem fiiliyle başlar: "Hesap oluştur", "Giriş yap", "Kaydet", "Topluluğa katıl", "Değişiklikleri kaydet", "Uygulamayı kur". "Tamam" yalnızca onay diyaloğunda ve neyi onayladığı başlıkta açıksa kullanılabilir; tercihen "Sil", "Kaydet", "Gönder".
- Aynı işlem her yerde aynı fiille anılır: "Kaydol" yerine "Hesap oluştur" veya "Kayıt ol" — tek seçim. Öneri: **"Hesap oluştur"** (CTA), **"Giriş yap"** (mevcut hesap).
- Yükleniyor: "Yükleniyor…" (buton içinde "Gönderiliyor…", "Kaydediliyor…"); "Lütfen bekleyin" yok.
- Boş durum: başlık + tek cümle açıklama + varsa eylem. Örnek: "Henüz mesajın yok" / "Bir topluluğa katıldığında özel mesajların burada görünür."
- Başarı geri bildirimi kısa: "Kaydedildi", "Bağlantı kopyalandı"; gösterişli kutlama animasyonu yok.
- Tarih/saat: `tr-TR` biçimi; "3 dk önce" gibi göreli zaman `<time datetime="...">` ile; tam tarih `title`/erişilebilir metinde.
- Doğrulama metinleri hata durumunda alanın altında, başarı durumunda sessiz (gereksiz onay gürültüsü yok).

### 9.4 Landing metni

- Başlık kısa ve iddiasız: "Herkes için sakin, erişilebilir bir buluşma alanı." gibi. Mevcut "Herkes için engelsiz [topluluk] alanı" başlığı korunabilir; dönen kelime rotasyonu isteğe bağlıdır ve hareket azaltmada sabit kalır.
- Açıklama 2–3 cümle: ne olduğu, kimin için olduğu, temel yetenekler. Sahte özellik mockup'ları yok.
- Dört özellik kartı: "Metin sohbeti", "Sesli odalar", "Erişilebilirlik", "Topluluklar" (veya Market). Kart açıklamaları 1–2 cümle somut fayda anlatır; süperlatif yok.
- Auth ekranı: başlık "Tekrar hoş geldin" / "Hesap oluştur"; alt metin sade. Sağlayıcı düğmeleri "Google ile devam et", "Kick ile devam et", "E-posta ile devam et", "QR ile giriş yap" gibi tek biçimde; küçük renkli logolar dışında gösterişli renk yok. Form etiketleri görünür, şifre göster/gizle düğmesi 44px ve `aria-label` + `aria-pressed`.
- KVKK/gizlilik metinleri erişilebilir bağlantıyla; zorla onay kutusu karanlık deseni yok.

---

## 10. İkon, marka ve görsel kullanımı

### 10.1 İkon sistemi

- **Tek sistem:** `/icons/ui/sprite.svg#i-<ad>` (Lucide tarzı 24px grid, `stroke-width: 1.75`). Kullanım:
  `<svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-house"/></svg>`
- Boyutlar: `.em-icon` 20px varsayılan; `.em-icon--sm` 16px (yalnızca yoğun meta/rozet), `.em-icon--lg` 24px, `.em-icon--xl` 32px (boş durum/hero vurgusu). İkonlar metinle aynı hizada; `flex: none`.
- Renk: `currentColor`. Anlamlı vurgu `.em-icon--amber` → `color: var(--accent-text)` (açık temada koyu amber), `.em-icon--danger` → `var(--danger-text)`, `.em-icon--success` → `var(--success-text)`. `icons.css` içindeki sabit `#E5484D`, `#06C505`, `#F3B335` kaldırılır; anlamlı ikonlar yeterli kontrasta sahip olur.
- **Eski `documenter-icon` yasak:** Kalan ~111 kullanım, `engelsizmeydan-ikonlar/ui-icons/ICON-MAP.md` eşlemesi ve `icons.js` sprite adları doğrulanarak `em-icon` + `<use>` biçimine çevrilir. Örnek eşleme: `more` → `i-ellipsis`, `close` → `i-x`, `plus` → `i-plus`, `email` → `i-mail`, `qr` → `i-qr-code`, `logout` → `i-log-out`; her ad sprite'ta doğrulanmadan yazılmaz.
- İkon-only düğmelerde `aria-label`; dekoratif ikonlarda `aria-hidden="true"`. İkon yanına metin varsa ikon dekoratiftir. Emoji'yi sistem ikonu yerine kullanmayız; kullanıcı tepkileri emoji olabilir.
- İkonlar anlamı yalnız başına taşımaz: önemli durum etiketlerinde ikon + metin birlikte bulunur.
- Sprite'ta olmayan ikon uydurulmaz; gerekirse mevcut ikon setinden en yakın karşılık seçilir veya ikon ekleme işi ayrı yapılır.

### 10.2 Marka kimliği

- **Logo:** `/_logo.svg` ve favicon `/icons/favicon.*`; logo oranı korunur, sıkıştırılmaz. Header'da 32px, footer/landing'de 32–40px, auth kartında 40px. Marka adı "Engelsiz Meydan" yazımıyla; "Engelsiz Meydan;" noktalama eklenmez.
- **Renk:** Amber `#F3B335` ve mürekkep `#131210` kimliğin çekirdeğidir. Yüksek kontrast temasında amber `#FFC940`; marka dışı yeni renk eklenmez. Mavi/mor/macenta dekoratif renk olarak kullanılmaz; yalnızca üçüncü taraf sağlayıcı logoları kendi renklerini korur.
- **Biçim dili:** 25% köşeli avatar/topluluk ikonu, net tipografi, düz yüzey ve hairline kenarlık. Yuvarlak "hap" her yerde kullanılmaz; pill yalnızca rozet/çip/filtre içindir.
- **Marka sesi:** Sakin, erişilebilirlik odaklı, teknoloji gösterisi yapmayan. "Engelsiz" kelimesi pazarlama sıfatı gibi tekrarlanmaz, ürünün gerçek erişilebilirlik davranışıyla kanıtlanır.

### 10.3 Görsel ve örnek (mockup) kullanımı

- Landing'de gerçek ürün ekran görüntüsü kullanılabilir; ancak sahte tarayıcı çerçevesi, sahte sohbet kullanıcıları, sahte "online" göstergeleri ve sahte bileşen mockup'ları kullanılmaz. Gerçek ekran görüntüsü tema ile uyumlu çerçevede (`radius-md`, 1px kenarlık, gölge yok/az) sunulur ve `alt` açıklaması taşır.
- Dekoratif illüstrasyon gerekmiyorsa boşluk kullanılır. İllüstrasyon kullanılırsa sade, düşük ayrıntılı, tek amber vurgulu olmalı; konuşan/yardım eden "kahraman" klişesi veya acıma temalı görseller yok.
- Banner/grup görselleri gerçek kullanıcı içeriğidir; CSS ile gradient/desen üretilmez. Görsel yoksa düz `--surface-2` zemin + marka/baş harf fallback'i (`/_logo.svg` veya kullanıcı baş harfi) kullanılır.
- `app_image_get_palette` gibi renk çıkarımı görsel arka plan üretmek için kullanılmaz; kaldırılır veya yalnızca okunabilirliği bozmayan çok hafif bir vurguya indirgenir (tercih: kaldır).

---

## 11. Sayfa sayfa yeniden tasarım planı

Her başlık bir sayfa/şablon ailesidir. Sıra, bağımlılık ve risk sırasına göre önerilmiştir; ancak her sayfa kabul kriterlerini (3, 7, 8, 9, 10 ve 12.4) sağlamadan "tamamlandı" sayılmaz. Yol kökü: `frontend/rendex/`. Sayfa içi `<css>` blokları derlemede global pakete karıştığı için (2.2) yeni kurallar eklenmeden önce var olan bloklar ya global sözleşmeye taşınır ya da `.page-*` kapsamına daraltılır.

### 11.1 Global kabuk ve ortak temel (her sayfayı etkiler)

**Dosyalar:** `!\Standart.css`, `!\Layout.css`, `!\theme.css`, `!\Scrollbar.css`, `!\menu.css`, `!\markdown.css`, `!\favicon.css`, `!\INDEX\index.go.html`, `backend/public/icons/ui/icons.css` (+ `frontend/build/icons/ui/` kopyası), `!\App.html`, `Base.html`.

**Mevcut durum:**

- `index.go.html`: `<head>` dışında değil, gövdede inline `<style>` içinde `@import` Google Fonts, `body { --primary: #F3B335 }`, skip-link, header/footer yüzen dock, scrollbar gizleme, `@media (min-width: 991px)` kabuk ezmeleri (`header` 56px, `.main` 56/64, `.groups` 64, paneller 240px, `.main .groups .group` 44px/12px radius), 600/900 düzen kuralları ve tema `onload` betiği.
- `!Layout.css`: 3em header/footer, `.main top:3em height:calc(100%-6em)`, 3.5em rail, 20em paneller, 600/900 breakpoint'leri.
- `!Standart.css`: 1202 satır; tokenlar + 3 tema + `--em-*` + KRAFT PASS 1–3 + FORUM EDITION; `body button` amber dolgu; `[button]`, `[book]`, `[backdrop]`, `[tooltip-ui-up]`, `[menu-item]`, `[menu-channel]`, `[menu-link]`, `[menu-title]`, `[tab-menu]`, `[badge]`, `.post`, `#post-send-text-area`, composer, `[post-mention-helper]`, `[input-placeholder]`, `[explore-index-group]`, login provider linkleri, mobil menü blur, `img[icon]`/`[favicon]` %25, `img[src=""]` gizleme, `[login-pass-reset]` gizleme, `prefers-reduced-motion`.
- `!theme.css`: `body:before` radial amber glow + `--back`.
- `!Scrollbar.css`, `!markdown.css`, `!menu.css`: eski `--primary`/`--light` kullanımları.
- `backend/public/icons/ui/icons.css`: `.em-icon` tanımı + sabit `--em-amber/#F3B335`, `--em-danger/#E5484D`, `--em-success/#06C505`.

**Hedef:**

1. **Token katmanı (L0):** 3.2 ve 5.6'daki tüm tokenlar `!\Standart.css` `:root` ve `:root.theme-dark`, `:root.theme-light`, `:root[data-theme="contrast"]` bloklarında; `--em-*` uyumluluk katmanı korunur ama `--em-amber: var(--accent-text)` gibi tema duyarlı değerlere bağlanır. Geçici köprü (2.5) yalnızca göç bitene kadar kalır.
2. **Font yükleme:** `index.go.html` gövdesindeki `@import` kaldırılır; `<head>` içine `preconnect` + `display=swap` `<link>` gelir.
3. **Kabuk:** 6.2'deki ölçüler `!Layout.css`'e tek yerde yazılır; inline 991px override bloğu, `body { --primary }`, footer dock hileleri, scrollbar gizleme kopyası silinir. `index.go.html` yalnızca yapısal DOM, `aria-*`, skip-link ve tema `onload` betiğini taşır.
4. **Breakpoint birleştirme:** 600 / 768 / 1024 / 1280. `.groups`, `.left-menu`, `.right-menu`, `.content`, `.open-left-menu`, `.open-right-menu` sınıf adları korunur; JS'teki `isMobile` eşiği (600) değiştirilmez. 1024–1279 arası panellerin overlay olması CSS ile yapılır; JS yalnızca sınıf değiştirir.
5. **Global bileşen bölümü (L3):** `!Standart.css` sonunda `/* ===== EM DESIGN SYSTEM ===== */` bölümü açılır; 7. bölümdeki tüm `.em-*` bileşenleri buraya yazılır. Sayfa dosyalarındaki kopya tanımlar silinir. `body button` genel amber dolgu kaldırılır; `[button]` geçişte nötr ikincil stil alır.
6. **İkon tokenı:** `icons.css` içinden renk sabitleri silinir; yalnızca boyut/sınıf/hizalama kuralları kalır.
7. **Tema uygulaması:** `index.go.html` ve `ContextMenuUserProfile.html` aynı `applyTheme(value)` davranışını kullanır (`data-theme`, `theme-*` sınıfları, `color-scheme`, `localStorage._theme`). Üçlü tema kontrolü `aria-checked`/`checked` bildirir.
8. **Odak/skip-link/reduced-motion/forced-colors:** `!Standart.css` tabanında global olarak güvenceye alınır; skip-link hedefi `#main` ve `tabindex="-1"`.

**Kabul:** Üç tema anında değişir; header/footer 56px, rail 64px, paneller 280px; 320px–1440px arasında yatay taşma yok; `git grep -n "var(--primary)"` yalnızca geçiş köprüsünü kapsayan kayıtlı istisnalar dışında boş; `git grep -n "documenter-icon"` sayfa dosyalarında boş.

### 11.2 Landing, kimlik doğrulama ve 404

**Dosyalar:** `Main\Explore\Explore.Index.html` (içindeki `Components.Landing.Update/ShowAuth/AuthMode/ShowMarketing/OpenBrowser/Login` betiğiyle), `Main\Explore\Explore.Index.css`, `Main\Explore\Explore.Deal.css` + `Explore.Deal.js`, `Main\Hero\Hero.html`, `Main\Hero\Hero.js`, `Main\Hero\Hero.css`, `Main\NotFound\NotFound.html`.

**Mevcut durum:**

- `#landing-page` içinde `lp-*` inline CSS, `.lp-hero`, `.em-hero`/`[data-em-hero]`, `.em-hero__badge`, `h1#em-hero-title`, `.em-hero__rotator[data-em-words]`, `em-btn em-btn--primary` + `em-btn--ghost`, `#ozellikler` 4 `.em-card` (Akıcı Metin Kanalları, Sesli Odalar, `#erisilebilirlik`, `#topluluklar`), `.em-cta`, `.em-footer`; `Explore.Deal.css` ve `#ozellikler[data-deal]` altın leke takibi/3D eğilme/maskeli ikinci kopya; rastgele pembe/amber gradient avatarlar; sahte tarayıcı penceresi/sohbet/sesli oda/erişilebilirlik toggle mockup'ları.
- `#landing-auth`: `la-card`, `la-provider` hardcoded koyu renkler `#b9b2a4`, `#f0708d`, `#fff`, `#F3B335`; e-posta formu `api="/!api/user/login"`; Google/Kick/QR sağlayıcıları.
- `#explore-home`: `[page="explore"]`, `.em-panel` "Keşfet", `em-kod-satiri` toplantı kodu girişi, popüler sunucular bölümü.
- `Hero.css`: `--em-amber: var(--primary, #F3B335)`, tanımsız `--ink` fallback, tanımsız `--dur-slow`, `.em-btn` min 48px, 768px breakpoint.
- `NotFound.html`: `.em-404` inline CSS, `var(--primary)`, dev 104px sayı.

**Hedef:**

1. **Landing sadeleşir:** `lp-*` inline CSS ve `la-*` hardcoded renkleri kaldırılır; bölümler düz `--bg`/`--surface-1` üzerinde `--gutter-xl` ritmiyle akar. Hero: tek `h1` (`display-lg`, mobil 32px), 2–3 cümle açıklama (en fazla 42rem), **tek** `.em-btn--primary` ("Hesap oluştur" / "Ücretsiz hesap oluştur"), ikincil eylem `.em-btn--ghost` ("Toplulukları keşfet") — ikisi birden amber dolgulu olmaz. Kelime rotasyonu `Hero.js` davranışı korunur ama hover/focus'ta durur, sekme görünmezse durur, `prefers-reduced-motion` altında ilk kelime statik kalır; `aria-live` ile kelime her 2–3 saniyede ekran okuyucuya okunmaz.
2. **Özellik kartları:** 4 kart aynı `.em-card` tabanında: 24px ikon + `title-lg` başlık + 1–2 cümle `body-md` açıklama. Kart 3D/gradient/parıltı/pembe avatar taşımaz. Erişilebilirlik bölümü gerçek özellikleri anlatır; sahte toggle/widget mockup'ı yok.
3. **Görsel:** Sahte arayüz mockup'ları tamamen silinir. Görsel kullanılacaksa gerçek ürün ekran görüntüsü, `radius-md` çerçeve, 1px hairline, `alt` tanımı (10.3). Dekoratif SVG/illüstrasyon yoksa boşluk tercih edilir.
4. **`Explore.Deal.css` ve `#ozellikler[data-deal]`** silinir. `Explore.Index.css` yalnızca landing düzenine özgü grid/max-width kalır; kart/buton/panel görünümü globalden gelir.
5. **Auth (`#landing-auth`):** `la-card` 440px, `--surface-1`, `radius-lg`, hairline; sağlayıcı düğmeleri 44px, `--surface-2` nötr zemin, ikon 20px; Google/Kick renkleri yalnızca marka logosunda; e-posta formu 7.2 `.em-field` ile görünür etiket + `autocomplete`; şifre göster düğmesi 44px `aria-pressed`; hata/başarı `role="alert"`/`status`; QR girişte QR zemin beyaz (3.4). `Explore.Index.html` içindeki `Components.Landing.*` betiğindeki metinler 9. terim sözlüğüne çekilir ("sunucu" → "topluluk"); `la-switch`/`la-back` çevresindeki `a onclick="..."` öğeleri gerçek `<button type="button">` olur; görünüm değişiminde odak ilk başlığa/alan girer ve `aria-hidden` doğru ayarlanır.
6. **Keşfet (`#explore-home`):** `.em-panel` başlık + açıklama + `em-kod-satiri` formu (görünür etiket "Toplantı kodu", 44px input, hata metni); popüler topluluklar `.em-server-card` grid'i; yüklenirken skeleton + `aria-busy`; veri yoksa/`view` boşsa `.em-empty` kısa metni. `[page="explore"] > div` gibi kırılgan seçiciler kaldırılır.
7. **404:** `NotFound.html` inline CSS kaldırılır; `headline-lg` başlık, kısa açıklama, tek ana eylem ("Ana sayfaya dön") ve ikincil eylem ("Toplulukları keşfet") aynı `.em-empty`/`.em-panel` diliyle. Dev 104px sayı ve `var(--primary)` yok.
8. **Hero.css:** Dosya ya kaldırılıp kurallar `.em-hero` global bileşenine katılır ya da yalnızca hero düzenine indirgenir; `--em-amber`, `--ink`, tanımsız `--dur-slow` referansları temizlenir.

**Kabul:** Landing'de tek primary buton, tek `h1`, mockup yok; auth klavyeyle tamamlanır; 320px'te taşma yok; keşfet formu etiketli; 404'te odak eyleme gider.

### 11.3 Market ve yayıncı sayfaları

**Dosyalar:** `Market\Market.html`, `Market\Market_Item.html`, `Market\Market_App.html`, `Market\LeftMenu_Market.html`, `Market\Market_Publisher.html`, `Market\Market_App_Comment.html`, `Market\Market_App_Comment_Item.html`, `Market\Form.Publish.html` / `Market\Form.PublishEdit.html`, `App.Market.Types` (15 tür).

**Mevcut durum:**

- `Market.html`: `@if(!$Base.get('$market'))` iskeleti, `<div view="Market.Index" page="market" padding>`, `.em-tabs[role="tablist"]` bağlantı listesi, `.em-app-grid`.
- `Market_Item.html`: `<a class="em-app-card">`, inline `<css>` içinde `.em-tabs`, `.em-tab.aktif` (`var(--primary)`, `--ink`), `.em-app-grid`, `.em-app-card*`, `.em-uygulama-*`; "Aç" `.em-btn` span.
- `Market_App.html` (267 satır): `select#install_app_group_id`, puanlama/yıldız, yorumlar, `var(--primary)`, inline `style="background: var(--back)"` benzeri görsel stiller.
- `Form.Publish*.html`: `topluyo-form`, `[input-placeholder]`, `select`, `textarea`.
- `docs/ui-scan-report.md`: `/-tr/~market/` rotası HTTP 404.

**Hedef:**

1. `.em-tabs` `role="tablist"`/`role="tab"` olmaktan çıkar: `<nav aria-label="Uygulama türleri">`, gerçek `<a>` linkleri, aktif türde `aria-current="page"`. Pill biçim, 44px yükseklik, yatay kaydırma; tümü `.em-tabs`/`.em-tab` global tanımı.
2. `Market_Item.html` inline `<css>` bloğu tamamen kaldırılır; `.em-app-card`, `.em-app-grid`, `.em-uygulama-*` global EM DESIGN SYSTEM bölümüne taşınır. Kart bir `<a>`'dır; içinde ikinci odaklanabilir hedef yok; "Aç" yalnız görsel `.em-btn--sm` etiketidir; `style="order:var(--order)"` fonksiyonel inline değişken kalabilir.
3. Kart içeriği: 48px uygulama ikonu (`radius-sm`, fallback `/icons/app/market.svg`), ad `title-md`, yayıncı `label-sm --text-muted`, 2 satır açıklama, alt satır doğrulama etiketi (`i-badge-check` + "Doğrulanmış", `--accent-text`) ve tür; hover'da 1px kalkma + kenarlık; `:focus-visible` net halka.
4. `Market.html` iskeletinde `aria-busy="true"` + `role="status"`; boş liste `.em-empty`; hata durumunda yeniden dene eylemi.
5. `Market_App.html`: 96px ikon, `h1` uygulama adı, yayıncı bağlantısı, puan `tabular-nums` + "4,5 / 5 (12 değerlendirme)" metni; "Kur" birincil (`.em-btn--primary`), "Kütüphaneme ekle"/"Paylaş" ikincil; kurulum hedefi `select#install_app_group_id` görünür `<label for>` + 44px; yıldız puanı gerçek radyo grubu (klavye ok tuşları) ya da `role="radiogroup"` + klavye; yorum formu etiketli; inline görsel stiller kaldırılır; yorumlar 7.6 satır dili; `var(--primary)` temizliği.
6. `Form.Publish*.html`: tüm alanlar 7.2 `.em-field`; "Uygulama türü" görünür etiketli; dosya/görsel yükleme düğmesi 44px ve erişilebilir adlı; hata özeti `role="alert"`; `style="display:none"` yerine `hidden`/`type="hidden"` uygun yerde.
7. `LeftMenu_Market` ve yayıncı sayfaları 7.6 satır sözleşmesi; boş durum `.em-empty`.
8. **Rota bağımlılığı:** `/-tr/~market/` ve alt rotaları 404 dönmemelidir; backend rota/API düzeltmesi bu sayfaların kabulünden önce yapılır. Tasarım belgesi backend iş mantığına dokunmaz; ancak erişilemeyen sayfa kabul edilmiş sayılmaz.

**Kabul:** Market sayfaları üç temada okunur; kart grid'i 320px'te tek sütun; `role="tablist"` kalmadı; tüm form alanları etiketli; 404 yok.

### 11.4 Kanal akışı, gönderiler ve composer

**Dosyalar:** `Main\Channel.Home\Posts.html`, `Main\Channel.Home\Channel.css`, `Main\Channel.Home\Channel.js`, `Main\Channel.Home\MentionHelper.html`, `Main\Channel.Home\BotHelper.html`, `Main\Channel.Home\ChannelHelper.html`, `Components.MentionHelper`, `App.Post.*`, `Post.Reactions`, `Post_Edit_Button`, `Main\Channel.Home\Post.Send.*` JS (varsa).

**Mevcut durum:**

- `[page="posts"][app="posts"][view="posts"]`; `.title-bar`; `.posts[role="log"][aria-live="polite"]`; `.post`, `[posts-user-view]`, `[post-text]`, `[post-reactions]`.
- Composer: `#post-send-text-area` + `#hidden-post-send-text-area`, `#post-image-selector`, `#post-send-image-input`, `#post-send-button`; `[post-reply-preview]`, `[post-mention-helper]`.
- Hardcoded `#8882`, `#8884`, `1.25rem`; bağlam menüsü `Post.Reactions`/`Post_Edit_Button`; `documenter-icon` kalıntıları.

**Hedef:**

1. Sayfa düzeni 7.10'a göre: `posts` içeriği 860px ortalanmış, `title-bar` 52px sticky opak; `padding` niteliğinin inline etkisi sayfa CSS'ine taşınır.
2. `.post` satır dili (balon değil): alt hairline, 12px 8px padding, hover `--hover`; `[post-text]` 16px/1.6, mobil 15px, `overflow-wrap: anywhere`; link `--accent-text`, kod `--surface-2` + `radius-xs`.
3. `[posts-user-view]` 36px avatar, 14px/700 ad, `<time>` ile `label-sm --text-muted`; üç nokta düğmesi 44×44, 20px ikon, `:focus-within`/dokunmatikte görünür; `same-user` ardışık satırlarda görsel başlık gizlenir ama erişilebilir ad kalır.
4. Yanıt satırı `[post-reply-line]`: 2px amber dikey çizgi + 12px girinti + 13px önizleme; link alanı 44px'e yakın, `aria-label="Yanıtlanan gönderiye git"`.
5. Tepkiler: pill 32–36px, `--surface-2` + hairline, seçili `--brand-soft` + `--accent-text` + `aria-pressed`; erişilebilir ad "Beğen, 3 kişi" gibi; tepki ekleme 44px.
6. Bağlam menüsü (`Posts.html` içindeki blok): 7.7 sözleşmesi; tetikleyici `aria-haspopup="menu" aria-expanded`; "Sil"/"Şikâyet et" `--danger-text`; `documenter-icon` → `em-icon` (sprite adı doğrulanmış).
7. Composer (`#post-send-text-area`, `#post-send-button`, `#post-image-selector`): 7.10'daki gibi; `#post-send-text-area` min 48px, `max-height` 168px auto-grow, `--surface-2`, `--border-input`, `radius-md`; görsel ekleme 44px; gönder 44×44 `--brand` zemin `--brand-contrast` ikon; pasifken `disabled`/`aria-disabled`; yanıt önizlemesi üstte ayrı satır + 44px kapatma; `MentionHelper` `role="listbox"`, 44px satır, klavye yukarı/aşağı/Enter, `aria-selected`.
8. Sabit kodlar (`#8882`, `#8884`, `1.25rem`) tokenlara çevrilir; `Channel.css` sayfa düzenine indirgenir. Boş kanal `.em-empty`; yazma izni yoksa 7.10'daki sakin kilit satırı; yükleme skeleton `aria-busy`.
9. Akış canlı bölgesi `role="log" aria-live="polite"` korunur; ilk yüklemede tüm geçmiş okunmaz, yalnızca yeni gönderiler duyurulur (mevcut JS davranışı doğrulanır).

**Kabul:** Klavyeyle gönderi oluşturma, yanıtlama, düzenleme menüsü, tepki verme tamamlanır; 44px hedefler; dark/light/contrast okunur; composer mobilde klavye açıkken footer'ı ezmez.

### 11.5 Özel mesajlar (DM)

**Dosyalar:** `Main\Message.Home\Message.Home.html`, `Footer\Messages\Footer.Message.Panel.html` (381 satır; `Footer-Message-Panel-Preview`, `[info]`/`[info-image]`/`[info-texts]`/`[info-title]`/`[info-text]`), `App.Message.Show/Search/Back/MarkActive` (JS), `Main\Message.Home\Message.Home.css` (varsa).

**Mevcut durum:**

- `[message-home]` flex-x; `.message-home-list` `width: min(340px, 100%)`, `border` hardcoded `#8883`; arama; `.message-selected` `#8882` + `var(--primary)`; `.message-home-chat`; `[chat-open]`; 600px altında liste/sohbet geçişi.
- Composer `[message-send-text-area]` / `#hidden-message-send-text-area`; `Footer.Message.Panel.html` içinde `var(--primary)`, `[info]`/`[info-image]`/`[info-texts]`/`[info-title]`/`[info-text]`.

**Hedef:**

1. Masaüstü iki panel: liste 320px `--surface-1` sağ hairline; sohbet `--back`. Sohbet başlığı 52px `--surface-1` + alt hairline, 32px avatar, ad + durum; `≤600px`'te liste ↔ sohbet geçişi ve 44px geri düğmesi (yalnız mobilde görünür); `aria-hidden`/odak yönetimi `[chat-open]` ile koordineli.
2. Liste: başlık "Mesajlar" + 44px arama input'u; satırlar 64px min, 40px avatar, ad 14/700, tek satır önizleme 13px `--text-muted`, `<time>`; okunmamışta nokta + kalın ad + erişilebilir "okunmamış" metni; seçili satır `--surface-3` + sol 3px amber çizgi (hem renk hem şekil).
3. Mesaj balonları: kendi mesajı `--brand-soft` + `--text`, karşı taraf `--surface-2` + hairline; `radius-md`, 8px 12px, max %75 genişlik, 15px/1.5, `overflow-wrap: anywhere`; zaman `label-sm --text-muted`; randevu/gün ayraçları sade hairline + `label-md`; abartılı renkli balon yok.
4. Boş durum: "Bir sohbet seç" / "Henüz mesajın yok" `.em-empty`; skeleton 5 satır `aria-busy`; arama sonucu yoksa kısa `.em-empty`.
5. `var(--primary)`, `#8882`, `#8883`, `[info]` eski hardcoded görünümler temizlenir; panel/önizleme 7.6 ve 7.7 `[book]` sözleşmesini kullanır; `Footer.Message.Panel.html` composer'ı 7.10 composer sınıflarına (`em-composer`) katılır; `#hidden-message-send-text-area` erişilebilirlik ağacı dışında (`aria-hidden`/gizli) kalır.
6. Panel açılış/kapanışı: `aria-expanded`, ESC ile kapatma, odak tetikleyiciye iade; aynı anda tek panel.
7. `App.Message.MarkActive` okunmamış sayacı `[badge]` 0 ise gizlenir; ekran okuyucuya "3 okunmamış mesaj" olarak duyurulur.

**Kabul:** İki panel 600px altında tek panel; klavyeyle sohbet seçme, mesaj yazma, panel kapatma; 320px'te taşma yok; karşılıklı mesaj ayrımı renk dışında konumla da anlaşılır.

### 11.6 Topluluk sayfası ve kenar menüleri

**Dosyalar:** `Main\Group.Home\Group.Home.html`, `Main\Group.Home\Group_EditHomePage.html`, `LeftRightMenu\Group\LeftMenu\GroupLeftMenu_Content.html`, `LeftRightMenu\Group\LeftMenu\GroupLeftMenu.html`, `LeftRightMenu\Group\LeftMenu\Channel.Item.html`, `LeftRightMenu\Group\LeftMenu\ContextMenuChannel.html`, `LeftRightMenu\Group\LeftMenu\Form.Channel.html`, `LeftRightMenu\Group\RightMenu\GroupRightMenu_Content.html`, `LeftRightMenu\Group\RightMenu\GroupRightMenu.html`, `LeftRightMenu\Group\RightMenu\Member.Item.html`, `LeftRightMenu\Group\RightMenu\ContextMenuMember.html`, `LeftRightMenu\Group\RightMenu\Role.Item.html`, `LeftRightMenu\Group\RightMenu\Team.Item.html`, `LeftRightMenu\Group\RightMenu\Crew.Item.html`, `LeftRightMenu\Group\RightMenu\Waiter.Item.html`, `LeftRightMenu\Home\LeftMenu\Favorites_Content.html`, `LeftRightMenu\Home\UserRightMenu.html`, `LeftRightMenu\Online.css`, `LeftRightMenu\RightMenu.css`, `LeftRightMenu\toggle-next.css`, `LeftRightMenu\toggle-next.js`, `Groups\Groups.css`, `Groups\MyGroupsList.html`.

**Mevcut durum:**

- `Group.Home.html`: `[page="group"]`, `.em-grup-karti` + inline `<css>` (`.em-grup-*`), `[app_image_get_palette]` inline stiller, 64px logo, `h1`, `#id`, açıklama, katıl/düzenle butonları, metrikler; `loading-box` skeleton'ında `linear-gradient(... var(--primary) ...)`; `#GoGroup` `title-bar`.
- `GroupLeftMenu_Content.html`: skeleton, `[app_image_get_palette]` hardcoded gradient, `group-header-link`, `[favicon]`, ayar `icon-button`, `[menu-title]` başlıkları (application/text/voice), `[new-channel-button]`, `[toggle-next-button]` (div; klavye yok), `.channels`, `Channel.Item`.
- `Channel.Item.html`: `[menu-channel]`, `[menu-icon]`, `[menu-users]`, `a[menu-link]`.
- `GroupRightMenu_Content.html`: kurucu/çevrimiçi/roller/ekipler/katılım listesi/çevrimdışı, `documenter-icon="plus"`, toggle butonları, `[menu-title]` uppercase.
- `Online.css`, `RightMenu.css`, `toggle-next.css`, `Groups.css`: sayfa içi radius/renk/ölçü kopyaları; `(2em|3em)` eski em tabanlı ölçüler.
- `docs/ui-scan-report.md`: `context-menu-member` id'si 3 kez; `documenter-icon` ve `em-icon` karışımı.

**Hedef:**

1. **Grup ana kartı (`Group.Home`):** Palet/gradient tamamen kaldırılır; `.em-grup-karti` global kart sözleşmesi: `--surface-1`, hairline, `radius-md`; 64px ikon `25%`; `h1` topluluk adı (`headline-md`), `#id` pill çip; açıklama `body-md`; birincil "Katıl" (`em-btn--primary`) / "Aç" ve ikincil "Düzenle" (`.em-btn--secondary`, yalnızca yetkiliye görünür); metrikler üst hairline ile ayrılmış sade istatistik. Skeleton `linear-gradient` yerine `var(--light)` düz yüzey.
2. **Sol menü:** 7.6 satırları; topluluk başlığı 48–64px ikon + ad + 44px ayar düğmesi; `[menu-title]` cümle düzeni, 12px/800 `--text-muted`; üstte `+` ve aç/kapa düğmeleri gerçek `<button>`, 44×44, `aria-label`, `aria-expanded`, `aria-controls`.
3. `[toggle-next-button]` div'leri `<button type="button">`'a çevrilir veya `role="button" tabindex="0"` + Enter/Space işleyicileri verilir; chevron dönüşü reduced-motion'da anlık.
4. `Channel.Item`: `[menu-channel]` + `a[menu-link]` korunur; satır min 40–44px, `radius-sm`, padding 0 12px; aktif kanalda `--surface-3` + sol 3px amber çizgi + 700 (yalnız renk değil); hover `--hover`; sesli kanalda 24px avatarlar `aria-hidden` + erişilebilir özet; iç içe bağlantı/düğme yok; `[menu-settings]` `:focus-within` ve dokunmatikte görünür, 44px hedef.
5. **Sağ menü:** Bölüm başlıkları 16px üst boşluk, uppercase yok; satırlar 48px, 32px avatar, ad + rol çipleri; çevrimdışı satırlar `--text-muted` yine okunur; boş bölümler gizlenir veya kısa "Kimse yok" metni; yüklenirken skeleton `aria-busy`. `documenter-icon` → `em-icon` (plus → `i-plus`, more → `i-ellipsis`).
6. **`context-menu-member` id çoğaltması** tekleştirilir: ya tek id, ya id yerine sınıf + `data-*` ile JS hedeflenir; liste öğeleri erişilebilir ad taşır.
7. `Online.css`, `RightMenu.css`, `toggle-next.css`, `Groups.css` kuralları global `.em-*`/rail/sidebar sözleşmesine katılır; bu dosyalar silinir veya yalnızca sayfaya özgü düzeni bırakır. `em` tabanlı eski `3.5em/20em` ölçüler `Layout.css` tokenlarına döner.
8. `Favorites_Content` ve `UserRightMenu` aynı başlık/satır dilini kullanır; favoriler boşsa `.em-empty`.

**Kabul:** Topluluk sayfası, kanal listesi ve üye listesi klavyeyle gezilir; toggle/aç-kapa/ayar düğmeleri çalışır ve durum bildirir; palette gradient kalmadı; id tekil; sidebarlar 280px ve mobilde drawer.

### 11.7 Profil ve kullanıcı evi

**Dosyalar:** `Main\User.Home\User.Home.html`, `Main\User.Menu\User.Menu.html` (680 satır), `Basic\ImageUserText.html`, `Header\Profile-Form.css`, `Header\ContextMenuUserProfile\ContextMenuUserProfile.html`, `LeftRightMenu\Home\UserRightMenu.html`.

**Mevcut durum:**

- `User.Home.html`: inline `<style css>` içinde sosyal medya renkleri (Instagram `#E1306C`, YouTube `#FF0000`, TikTok `#FF0050`, Kick `#53FC18`, Twitch `#9146FF`, Steam `#1B2838`, GitHub `#333333` vb.), `.em-bolum-satir`/`.em-bolum-baslik`, `.em-sunucu-satiri`; `documenter-icon="more"`; `#context-menu-user-action.context-menu`; `loading-box` skeleton; `[user-social-account]`.
- `User.Menu.html`: `.em-popup-kapat`, `user-profile-card-id`, `.em-btn.em-btn--primary.em-btn--sm.user-profile-edit`, 20 `.context-menu-item`, `.context-menu-separator`, `.context-menu-submenu`, `menu-rendex`, `em-icon`.
- `Basic/ImageUserText.html`, `Profile-Form.css`: sayfa içi form/avatar kuralları.

**Hedef:**

1. `User.Home.html` inline `<style>` bloğu kaldırılır. `[user-page-header]` düz banner (gerçek görsel varsa kullanıcının kendi banner'ı; yoksa `--surface-2` düz zemin; gradient üretilmez); 96px avatar `25%`, ad `headline-lg`, kısa biyografi `body-lg`, sosyal hesaplar 44×44 ikon düğmeleri.
2. **Sosyal ikonlar:** Üçüncü taraf marka renkleri yalnızca küçük logolarda kullanılabilir; link/düğme yüzeyi token tabanlı (nötr ikincil), `aria-label` hesap adıyla ("YouTube kanalı" vb.), dış bağlantıda `target="_blank" rel="noopener noreferrer"` ve erişilebilir ipucu.
3. `.em-bolum-satir` 44–48px satır, `--border` alt çizgi, başlık `title-md`, değer `body-md --text-muted`; `.em-sunucu-satiri` satır diline (7.3) geçer veya `.em-server-card` grid kullanılır; boş bölümler `.em-empty` kısa metin.
4. Profil bağlam menüsü (`#context-menu-user-action`): 7.7 sözleşmesi; aynı anda tek menü; tetikleyici `aria-haspopup="menu" aria-expanded`; "Şikâyet et"/"Engelle" `--danger-text`; `documenter-icon="more"` → `.em-icon` + `i-ellipsis` + `aria-label="Diğer işlemler"`.
5. **Kullanıcı menüsü konsolidasyonu:** `Header/ContextMenuUserProfile/ContextMenuUserProfile.html` ile `Main/User.Menu/User.Menu.html` aynı menünün iki görünümü ise tek görsel/etkileşim sözleşmesine indirgenir; içerik seti farklıysa farklılık belgelenir ve iki dosya da aynı `.context-menu-item`/submenu/ayırıcı görünümünü kullanır. Ölü/kopya kalıntı kaldırılır.
6. `loading-box` skeleton `aria-busy`; `menu-rendex` ile açılan menü klavye odağını yönetir; profil düzenle düğmesi 44px; `UserRightMenu` aynı menü davranışını paylaşır.
7. `Basic/ImageUserText.html` avatar + ad + ikincil metin düzenine (`em-avatar` + `em-row`) geçer; `Profile-Form.css` kuralları `.em-field`/`.em-avatar` ile değiştirilir veya kaldırılır.

**Kabul:** Profil başlığı 320px'te taşmaz; avatar `25%`; sosyal linkler adlandırılmış ve klavyeyle erişilir; iki kullanıcı menüsü görsel olarak aynı dili konuşur; `documenter-icon` kalmaz.

### 11.8 Ayarlar, kullanıcı menüsü, cihazlar ve güvenlik ekranları

**Dosyalar:** `Header\ContextMenuUserProfile\ContextMenuUserProfile.html`, `Header\ContextMenuUserProfile\Form.Profile.html` (359 satır), `Header\ContextMenuUserProfile\Form.ProfileDevices.html`, `Header\ContextMenuUserProfile\2FAInstall.html` / `2FA*.html`, `Header\ContextMenuUserProfile\Form.Profile_BlockedUsers.html`, `Forms\TopluyoForm.css`, `Forms\Modal.css`, `Header\Profile-Form.css`.

**Mevcut durum:**

- `ContextMenuUserProfile.html`: `#user-profile-book` `[book]`, `[user-profile-header/box/actions]`, QR cihaz bağlama, tema döngüsü (`localStorage._theme` → `theme-dark|theme-light|theme-contrast`), ayarlar/çıkış; inline stiller; `documenter-icon` kalıntıları.
- `Form.Profile.html`: `[tab-panel]` + 10 `[tab-menu]`, form alanları, `em-icon--success/--danger`; 22+ etiketsiz input (`docs/ui-scan-report.md`), düşük kontrast "Cihaz Bağla" (1.1) ve "Ana Sayfayı Düzenle" (1.7).
- `Form.ProfileDevices.html`: `.em-sr` yalnız bu satır içi tanımda; `documenter-icon`/`em-icon` karışımı.

**Hedef:**

1. **Modal/ayar kabuğu:** 7.8 iki sütun (240px sekme listesi + esnek panel), genişlik `min(920px, calc(100vw - 32px))`, yükseklik `min(80vh, 760px)`; ≤768px'te sekmeler yatay kaydırmalı çubuk, panel altta. Başlık `h2`, `aria-labelledby`, `role="dialog" aria-modal="true"`; ESC + odak tuzağı + iade.
2. **Sekmeler:** `[tab-menu]` 44px satır, 20px `em-icon`, açıklama `--text-muted`; aktif sekmede `--surface-3` + sol 3px amber + 700; `role="tablist"`/`role="tab"` tutarlı biçimde uygulanır (ok tuşları, `aria-selected`, `aria-controls`) veya gerçek düğme grubuna dönüşür; yarım tablist yok.
3. **Form alanları:** 10+ form bölümü 7.2 `.em-field` yapısına taşınır; 22 etiketsiz input'un tamamı görünür `<label for>` alır (gizli gerekiyorsa `.em-sr-only`); `autocomplete` doğru değerler; doğrulama hataları alan altında `aria-describedby` + `aria-invalid`; başarı/hata rengi `--success-text`/`--danger-text`.
4. **"Cihaz Bağla" ve "Ana Sayfayı Düzenle":** Düşük kontrastlı metinler `--text`/`--accent-text` ile değiştirilir; `opacity` ile soluklaştırma yok; 44px hedef.
5. **Tema kontrolü:** `ContextMenuUserProfile.html` içindeki tema döngüsü üç seçenekli radyo/menuitemradio grubuna dönüşür ("Koyu", "Açık", "Yüksek kontrast"), seçili durum `aria-checked`/`:checked`, `localStorage._theme` değerleri korunur; `index.go.html` ile aynı uygulama fonksiyonu/ davranış.
6. **Cihazlar/2FA/engellenenler:** Aynı `.em-field`, `.em-btn`, `.em-card` dili; cihaz kaldırma ve engel kaldırma onay diyaloğu ister (eylem adını taşıyan düğme); QR kod beyaz zemin üzerinde siyah (ters çevirme yok); 2FA kod alanı `inputmode="numeric" autocomplete="one-time-code"`, görünür etiket.
7. `.em-sr` inline tanımı global `.em-sr-only`'ye taşınır; `Form.ProfileDevices.html` ve diğerlerindeki `documenter-icon` → `em-icon`; `.em-popup-kapat` 44px `aria-label="Kapat"`.
8. Tüm `Forms/ToplyoForm.css` ve `Profile-Form.css` ortak form stilleri `.em-field`/form sözleşmesine katılır; sayfa içi kopya kalmaz. `--primary`/`--primary-text` kullanımı yok.

**Kabul:** Ayarlarda etiketsiz input sayısı 0; her sekme klavyeyle açılır; tema seçimi üç temada anında ve kalıcı; "Cihaz Bağla" kontrastı ≥ 4.5; modal 320px'te taşmaz.

### 11.9 Modallar, soru diyalogları, giriş ve toast

**Dosyalar:** `Forms\Modal.html`, `Forms\Modal.css`, `Forms\Question.html`, `Header\Login\Login.html`, `Header\Login\Login_WithQR.html`, `Header\Login\Login_WithEmail.html`, `Header\Login\Login_WithQR_Camera.html`, `Components\DocumenterAlert.css`, `Components\DocumenterAlert.js`, `Header\Login\*.js` (varsa).

**Mevcut durum:**

- `Modal.html`: `.topluyo-modal`, container/header/title/content/footer, `topluyo-modal-close-button` (`documenter-icon="close"`), confirm `var(--primary)` / `var(--primary-text)` (ikincisi tanımsız).
- `Question.html`: inline `background:{{$_.back}};color:{{$_.front}}`, close ikonu.
- `Login.html`: inline `#EEE/#222`, hardcoded `.topluyo-modal-footer` gizleme, `documenter-icon="email"`/`"qr"`.
- `Login_WithQR.html`: QR kutu ve `body.theme-dark [login-with-qr] canvas { filter: invert(1) }`.
- `DocumenterAlert.css`: toast görünümü.

**Hedef:**

1. `Modal.html` + `Modal.css` global `.topluyo-modal*` sözleşmesine (7.9): kaplama `--scrim`, içerik `--surface-1` + hairline + `radius-lg` + `--shadow-lg`, genişlik `sm/md/lg`; başlık `headline-md`; kapatma 44px `aria-label="Kapat"` + `i-x`; footer sağa hizalı; `role="dialog" aria-modal="true" aria-labelledby`.
2. `Question.html` inline `back`/`front` stil parametreleri kaldırılır; `tone` (normal/tehlikeli) sınıfıyla `--danger`/`--on-danger` onay düğmesi; içerik `em-icon` + net başlık + açıklama; odak ilk güvenli eyleme gider; ESC = iptal; iade tetikleyiciye.
3. `Login.html` inline `#EEE/#222` ve `documenter-icon` temizliği; form 7.2 `.em-field`, sağlayıcı düğmeleri `.em-btn--secondary.em-btn--block` + ikon; "Şifremi unuttum" ve `[login-pass-reset]` bağlantısı erişilebilir görünür; `.topluyo-modal-footer` gizleme inline stil değil sınıf/varyant ile.
4. `Login_WithQR.html`: `canvas` ters çevirme kuralı kaldırılır; QR her temada beyaz zemin (`#FFFFFF`) + siyah modül; yükleme/hata durumu metinle (`role="status"`/`alert`); yenileme düğmesi 44px.
5. `DocumenterAlert.css`: global `.em-toast` / `[documenter-alert]` sözleşmesine bağlanır; `role="status"`/`alert`, `z-index: var(--z-toast)`, ikon + metin, kapatma 44px, otomatik kapanma erişilebilir süre; blur yok.
6. Tüm modal açılışları tek odak tuzağı yardımcısını kullanır; arka plan `inert`/`aria-hidden`; aynı anda tek modal.

**Kabul:** Modal/soru/toast klavyeyle tam yönetilir; ESC ve dış tıklama kapatır; odak geri döner; QR taranabilir; login formunda etiketsiz alan yok; `documenter-icon` kalmaz.

### 11.10 Footer, arama, widget, bildirim panelleri ve başlangıç altbilgisi

**Dosyalar:** `Footer\Main.Footer.html`, `Footer\Messages\Footer.Message.Panel.html`, `Footer\Notification\Footer.Notification.Panel.html`, `Footer\Widget\Widget.html`, `Footer\Search\Footer.Search.Panel.html`, `Footer\Search\Footer.Search.Panel.css`, `Footer\Search\Footer.Search.Panel.js`, `Footer\Search\Footer.Search.Users.html`, `Footer\Badge.html`, `Main\GlobalBadge.html`, `Groups\MyGroupsList.html`, `Basic\ImageUserText.html`, `Footer\*.js` (varsa).

**Mevcut durum:**

- `Main.Footer.html`: `[startup-footer]` grid-2, inline `<style>` (`border-bottom: 2px solid var(--light)`), linkler `privacy-policy.html`, `/~library`, `https://engelsizforum.com`, `/!api`, `#` + `onclick ossOpen`, `[markdown]`.
- `Message.Panel.html`: 381 satır; `Footer-Message-Panel-Preview`, `[info]`/`[info-image]`/`[info-texts]`/`[info-title]`/`[info-text]`, `var(--primary)`.
- `Notification.Panel.html` 165 satır; `Widget.html` 301 satır; arama panelleri mevcut `[book]`/popup yapısı.

**Hedef:**

1. `Main.Footer.html` inline `<style>` kaldırılır; `.em-footer`/başlangıç altbilgisi ortak footer dili: `--border` hairline, başlıklar `label-md --text-muted` (uppercase yok), linkler `body-md`, hover alt çizgi; `--light` → `--border`; dış linkler `target="_blank" rel="noopener noreferrer"`; JS açan "3. Taraf Lisanslar" gibi bağlantılar `href="#"` yerine `<button type="button" class="em-btn--link">`.
2. Landing'deki `.em-footer` ile aynı görsel dil (tek footer bileşeni); iki farklı footer stili kalmaz.
3. `Message.Panel`, `Notification.Panel`, `Widget`, `Search` panelleri `[book]` yüzeyi (7.7): `--surface-1`, 1px `--border`, `radius-md`, `--shadow-lg`, blur yok, max-height ve iç kaydırma, 44px kapatma, `aria-label`, `aria-expanded` tetikleyici. `var(--primary)` ve `[info]` hardcoded renkleri temizlenir.
4. Arama paneli: input 7.2, sonuç satırları 7.6 (44–48px, 32px avatar), `role="listbox"`/`option` veya düğme listesi, klavye yukarı/aşağı/Enter, sonuç sayısı `aria-live="polite"`, sonuç yoksa `.em-empty`.
5. Widget içeriği kullanıcı tarafından yapılandırılmışsa `[markdown]`/metin kuralları; dış bağlantı güvenliği; boş widget gizlenir.
6. Badge/GlobalBadge/MyGroupsList/ImageUserText ortak `em-badge`/`em-avatar`/satır sözleşmesini kullanır; `[widget-badge]` 0 iken gizlenir.

**Kabul:** Altbilgi linkleri klavyeyle gezilir; JS eyleyen öğeler gerçek buton; paneller ESC ile kapanır ve odağı iade eder; arama klavyeyle çalışır; `Main.Footer.html` içinde `<style>` yok.

### 11.11 Ölü ve kopya stillerin tasfiyesi

- `Main\Design\Design.css` boşaltılıp kaldırılır (kart radius/hover kuralları 7.3'e dağılır; `[message-home]` padding'i DM sayfa düzenine, `#notification-info`/`#user-profile-dock`/`#footer-actions` kuralları footer sözleşmesine taşınır).
- `Main\Explore\Explore.Deal.css` ve `#ozellikler[data-deal]` kaldırılır.
- `Main\Explore\Explore.Index.css` yalnızca landing düzenine indirgenir; `.em-*` tanımları globalden gelir.
- `Main\Hero\Hero.css` hero düzenine indirgenir; `--em-amber`, `--ink`, tanımsız `--dur-slow` yok.
- `Main\Main.css`, `UIVisible\Page.css`, `UIVisible\Permission.css`, `Components\bam.css`, `Components\book.css`, `Components\context-menu.css`, `Components\DocumenterAlert.css`, `Components\loading-box.css`, `Components\tab-panel.css` global bileşen sözleşmesiyle birleştirilir; kalan her dosyanın tek sorumluluğu belgelenir.
- `!\Standart.css` içindeki KRAFT/FORUM katmanlarından yalnızca hâlâ kullanılan öznitelik seçicileri geçiş süresince kalır; sayfa göçleri tamamlandıkça bölümler silinir. `body button` amber dolgu kuralı kaldırılır.
- Git geçmişindeki kullanılmayan ölü dosyalar referans verilmeden önce `git grep` ile doğrulanır; belgeye yeni dosya eklenmez.

---

## 12. Yasak desenler ve kod inceleme kuralları

### 12.1 CSS yasakları

- **Çıplak renk yasak:** `#hex`, `rgb()`, `rgba()`, `hsl()` yalnızca token tanım bloklarında, QR kodunda (`#FFFFFF`/`#000000`) ve üçüncü taraf marka logolarında. Bileşen/sayfa CSS'inde `var(--token)` veya `color-mix(in srgb, var(--token) N%, transparent)` kullanılır.
- **`var(--primary)` / `--primary-text` / `--ink` / `--color` / `--light` / `--primary-outline` / `--secondary` yeni kodda yasak.** Geçiş köprüsü (2.5) dışında kalan kullanım bulunmamalıdır. `--lp-*`, `--deal-*`, `--lp-rose`, `--em-amber` gibi sayfa/dekor değişkenleri yasak.
- **Gradient ve glass:** Kart, panel, sidebar, header, footer, buton ve modal içeriğinde `linear-gradient`/`radial-gradient`/`conic-gradient` yok. `backdrop-filter` yalnızca modal/menü arkasındaki katmanda `blur(4px)` sınırıyla; `saturate()`/`blur(18–20px)` yok.
- **Genel etiket seçicileri:** `body button`, `button { ... }` gibi tüm butonlara görünüm veren kural yok; `body .em-*` zorlayıcı sarmalayıcılar bırakılmaz. Bileşen görünümü sınıfla seçilir.
- **`!important` yasak** (üçüncü taraf/erişilebilirlik zorunluluğu istisnası yorumla gerekçelendirilir). Inline `style=""` görsel stiller yasak; yalnızca JS'in hesapladığı `--x`/`order` gibi işlevsel değişkenler ve `hidden` için sınıf kullanılır.
- **Tek seferlik sihirli değerler:** Radius, gölge, boşluk, süre, `z-index`, `em` tabanlı `3.5em/20em`, `1.25rem`, `#8882` gibi değerler token dışı yazılmaz. Breakpoint'ler yalnızca 600/768/1024/1280 (JS mobil 600).
- **`text-transform: uppercase`** Türkçe metinlerde yasak (İ/ı sorunu ve bağırma efekti). İngilizce kısa teknik etiket gerekirse `lang="en"`.
- **Hareket:** Sonsuz animasyon, pulse, zıplayan `scale(.94)`, `width/height/top/left` animasyonu (drawer hariç), 320ms üstü geçiş yok. Her animasyon `prefers-reduced-motion` bloğuna uyar.
- **Skeleton/loading:** `linear-gradient(... var(--primary) ...)` yok; shimmer `prefers-reduced-motion: reduce` altında durur.

### 12.2 HTML ve JavaScript yasakları

- `div`/`span` üzerine tek başına `onclick`; gerçek `<button>`/`<a>` veya tam klavye/rol desteği olmadan tıklanabilir öğe yok.
- Etiketsiz `input/select/textarea`; placeholder'ı etiket yerine kullanmak; `aria-label`'ı gizli input'a eklemek; `label for` ile olmayan id eşleşmesi.
- `aria-label`'sız ikon-only düğme; dekoratif ikonda `aria-hidden` eksikliği; `alt`'sız bilgi taşıyan görsel; `src=""`; `onerror` olmadan kırık görsel; `target="_blank"` yanında `rel="noopener noreferrer"` eksikliği.
- `documenter-icon` — yeni kullanım kesinlikle yasak; kalan kullanımlar `em-icon` + sprite'a çevrilir. Emoji'nin sistem ikonu yerine kullanılması yasak.
- `role="tablist"`/`role="tab"` yalnızca gerçek sekme davranışı (ok tuşları, `aria-selected`, `aria-controls`, panel `role="tabpanel"`) varsa; salt bağlantı gezinmesi `<nav>` + `aria-current="page"` olur.
- Çoğaltılmış `id` (`context-menu-member` gibi); aynı id'yi üreten döngü; geçersiz `aria-controls`/`aria-describedby` hedefi; pozitif `tabindex` (`tabindex="1"`); odak tuzağı olmayan modal; ESC'siz menü/modal; odağı iade etmeyen kapatma.
- `outline: none` / `outline: 0` tek başına; `:focus-visible`'ı kaldıran reset.
- Yalnızca renkle anlam aktarma (hata, seçili, canlı, doğrulanmış, okunmamış, çevrimiçi).
- Çalışma zamanında HTML dizesine güvenilmeyen kullanıcı verisini kaçışsız eklemek; `innerHTML` ile kullanıcı adı/açıklama basmak (mevcut metin kaçış yardımcıları varsa onlar kullanılır). *(Kod incelemesinde güvenlik açısından işaretlenir.)*
- `alert()`/`confirm()`/`prompt()` yerine mevcut modal/`documenter.alert` bileşenleri kullanılır.
- Yeni bağımlılık, framework, CSS kütüphanesi, ikon paketi veya derleme adımı eklenmez. Vanilla HTML/CSS/JS + rendex + Go korunur.
- Derleme çıktısı (`frontend/build/`, `backend/public/_styles.css` vb.) elle düzenlenmez; kaynak değişir, yeniden derlenir.

### 12.3 İçerik ve üslup yasakları

- Sahte ürün mockup'ı, sahte sohbet/çevrimiçi kullanıcı, sahte istatistik, "Test"/"User"/lorem, işlenmemiş `{{...}}`/`$src`, yarım çeviri, yapay aciliyet ("Son 2 dakika!"), abartılı ünlem ve kanıtsız üstünlük iddiası.
- Ürün arayüzünde "sunucu" (topluluk yerine), "DM", "app" (uygulama yerine) gibi tutarsız terimler; "engelli kullanıcı" gibi kişiyi durumla tanımlayan ifadeler; suçlayıcı hata metni ("Hatalı giriş!", "Yanlış yaptınız").
- Yardımcı metinlerde `...` yerine `…`, düz tırnak yerine bağlama uygun Türkçe yazım; `tr-TR` dışı tarih/sayı biçimi.
- `text-transform: uppercase` ile Türkçe başlık, buton veya etiket bağırmak.
- `styled`/`em-theme`/`assets/tokens.css` gibi bu kod tabanında olmayan dosyalara referans veren yorum veya belge satırları.

### 12.4 Kod inceleme ve kabul kontrol listesi

Her sayfa/PR için işaretlenir:

- [ ] Değişen görsel değerler token'dan geliyor; yeni hardcoded hex/rgb/radius/gölge/z-index yok.
- [ ] `var(--primary)`, `--light`, `documenter-icon`, sayfa içi `<style>` kopyası eklenmedi; varsa temizlendi.
- [ ] `.em-*` bileşeni global `!\Standart.css` içindeki sözleşmeye uyuyor; sayfaya özel kural yalnızca düzen.
- [ ] Üç tema (dark/light/contrast) ve 320/360/600/768/1024/1280/1440 px'te kontrol edildi; yatay taşma yok.
- [ ] Klavye ile tüm akış tamamlandı; odak görünür; modal/menüda odak tuzağı + ESC + iade.
- [ ] Etiketli formlar, `aria-invalid`/`aria-describedby`, canlı bölge duyuruları, tekil id'ler.
- [ ] Dokunma hedefleri ≥ 44×44; ikon-only düğmelerde `aria-label`; bilgi taşıyan görselde anlamlı `alt`.
- [ ] Kontrast oranları 3.3 tablosuna uygun; yeni renk çiftleri hesaplandı; solid `--success`/`--warning` üzerine metin yok.
- [ ] `prefers-reduced-motion` ve `forced-colors` davranışı kontrol edildi.
- [ ] Metinler Türkçe terim sözlüğüne ve sese uygun; sahte mockup/placeholder yok.
- [ ] `role="tablist"` yalnızca gerçek sekme davranışıyla; bağlantı gezinmesi `nav` + `aria-current`.
- [ ] Yalnızca `ajan/duzeltmeler` dalında değişiklik; `main`, `tasarim-gecisi`, `bizim` dallarına dokunulmadı; geçici dosyalar `D:\tmp` altında.

---

## 13. Uygulama sırası, dosya haritası ve doğrulama

### 13.1 Aşamalar

Her aşama ayrı commit/PR olabilir; sıra bağımlılıklara göre korunur. Aşama bitmeden sonraki sayfa grubuna geçilmez.

| Aşama | Kapsam | Ana işler | Çıkış kriteri |
|---|---|---|---|
| **0 — Belge ve taban** | `DESIGN.md` | Bu belgenin onayı; kapsam, anti-pattern ve kabul kriterleri | Belge tek doğruluk kaynağı; eski `DESIGN.md`/`DESIGN-1.md` iddiaları geçersiz |
| **1 — Token ve temalar** | `!\Standart.css`, `!\theme.css`, `!\Scrollbar.css`, `!\menu.css`, `!\markdown.css`, `icons/ui/icons.css`, `index.go.html` (tema kısmı) | 3.2/3.3 tokenları, yeni `--accent-text`/`*-text`/`--border-input`/`--focus-ring`/`--scrim`/`--on-danger`; `--text-muted` opak; `--primary` köprüsü; `icons.css` sabit renk temizliği; tema uygulama sözleşmesi; QR istisnası notu | Üç tema tokenları tam; kontrast tablosu doğrulandı; `icons.css` renk sabiti yok |
| **2 — Global bileşen katmanı** | `!\Standart.css` EM DESIGN SYSTEM, `Forms/*.css`, `Components/*.css` | `.em-btn*`, `.em-field`, `.em-card/panel/app-card/server-card/grup-karti/sunucu-satiri`, `.em-avatar`, `.em-badge`, `.em-empty`, `.em-icon*`, `.em-tabs`, `.em-toast`; `body button` amber dolgu kaldırma; `[button]` nötr geçiş; `documenter-icon` → `em-icon` geçiş aracı/elle eşleme (`ICON-MAP.md` + sprite doğrulaması) | Bileşenler tek yerde; `em-*` sayfa kopyaları silinmeye hazır; `documenter-icon` kalan sayısı 0'a yakın |
| **3 — Kabuk ve yerleşim** | `!\Layout.css`, `!\INDEX\index.go.html`, `App.html`, `Base.html`, `Footer/*.html` | 56/56/64/280/44 ölçüleri; 600/768/1024/1280 breakpoint; inline 991px override ve dock hilelerinin kaldırılması; footer tek çubuk; drawer klavye/odak davranışı; skip-link; font yükleme | Kabuk üç temada; 320–1440 taşma yok; header/footer/rail/sidebar ölçüleri doğru |
| **4 — Landing, auth, 404** | `Main/Explore/*`, `Main/Hero/*`, `Main/NotFound/*`, `Components.Landing.*` | Mockup ve deal efektlerinin kaldırılması; sakin hero + tek CTA; auth formu; keşfet paneli | Landing hedefi karşılanıyor; auth klavyeyle tamamlanır |
| **5 — Ayarlar, kullanıcı menüsü, modallar** | `Header/ContextMenuUserProfile/*`, `Main/User.Menu/*`, `Forms/Modal*`, `Question`, `Login*`, `DocumenterAlert.css` | Ayarlar iki sütun; etiketli formlar; tema radyo grubu; modal/soru/toast; QR istisnası; kullanıcı menüsü konsolidasyonu | Etiketsiz input yok; modal erişilebilir; `documenter-icon` yok |
| **6 — Akış, DM ve topluluk navigasyonu** | `Main/Channel.Home/*`, `Main/Message.Home/*`, `Main/Group.Home/*`, `LeftRightMenu/*` | `.post` satırı, composer, DM iki panel, grup kartı, sol/sağ menü satırları, toggle düğmeleri, id teklileştirme | Kanal/DM/topluluk klavye ve 320px kabulü |
| **7 — Profil ve kalan parçalar** | `Main/User.Home/*`, `Basic/*`, `Footer/*`, `Market/*` (rota düzeltmesi sonrası) | Profil başlığı, sosyal linkler, footer panelleri, arama/widget, Market kartları ve detay/yayıncı formları | 11.7, 11.10, 11.3 kabulü; Market 404 yok |
| **8 — Temizlik ve doğrulama** | Silinen/boşaltılan CSS dosyaları, tüm rendex şablonları | KRAFT/FORUM eski seçicilerinin kalanı; `--primary`/`--light`/`--ink` sıfır taraması; `Design.css`, `Explore.Deal.css` kaldırma; canlı test | `git grep` taramaları temiz; tüm sayfalar üç temada ve klavyeyle test edildi; derleme çıktıları güncel |

**Not:** Market rotası (`/-tr/~market/` 404) backend işi gerektirir; tasarım aşamalarından bağımsız olarak Aşama 7'den önce çözülmelidir. `docs/PROJECT-STATE.md` ve `docs/engelsiz-meydan-guncel-mimari.md` bu belgenin dayanağı değildir; çelişen satırlar güncellenmedikçe yok sayılır.

### 13.2 Dosya haritası

| Yol (göreli `sites/app.topluyo.com/`) | Rol | Hedef işlem |
|---|---|---|
| `frontend/rendex/!\Standart.css` | L0 tokenları + L3 global bileşenler | Yeni tokenlar, EM DESIGN SYSTEM bölümü, `--primary` köprüsü, eski bileşen bölümlerinin tasfiyesi |
| `frontend/rendex/!\Layout.css` | Kabuk ve responsive | 56/56/64/280/44; 600/768/1024/1280; `.groups/.left-menu/.right-menu/.content` |
| `frontend/rendex/!\INDEX\index.go.html` | Kabuk DOM + tema onload | Inline CSS/`@import`/`--primary` temizliği; `<link>` font; yapı ve id'ler korunumu |
| `frontend/rendex/!\theme.css` | Eski tema | Glow kaldırma; `--back` tanımı; tokenlara bağlama |
| `frontend/rendex/!\Scrollbar.css`, `!\menu.css`, `!\markdown.css`, `!\favicon.css` | Temel öğeler | Eski token → yeni token; markdown `strong` `--text`, link `--accent-text` |
| `backend/public/icons/ui/icons.css` (+ `frontend/build/icons/ui/` aynası) | İkon sınıfı | Sabit renk temizliği; `.em-icon` boyut/hizalama; tema renkleri token |
| `backend/public/icons/ui/sprite.svg` | İkon sprite | Yeni ikon yalnızca gerçek ihtiyaçta; kullanılan `#i-*` adları doğrulanır |
| `frontend/rendex/Main/Explore/Explore.Index.html` (içindeki `Components.Landing.*` dahil), `Main/Explore/Explore.Index.css`, `Main/Hero/*`, `Main/NotFound/NotFound.html` | Landing/auth/404 | Mockup, `lp-*`/`la-*` inline CSS ve deal efektlerinin tasfiyesi; gerçek butonlar ve odak yönetimi |
| `frontend/rendex/Market/*` | Market listesi/detay/yayıncı | `.em-tabs` nav'a dönüşümü, kart/detay/form sözleşmesi |
| `frontend/rendex/Main/Channel.Home/*` | Akış/composer | `.post`, `em-composer`, mention helper, bağlam menüsü |
| `frontend/rendex/Main/Message.Home/*`, `Footer/Messages/Footer.Message.Panel.html` | DM | İki panel düzeni, mesaj balonları, composer |
| `frontend/rendex/Main/Group.Home/*`, `LeftRightMenu/**` | Topluluk ve menüler | Grup kartı, satırlar, toggle düğmeleri, palette temizliği |
| `frontend/rendex/Main/User.Home/*`, `Main/User.Menu/*`, `Header/ContextMenuUserProfile/*` | Profil/ayarlar/kullanıcı menüsü | Başlık, formlar, tablist, tema grubu, QR |
| `frontend/rendex/Forms/*`, `Header/Login/*` | Modal/soru/form/toast/login | Global sözleşme, `documenter-icon` → `em-icon` |
| `frontend/rendex/Footer/*`, `Basic/*`, `Groups/*` | Footer panelleri, arama, widget, rozetler | `[book]` panelleri, ortak satır/badge/avatar |
| `frontend/rendex/Main/Design/Design.css`, `Main/Explore/Explore.Deal.css` | Kopya/ölü stiller | Boşaltılıp kaldırılır |
| `frontend/rendex.php` | Derleyici | Yeni global CSS dosyası eklenirse `cssFirst` listesine eklenir (tercih: eklenmez, her şey `!\Standart.css`) |
| `frontend/build/*` | Derleme çıktıları | Elle düzenlenmez; `php frontend\rendex.php` üretir |
| `backend/public/_styles.css`, `_scripts.js`, `_views.js`, `_documenter.js` | Çalışan istemci varlıkları | Derleme sonrası kopya; güncel tutulur |
| `backend/rendex/views.go` | Go görünümleri | `frontend/build/views.go` kopyası |
| `docs/ui-scan-report.md` | Test bulguları | Düzeltmeler ilerledikçe referans; eski belgeler dayanak değil |
| `engelsizmeydan-ikonlar/ui-icons/ICON-MAP.md` | İkon eşlemesi | `documenter-icon` → `em-icon` ad doğrulaması |

### 13.3 Derleme, kopyalama ve çalıştırma

Çalışma dizini `D:\crty-topluyo`; yalnızca `ajan/duzeltmeler` dalı. Derleme/doğrulama yalnızca docs dışı (CSS/HTML/JS/Go) değişikliklerde yapılır.

```powershell
# 1) rendex derlemesi (CSS/JS/views üretir)
Set-Location D:\crty-topluyo\sites\app.topluyo.com
php frontend\rendex.php

# 2) derleme çıktılarını çalışma dizinine kopyala
Copy-Item frontend\build\_styles.css, frontend\build\_scripts.js, frontend\build\_views.js, frontend\build\_documenter.js backend\public\ -Force
Copy-Item frontend\build\views.go backend\rendex\views.go -Force
# icons.css değiştiyse aynasını da güncelle:
Copy-Item frontend\build\icons\ui\icons.css backend\public\icons\ui\icons.css -Force

# 3) Go derlemesi
Set-Location D:\crty-topluyo\sites\app.topluyo.com\backend
& 'D:\programs\go\bin\go.exe' build -o 'D:\crty-topluyo\.bin\app.exe' .

# 4) yığını yeniden başlat (portlar 3001, 3021, 3031, 3041, 3051, 3061, 30301, 8080)
Set-Location D:\crty-topluyo
$env:SERVER_NO_TUNNEL = '1'; $env:SERVER_NO_BROWSER = '1'
pwsh -NoProfile -File .\server.ps1
```

- `server.ps1` / `guncelle.ps1` dallar arasında geçiş yapmaz; yine de komut öncesi `git branch --show-current` çıktısının `ajan/duzeltmeler` olduğu doğrulanır.
- Geçici dosyalar yalnızca `D:\tmp` altında; C: sürücüsüne yazılmaz.
- Tarayıcı testleri `http://127.0.0.1:8080/` üzerinde yapılır; tema `localStorage._theme` ve HTML `data-theme` üzerinden değiştirilir.

### 13.4 Doğrulama komutları ve taramalar

```powershell
Set-Location D:\crty-topluyo\sites\app.topluyo.com\frontend\rendex

# Eski token ve ikon kalıntıları (hedef: 0 istisna dışında)
git grep -n -E "var\(--(primary|primary-text|light|ink|color|secondary)\)|documenter-icon|--lp-|--deal-" -- . ":(exclude)!Standart.css"

# Yeni hardcoded renk avı (token dosyası ve izinli istisnalar hariç)
git grep -n -E "#[0-9a-fA-F]{3,8}\b|rgba?\(" -- "*.html" "*.css" ":(exclude)!Standart.css"

# documenter-icon kalanı (tüm depo)
git grep -n "documenter-icon" -- .

# Tema ve token tutarlılığı
git grep -n -E "data-theme|theme-dark|theme-light|theme-contrast|localStorage\._theme" -- "!INDEX/index.go.html" "Header/ContextMenuUserProfile" "!.Standart.css"

# İkon sprite adı doğrulaması (örnek)
Select-String -Path "D:\crty-topluyo\engelsizmeydan-ikonlar\ui-icons\sprite.svg" -Pattern 'id="i-ellipsis"|id="i-x"|id="i-plus"|id="i-mail"|id="i-qr-code"|id="i-log-out"'
```

Tarama çıktıları raporda gerekçesiyle istisna listelenmedikçe boş olmalıdır. `git grep` Türkçe karakterli dosyalarda UTF-8 aramak için `git -c core.quotepath=false` ile çalıştırılabilir. Derleme sonrası `frontend\build\_styles.css` içindeki token blokları ve `_views.js` içindeki yeni sınıfların üretildiği doğrulanır.

### 13.5 Nihai kabul kriterleri

**Tasarım ve token**

- Üç tema (koyu, açık, yüksek kontrast) tüm sayfalarda eksiksiz; `--text-muted` ve `--text-faint` dahil metinlerin en düşük kontrastı ≥ 4.5:1; kenarlık/ikon/odak ≥ 3:1.
- `--primary`, `--light`, `--ink`, `--color`, `--lp-*`, `--deal-*` gibi eski/dekor tokenlar sıfırlanmış; `icons.css` sabit renk içermiyor.
- `!Standart.css` dışında global bileşen tanımı yok; sayfa CSS'leri yalnızca düzen; inline `<style>`/`style` görsel kopya yok.
- Tipografi ölçeği (display 56→32, headline 32/24, title 20/16, body 16/14, label 14/12) ve Space Grotesk/Nunito yüklemesi tek kaynaktan; Türkçe uppercase yok.
- Boşluk 4px ölçeği, radius xs/sm/md/lg/pill, gölge yalnızca yüzen katmanlarda, blur yalnızca modal arka planı, hareket 120/150/220/320ms ve reduced-motion uyumlu.

**Kabuk ve bileşenler**

- Header/footer 56px, rail 64px, paneller 280px; hedefler ≥ 44×44; 320/360/600/768/1024/1280/1440px'te yatay taşma yok.
- `.groups`, `.left-menu`, `.right-menu`, `.content`, `.open-left-menu`, `.open-right-menu` sınıf adları ve JS `isMobile` 600 eşiği korunmuş; 600/768/1024/1280 breakpoint dışı sihirli eşik yok.
- Bir ekranda tek `.em-btn--primary`; `body button` amber dolgusu yok; tehlike solid yalnız onay düğmesinde `--on-danger`.
- `.em-card`, `.em-panel`, `.em-app-card`, `.em-server-card`, `.em-grup-karti`, `.em-sunucu-satiri`, `.em-field`, `.em-tabs`, `.em-avatar`, `.em-empty`, `.em-toast`, `.post`, composer, `.context-menu*`, `[book]`, `.topluyo-modal*` sözleşmeleri uygulanmış.
- `documenter-icon` tüm kodda 0; tüm `#i-*` adları sprite'ta mevcut.

**Erişilebilirlik ve içerik**

- Klavye ile tüm akışlar tamamlanır; görünür odak; modal/menüda odak tuzağı, ESC, odak iadesi; drawer erişilebilir.
- Form alanlarının tamamı etiketli; hatalar `aria-invalid`/`aria-describedby`/`role="alert"` ile; canlı bölgeler doğru kullanılmış; id'ler tekil.
- Yalnızca renkle anlam yok; zorunlu işaretler, durum etiketleri, doğrulama/canlı yayın metinli.
- 200% zoom ve metin büyütmede kullanılabilir; `prefers-reduced-motion` ve `forced-colors` bozulmadan çalışır.
- Türkçe terim sözlüğü ("topluluk", "kanal", "gönderi", "özel mesaj", "uygulama") tüm arayüzde uygulanmış; hata/boş/yükleniyor metinleri 9. bölüme uygun.
- Landing'de sahte mockup/3D/gradient yok; gerçek ürün görseli veya sade boşluk kullanılmış; 404 ve Market 404 sorunu kapanmış; tüm sayfalar derlenmiş çıktılarla çalışır durumda.

**Süreç**

- Belge ve uygulama değişiklikleri yalnızca `ajan/duzeltmeler` dalında; yerel `main`, `tasarim-gecisi`, `bizim` dalları değişmemiş; geçici dosyalar `D:\tmp` altında.
- Bu belge her sayfa güncellemesinde PR/commit açıklamasında referans alınır; kabul kriterlerinden sapma varsa gerekçesi yazılır.

