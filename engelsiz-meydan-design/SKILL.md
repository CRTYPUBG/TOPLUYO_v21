---
name: engelsiz-meydan-design
description: Engelsiz Meydan (Topluyo tabanlı sosyal platform) için eksiksiz tasarım sistemi ve arayüz kuralları; renk/tema belirteçleri, bileşen CSS'i, 702 ikonluk sprite, marka ve uygulama ikonları, hero, sayfa şablonları, erişilebilirlik ve Türkçe içerik kuralları. Engelsiz Meydan veya Topluyo için herhangi bir arayüz, sayfa, bileşen, menü, pencere, ayarlar ekranı, landing, giriş, DM, profil, market, ikon, logo, favicon, uygulama ikonu, tema, renk, tipografi, mobil/duyarlı düzen, erişilebilirlik ya da tasarım, DESIGN.md, UI ve UX ile ilgili her işte, kullanıcı açıkça istemese bile bu skill'i kullan. (English) Use for any UI, page, component, icon, theme, styling, accessibility review or design question in the Engelsiz Meydan / Topluyo codebase (vanilla HTML/CSS/JS + Go, NOT React/Tailwind).
---

# Engelsiz Meydan tasarım sistemi

Bu skill tasarımın **tek kaynağıdır**. Arayüzle ilgili her işte önce buradaki belirteçleri, bileşenleri ve sayfa şablonlarını kullan; yeni renk, ölçü, ikon ya da desen icat etme. Böylece her sayfa aynı görünür, üç temada (koyu, açık, yüksek karşıtlık) kırılmaz ve erişilebilirlik güvence altında kalır. Ürünün adı "Engelsiz"; erişilebilirlik bir özellik değil, markanın kendisidir.

## Yığın (önemli)
Frontend **düz HTML/CSS/JS** parçalarıdır (`php frontend/rendex.php` ile birleşir), backend Go. React/Tailwind/shadcn **yoktur**; eski "shadcn animated-hero" belgesi geçersiz. Bileşen yazarken vanilla yaz ve `em-` ön ekli sınıfları kullan.

## Çalışma akışı
1. **Ne yapılıyor?** Sayfa mı, bileşen mi, ikon mu, inceleme mi? İlgili referansı oku (aşağıdaki tablo). Yeni sayfa yazıyorsan önce `assets/examples/<benzer-sayfa>.html` dosyasını aç ve aynı iskeleti kullan.
2. **Belirteçler.** `assets/tokens.css` + `assets/components.css` + `assets/js/ui.js` sayfaya bağlanır. Renk, boşluk, köşe, gölge, z-index, süre için `var(--em-*)` kullan; ham hex, ham `z-index`, ham px renk/boyut yazma.
3. **Bileşenler.** Varolan `em-` bileşenini kullan (düğme, alan, menü, pencere, sekme, gönderi, liste, kart…). Yoksa en yakın bileşenin kurallarını genişlet, aynı belirteçlerle yaz, `components.css`'e ekle.
4. **İkonlar.** Yalnızca `assets/icons/sprite.svg` (`#i-<ad>`); hangi yerde hangisi `assets/icons/ICON-MAP.md`'de. Başka ikon seti karıştırma.
5. **Metin.** Türkçe, "sen" hitabı, fiille başlayan düğmeler (`references/content-voice.md`). `undefined`/`null` ekrana basma; yükleniyor, boş ve hata durumlarını tasarla.
6. **Erişilebilirlik.** Klavye, odak, ARIA, kontrast, hareket azaltma, 44 px hedef (`references/accessibility.md`).
7. **Doğrula.** Bitirmeden çalıştır, çıktıyı gerçekten kontrol et:
   - `python3 scripts/lint_design.py <dosya-veya-klasör>` (alt metin, etiket, ham renk, odak, başka ikon seti)
   - `python3 scripts/check_contrast.py` (yeni renk eklediysen; üç tema WCAG AA)
   - 360 / 390 / 768 / 1280 px'te ve üç temada gözle bak; yatay taşma olmamalı.

## Referans haritası (ihtiyaç olunca oku)
| Dosya | Ne zaman |
|---|---|
| `references/foundations.md` | Renk rolleri, tema, tipografi, boşluk/köşe/gölge/katman, yerleşim ölçüleri, kesme noktaları, hareket |
| `references/components.md` | Herhangi bir bileşenin sınıfları, durumları, ARIA sözleşmesi |
| `references/pages.md` | Landing, giriş/kayıt, kod doğrulama, kanal, DM, profil, keşfet, market, ayarlar, kullanıcı menüsü, boş/hata/404/bakım, bildirim/arama |
| `references/accessibility.md` | Çıkış kontrol listesi; her yeni ekranda |
| `references/content-voice.md` | Metin yazarken, hata/boş durum mesajları |
| `references/icons-and-brand.md` | İkon seçimi, logo, favicon, Android/iOS/masaüstü uygulama ikonları |
| `references/integration.md` | Projeye yerleştirme, derleme kuralları, açık sorular |

`assets/`: `tokens.css`, `components.css`, `js/ui.js`, `hero/`, `icons/` (sprite, json, harita), `brand/` (logo, favicon, market, turbo, avatar), `examples/` (13 çalışan sayfa).
`scripts/`: `check_contrast.py`, `lint_design.py`, `build_examples.py`, `build_brand_icons.py`.

## Değişmez kurallar (nedenleriyle)
- **Amber tek vurgudur.** Sayfada tek birincil (`em-btn--primary`) eylem olur; her şey amber olursa hiçbiri öne çıkmaz. Amber *yazı* için `--em-accent-text`, amber *zemin* üstü yazı için `--em-on-amber`.
- **Avatar ve marka ikonu yuvarlak köşeli kare (%25)**, daire değil.
- **Kontrast:** metin ≥ 4.5:1, bileşen/ikon/form kenarı ≥ 3:1. Soluk metin `--em-text-muted` (eski `#86837E` kartta 4.1:1 idi), tehlike metni `--em-danger-text`.
- **Odak halkasını asla kaldırma** (`outline:none` yasak); pencere/menü ESC ile kapanır ve odağı açana geri verir.
- **Yalnızca ikonlu düğmeye `aria-label`**, anlamlı görsele `alt`, süs ikonuna `aria-hidden`.
- **Grid çocuklarında `minmax(0,1fr)`**; aksi hâlde içerik kapsayıcıyı taşırır (mobilde en sık hata).
- **Anlam yalnızca renkle verilmez** (tehlike = kırmızı + ikon + metin).
- **Hareket:** yalnızca `transform`/`opacity`; `prefers-reduced-motion` altında kapanır; otomatik hareket durdurulabilir.
- Yeni renk üç temada da tanımlanır. Derleme çıktısı `frontend/build/` ve `backend/public/` altında birebir aynı olur.

## Bilinmeyenler (uydurma, doğrula)
Gövde fontunun gerçek adı (Nunito mu?), köşe/gölge değerlerinin koddaki karşılığı, Turbo ikonunun mevcut tasarımı, `rendex.php` birleştirme sırası. `references/integration.md` → "Açık sorular". Emin olmadığın değeri tahmin etmek yerine kodu oku ve kullanıcıya söyle.

## Tasarım dosyasını güncel tutma
Belirteç veya bileşen değişince: `python3 scripts/build_examples.py` (örnekleri yeniler) → lint → kontrast → gözle kontrol. Marka ikonu değişince: `assets/brand/logo.svg`'i düzenle, `python3 scripts/build_brand_icons.py <çıktı>` ile tüm platform ikonlarını yeniden üret (elle PNG düzenleme).