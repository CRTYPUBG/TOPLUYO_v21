# opencode'a verilecek talimat (kopyala-yapıştır)

Önce `yedekle.bat` (veya `powershell -ExecutionPolicy Bypass -File yedekle.ps1`) çalıştır. Etiket, yedek dalı ve zip oluştuğunu doğrulamadan HİÇBİR dosyayı değiştirme. Çalışma dalı `tasarim-gecisi`; `main`'e dokunma, izin almadan push etme.

## Çalışma kuralları
1. `sites/app.topluyo.com/frontend/rendex` altındaki dosyalar `{{ ... }}` şablon parçalarıdır. Şablon ifadelerine, `Lang()` çağrılarına ve `$Base.get(...)` kullanımına dokunma. Dosyanın tamamını regex ile toplu değiştirme; önce `--dry-run`/diff göster, sonra uygula.
2. Her aşama ayrı commit. Her aşamadan sonra: `python scripts/lint_design.py sites/app.topluyo.com/frontend/rendex` (sayı düşmeli), `build.sh`, `frontend/build` ile `backend/public` eşitliği, yığını yeniden başlat, giriş + DM + profil ekranlarını elle aç. Bozulma varsa o commit'i geri al.
3. Lint bir bulguyu yanlış alarm gibi gösteriyorsa (örn. şablon üretimi, gizli alan) düzeltme, bana bildir.

## Aşama 1: güvenli erişilebilirlik düzeltmeleri (davranışı değiştirmez)
- `target="_blank"` → `rel="noopener noreferrer"` ekle (16).
- `outline:none/0` olan 2-3 yer → `:focus-visible` ile `3px solid var(--em-focus)` halkası.
- Yalnızca ikonlu 1 düğmeye `aria-label` (mevcut `Lang()` anahtarını kullan).
- Giriş sayfasında/ana kabukta `id="main"` hedefi + "Ana içeriğe geç" bağlantısı (1).
- **Form alanı (78):** `placeholder="{{ Lang('...') }}"` olanlara aynı ifadeyle `aria-label="{{ Lang('...') }}"` ekle. Placeholder'ı olmayanlar için `<label>` ya da anlamlı `aria-label` öner, uydurma.
- **`<img>` alt (87):** politika:
  - Yanında görünür ad olan avatar/ikon: `alt=""`.
  - Tek başına anlam taşıyan kullanıcı/sunucu görseli: `alt="{{ ... ad ifadesi ... }}"` (şablonda ad varsa onu kullan).
  - Logo: `alt="Engelsiz Meydan"`.
  - `icon`, `favicon` öznitelikli süs görselleri: `alt=""`.
  - Emin değilsen listele, tahmin etme.

## Aşama 2: yalnızca dokunduğun dosyalarda tasarım belirteçleri
- `assets/tokens.css`, `components.css`, `js/ui.js` dosyalarını ana sayfa kabuğuna bağla (yolu `rendex.php` sırasına göre doğrula; tokens en başta).
- 84 ham rengi + 35 satır içi rengi `var(--em-*)` ile değiştir; **yalnızca o commit'te açtığın dosyalarda**, tek seferde bütün uygulamada değil. Eşleme için `references/foundations.md` rol tablosu. Eşleşmeyen renkleri liste yap.
- Sıra: DM (`Message.Home`), profil, kullanıcı menüsü, ayarlar. Her biri için `assets/examples/*.html` referans düzendir.
- `transition: all` (12) → belirli özellikler; ham `z-index` (4) → `--em-z-*`.

## Aşama 3 (onayımla): bileşen göçü
Kullanıcı menüsü, ayarlar penceresi gibi ekranları `em-` bileşenlerine taşıma. Önce bir ekran, ekran görüntüsüyle karşılaştır, onay al.

## Kesinlikle yapma
- `DESIGN-1.md` (eski shadcn/React belgesi) kılavuz değildir; sil önerisi sun (onay bekle). `engelsizmeydan-ikonlar_web_önemli/` kopya klasörünü benim onayım olmadan silme.
- `.env` dosyalarını commit'leme.
