> **ARŞİV NOTU (2026-12-23):** Bu rapor 2026-12-19 tarihli anlık bir taramadır; sonraki
> düzeltmeler nedeniyle güncel durumu yansıtmaz (ör. `/-tr/~market/` artık HTTP 404 değil).
> Tarihsel kayıt olarak korunuyor. Güncel hata takibi `docs/UI-BUGS.md` üzerinden yürür.
> Ekran görüntüleri `docs/ui-scan/` altında, görsel HTML sürümü `docs/ui-scan-report.html`.

# Engelsiz Meydan - Derin Arayüz Tarama Raporu

Tarih: 2026-12-19 · Ortam: yerel yığın (`http://127.0.0.1:8080`) · Tarayıcı: Chromium (Playwright)
Kapsam: 9 görünüm, her biri tam yüklenme beklenerek incelendi:
tanıtım, giriş sayfası, sunucular paneli, ana sayfa (girişli), profil, grup, market, ayarlar modalı, kullanıcı popup'ı.
Duyarlılık: profil sayfası 360 / 768 / 1280'de ayrıca kontrol edildi (yatay taşma yok).

Yöntem: `networkidle` + açılış animasyonunun bitmesi beklenip DOM denetimi çalıştırıldı:
çift id · işlenmemiş bağlama öznitelikleri (`$src`, `$html`...) · görsel (alt / boş / kırık / ham `cdn::`) ·
erişilebilir adsız ikon butonları · etiketsiz form alanları · `javascript:` linkleri · gizli ama odaklanabilir öğeler ·
sıfır boyutlu etkileşim · yaklaşık kontrast (WCAG AA tabanı: 3.0) · yatay taşma · metin artefaktları ·
`<head>` meta seti · ikon seti durumu (`em-icon` vs eski `documenter-icon`).
Ekran görüntüleri: `docs/ui-scan/`.

---

## Genel özet

| Önem | Bulgu | Etkilenen sayfa |
|---|---|---|
| Kritik | Market sayfası **HTTP 404** (`/-tr/~market/`) | market |
| Yüksek | Ham `cdn::/` değeri img src'de (`ERR_UNKNOWN_URL_SCHEME`) | profil, popup |
| Yüksek | Dış alan adına giden **3 kırık görsel** (`api.topluyo.com/app/icon/...`, `ERR_NAME_NOT_RESOLVED`) | grup |
| Yüksek | Boş `src` ile bağlanan img'ler (`$src="#member.image"`, `$src="group.image"`) | tümü (2-4) |
| Yüksek | Aynı sayfada **3×** `context-menu-member` id'si | tümü |
| Orta | Gerçek metinlerde düşük kontrast: "Cihaz Bağla" (1.1), "Ana Sayfayı Düzenle" (1.7) | profil, grup |
| Orta | `alt`'sız görseller | tümü (5-11) |
| Orta | `aria-label`'sız ikon butonları | tümü (3-6) |
| Orta | Etiketsiz form alanları | ayarlar (22), tanıtım/popup (6) |
| Orta | İşlenmemiş bağlama öznitelikleri DOM'da kalıyor (`$src`, `$html`...) | grup (168), ayarlar (42), tümü (31-38) |
| Düşük | `javascript:void(0)` linkleri (Hero) | tümü (3) |
| Düşük | Eski ikon seti (`documenter-icon`) | grup 118 / market 71 / ayarlar 62 / diğer 41-47 |
| Bilgi | crty SDK `403` (`app.dynamic.crty-dev.com/api/collect`) | her sayfa (üçüncü taraf) |

`<head>` meta seti (lang, title, description, viewport, manifest, theme-color, og:image) **her sayfada tam**.
Yatay taşma hiçbir sayfa/genişlikte saptanmadı.

> Not: "işlenmemiş bağlama" bulgusu işlevsel bir bozukluk değil - bu öznitelikler (`$src` gibi) DOM'da kalıyor
> ama değerleri çalışıyor. Yine de DOM analizi yapan bir AI/denetleyici için gürültü; ileride temizlenebilir.

---

## Sayfa bazlı tam detaylar

### 1. Tanıtım (`/`) - misafir
| Ölçüt | Değer |
|---|---|
| İşlenmemiş bağlama | 38 |
| img alt eksik / boş src | 6 / 2 |
| Erişilebilir adsız buton | 3 |
| `javascript:` link | 3 |
| Sıfır boyutlu etkileşim | 16 |
| Düşük kontrast | 31 adet (örnek: mockup baloncuğu, 1.1 - dekoratif) |
| Etiketsiz input | 6 |
| İkon seti | em-icon 25 · eski 46 · icons.css yüklü |
| Konsol | yalnızca crty SDK 403 |

### 2. Giriş sayfası - misafir
Tanıtımla aynı küme; sıfır boyutlu etkileşim 21. Form inputları (`name`, `nick`, `verify_code`) `<label>` dışında.

### 3. Sunucular paneli - misafir
İşlenmemiş bağlama 38 · alt eksik 8 · boş src 2 · adsız buton 3 · `javascript:` 3 · sıfır boyut 15 · ikon: 25/47.
Konsol: crty 403 + bir kez `ERR_UNKNOWN_URL_SCHEME` (panel açılırken üye görseli).

### 4. Ana sayfa - girişli
İşlenmemiş bağlama 38 · alt eksik 8 · boş src 2 · adsız buton 3 · `javascript:` 3 · sıfır boyut 23 · etiketsiz 6 ·
ikon: 25/46. Düşük kontrast 31 (1.1 - mockup metinleri).

### 5. Profil sayfası (`@u710aa8dff81d6cd9`)
İşlenmemiş bağlama 31 · alt eksik 7 · boş src 2 · adsız buton 4 · sıfır boyut 2 · etiketsiz 1 · ikon: 29/41.
Konsol: `ERR_UNKNOWN_URL_SCHEME` (ham `cdn::` src) + crty 403.
Düşük kontrast: "Cihaz Bağla" (1.1) - gerçek menü metni.

### 6. Grup sayfası (`/1b0d168b...`)
İşlenmemiş bağlama **168** · alt eksik 11 · boş src 4 · **kırık görsel 3** (`api.topluyo.com/app/icon/143`) ·
adsız buton 4 · sıfır boyut 17 · etiketsiz 1 · ikon: 25/**118**.
Konsol: `ERR_NAME_NOT_RESOLVED` + crty 403.
Düşük kontrast: "Ana Sayfayı Düzenle" (1.7) - gerçek buton.

### 7. Market (`/-tr/~market/`)
**HTTP 404** - rota backend'de yok. Sayfa kabuğu çiziliyor: işlenmemiş bağlama 32 · alt eksik 5 · ikon 25/71.

### 8. Ayarlar modalı
İşlenmemiş bağlama 42 · alt eksik 10 · boş src 2 · adsız buton 5 · `javascript:` 3 · sıfır boyut **45** ·
**etiketsiz input 22** · ikon 35/62. Düşük kontrast 31 (1.1 - mockup).

### 9. Kullanıcı popup'ı
İşlenmemiş bağlama 38 · alt eksik 9 · boş src 2 · adsız buton 4 · `javascript:` 3 · sıfır boyut 23 · etiketsiz 6 ·
ikon 29/47. Konsol: `ERR_UNKNOWN_URL_SCHEME` + crty 403. Düşük kontrast 36 (1.1).

---

## Önerilen düzeltmeler (öncelik sırasıyla)

1. **Market 404**: uygulama backend'inde `/-tr/~market/` rotasını tanımla (veya linkleri kaldır).
2. **Ham `cdn::` değerleri**: img src bağlanan her yerde `Components.CdnUrl()` kullan (profil, popup, panel).
3. **Boş `src`**: `$src="..."` bağlanan img'lere başlangıç değeri ve `onerror` kullanıcı-varsayılan-avatarı.
4. **Çift id**: `context-menu-member` book'u DOM'a 3 kez ekleniyor - tek örnek tut veya id'leri ayrıştır.
5. **Kırık görseller**: `api.topluyo.com/app/icon/...` yerine yerel `/!cdn` yolu.
6. **Kontrast**: "Cihaz Bağla" ve "Ana Sayfayı Düzenle" metinlerinin renk değişkenlerini düzelt.
7. **`alt` ve `aria-label`**: dekoratif görsellerde `alt=""`, ikon butonlarına ad.
8. **Etiketsiz alanlar**: `<label for>` veya `aria-label` (özellikle ayarlar modalındaki 22 alan).
9. **`javascript:void(0)`**: Hero linklerini `<button>`/`role=button` yap.
10. **İşlenmemiş `$...` öznitelikleri**: değer atandıktan sonra özniteliği kaldır (ileri aşama).
11. **Eski ikon seti**: `ICON-MAP.md`'ye göre `documenter-icon` → `em-icon` geçişini sürdür (en yoğun: grup sayfası).

## Notlar / varsayımlar
- Kontrast analizi yaklaşıktır (en yakın opak ata arka planına göre hesaplanır; gradyan/yarı saydam katmanlarda sapabilir).
- "Sıfır boyutlu etkileşim" ve "işlenmemiş bağlama" bulguları çoğunlukla zararsız gürültüdür; listede şeffaflık için tutuldu.
- crty SDK 403'ü bizim kodumuzdan kaynaklanmaz; endpoint sunucu tarafında reddediyor.
- Otomatik tarama nadir yanlış pozitif üretebilir; kesin düzeltme öncesi ilgili görünüm elle açılmalı.

## Tam boyut yakalamaları

`D:\tmp\opencode\ui-capture.js` ile üretilir: `node D:\tmp\opencode\ui-capture.js`

<!-- CAPTURE:BASLANGIC -->

Son yakalama: 19.12.2026 17:53:34

| Sayfa | Boyut | Tür | Görsel |
|---|---|---|---|
| tanitim | 1280×800 | Masaüstü | [![ tanitim ](../ui-scan/capture/tanitim-masaustu-1280.png)](../ui-scan/capture/tanitim-masaustu-1280.png) |
| giris-sayfasi | 1280×800 | Masaüstü | [![ giris-sayfasi ](../ui-scan/capture/giris-sayfasi-masaustu-1280.png)](../ui-scan/capture/giris-sayfasi-masaustu-1280.png) |
| sunucular-paneli | 1280×800 | Masaüstü | [![ sunucular-paneli ](../ui-scan/capture/sunucular-paneli-masaustu-1280.png)](../ui-scan/capture/sunucular-paneli-masaustu-1280.png) |
| profil | 1280×800 | Masaüstü | [![ profil ](../ui-scan/capture/profil-masaustu-1280.png)](../ui-scan/capture/profil-masaustu-1280.png) |
| grup | 1280×800 | Masaüstü | [![ grup ](../ui-scan/capture/grup-masaustu-1280.png)](../ui-scan/capture/grup-masaustu-1280.png) |
| market | 1280×800 | Masaüstü | [![ market ](../ui-scan/capture/market-masaustu-1280.png)](../ui-scan/capture/market-masaustu-1280.png) |
| ayarlar | 1280×800 | Masaüstü | [![ ayarlar ](../ui-scan/capture/ayarlar-masaustu-1280.png)](../ui-scan/capture/ayarlar-masaustu-1280.png) |
| tanitim | 1440×900 | Masaüstü | [![ tanitim ](../ui-scan/capture/tanitim-masaustu-1440.png)](../ui-scan/capture/tanitim-masaustu-1440.png) |
| giris-sayfasi | 1440×900 | Masaüstü | [![ giris-sayfasi ](../ui-scan/capture/giris-sayfasi-masaustu-1440.png)](../ui-scan/capture/giris-sayfasi-masaustu-1440.png) |
| sunucular-paneli | 1440×900 | Masaüstü | [![ sunucular-paneli ](../ui-scan/capture/sunucular-paneli-masaustu-1440.png)](../ui-scan/capture/sunucular-paneli-masaustu-1440.png) |
| profil | 1440×900 | Masaüstü | [![ profil ](../ui-scan/capture/profil-masaustu-1440.png)](../ui-scan/capture/profil-masaustu-1440.png) |
| grup | 1440×900 | Masaüstü | [![ grup ](../ui-scan/capture/grup-masaustu-1440.png)](../ui-scan/capture/grup-masaustu-1440.png) |
| market | 1440×900 | Masaüstü | [![ market ](../ui-scan/capture/market-masaustu-1440.png)](../ui-scan/capture/market-masaustu-1440.png) |
| ayarlar | 1440×900 | Masaüstü | [![ ayarlar ](../ui-scan/capture/ayarlar-masaustu-1440.png)](../ui-scan/capture/ayarlar-masaustu-1440.png) |
| tanitim | 1920×1080 | Masaüstü | [![ tanitim ](../ui-scan/capture/tanitim-masaustu-1920.png)](../ui-scan/capture/tanitim-masaustu-1920.png) |
| giris-sayfasi | 1920×1080 | Masaüstü | [![ giris-sayfasi ](../ui-scan/capture/giris-sayfasi-masaustu-1920.png)](../ui-scan/capture/giris-sayfasi-masaustu-1920.png) |
| sunucular-paneli | 1920×1080 | Masaüstü | [![ sunucular-paneli ](../ui-scan/capture/sunucular-paneli-masaustu-1920.png)](../ui-scan/capture/sunucular-paneli-masaustu-1920.png) |
| profil | 1920×1080 | Masaüstü | [![ profil ](../ui-scan/capture/profil-masaustu-1920.png)](../ui-scan/capture/profil-masaustu-1920.png) |
| grup | 1920×1080 | Masaüstü | [![ grup ](../ui-scan/capture/grup-masaustu-1920.png)](../ui-scan/capture/grup-masaustu-1920.png) |
| market | 1920×1080 | Masaüstü | [![ market ](../ui-scan/capture/market-masaustu-1920.png)](../ui-scan/capture/market-masaustu-1920.png) |
| ayarlar | 1920×1080 | Masaüstü | [![ ayarlar ](../ui-scan/capture/ayarlar-masaustu-1920.png)](../ui-scan/capture/ayarlar-masaustu-1920.png) |
| tanitim | 1024×768 | Tablet | [![ tanitim ](../ui-scan/capture/tanitim-tablet-1024.png)](../ui-scan/capture/tanitim-tablet-1024.png) |
| giris-sayfasi | 1024×768 | Tablet | [![ giris-sayfasi ](../ui-scan/capture/giris-sayfasi-tablet-1024.png)](../ui-scan/capture/giris-sayfasi-tablet-1024.png) |
| sunucular-paneli | 1024×768 | Tablet | [![ sunucular-paneli ](../ui-scan/capture/sunucular-paneli-tablet-1024.png)](../ui-scan/capture/sunucular-paneli-tablet-1024.png) |
| profil | 1024×768 | Tablet | [![ profil ](../ui-scan/capture/profil-tablet-1024.png)](../ui-scan/capture/profil-tablet-1024.png) |
| grup | 1024×768 | Tablet | [![ grup ](../ui-scan/capture/grup-tablet-1024.png)](../ui-scan/capture/grup-tablet-1024.png) |
| market | 1024×768 | Tablet | [![ market ](../ui-scan/capture/market-tablet-1024.png)](../ui-scan/capture/market-tablet-1024.png) |
| ayarlar | 1024×768 | Tablet | [![ ayarlar ](../ui-scan/capture/ayarlar-tablet-1024.png)](../ui-scan/capture/ayarlar-tablet-1024.png) |
| tanitim | 768×1024 | Tablet | [![ tanitim ](../ui-scan/capture/tanitim-tablet-768.png)](../ui-scan/capture/tanitim-tablet-768.png) |
| giris-sayfasi | 768×1024 | Tablet | [![ giris-sayfasi ](../ui-scan/capture/giris-sayfasi-tablet-768.png)](../ui-scan/capture/giris-sayfasi-tablet-768.png) |
| sunucular-paneli | 768×1024 | Tablet | [![ sunucular-paneli ](../ui-scan/capture/sunucular-paneli-tablet-768.png)](../ui-scan/capture/sunucular-paneli-tablet-768.png) |
| profil | 768×1024 | Tablet | [![ profil ](../ui-scan/capture/profil-tablet-768.png)](../ui-scan/capture/profil-tablet-768.png) |
| grup | 768×1024 | Tablet | [![ grup ](../ui-scan/capture/grup-tablet-768.png)](../ui-scan/capture/grup-tablet-768.png) |
| market | 768×1024 | Tablet | [![ market ](../ui-scan/capture/market-tablet-768.png)](../ui-scan/capture/market-tablet-768.png) |
| ayarlar | 768×1024 | Tablet | [![ ayarlar ](../ui-scan/capture/ayarlar-tablet-768.png)](../ui-scan/capture/ayarlar-tablet-768.png) |
| tanitim | 390×844 | Mobil | [![ tanitim ](../ui-scan/capture/tanitim-mobil-390.png)](../ui-scan/capture/tanitim-mobil-390.png) |
| giris-sayfasi | 390×844 | Mobil | [![ giris-sayfasi ](../ui-scan/capture/giris-sayfasi-mobil-390.png)](../ui-scan/capture/giris-sayfasi-mobil-390.png) |
| sunucular-paneli | 390×844 | Mobil | [![ sunucular-paneli ](../ui-scan/capture/sunucular-paneli-mobil-390.png)](../ui-scan/capture/sunucular-paneli-mobil-390.png) |
| profil | 390×844 | Mobil | [![ profil ](../ui-scan/capture/profil-mobil-390.png)](../ui-scan/capture/profil-mobil-390.png) |
| grup | 390×844 | Mobil | [![ grup ](../ui-scan/capture/grup-mobil-390.png)](../ui-scan/capture/grup-mobil-390.png) |
| market | 390×844 | Mobil | [![ market ](../ui-scan/capture/market-mobil-390.png)](../ui-scan/capture/market-mobil-390.png) |
| ayarlar | 390×844 | Mobil | [![ ayarlar ](../ui-scan/capture/ayarlar-mobil-390.png)](../ui-scan/capture/ayarlar-mobil-390.png) |
| tanitim | 360×720 | Mobil | [![ tanitim ](../ui-scan/capture/tanitim-mobil-360.png)](../ui-scan/capture/tanitim-mobil-360.png) |
| giris-sayfasi | 360×720 | Mobil | [![ giris-sayfasi ](../ui-scan/capture/giris-sayfasi-mobil-360.png)](../ui-scan/capture/giris-sayfasi-mobil-360.png) |
| sunucular-paneli | 360×720 | Mobil | [![ sunucular-paneli ](../ui-scan/capture/sunucular-paneli-mobil-360.png)](../ui-scan/capture/sunucular-paneli-mobil-360.png) |
| profil | 360×720 | Mobil | [![ profil ](../ui-scan/capture/profil-mobil-360.png)](../ui-scan/capture/profil-mobil-360.png) |
| grup | 360×720 | Mobil | [![ grup ](../ui-scan/capture/grup-mobil-360.png)](../ui-scan/capture/grup-mobil-360.png) |
| market | 360×720 | Mobil | [![ market ](../ui-scan/capture/market-mobil-360.png)](../ui-scan/capture/market-mobil-360.png) |
| ayarlar | 360×720 | Mobil | [![ ayarlar ](../ui-scan/capture/ayarlar-mobil-360.png)](../ui-scan/capture/ayarlar-mobil-360.png) |

<!-- CAPTURE:BITIS -->

