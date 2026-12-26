# Ajan düzeltmeleri (ajan/duzeltmeler)

## 1. Profil / sunucu avatarı ve banner görselleri
Belirti: kullanıcı profil görselleri, sunucu (group) ikonları ve kullanıcı/sunucu bannerları bozuk görünüyordu.

Kök neden: `/!cdn` yerel CDN kökü `.storage/cdn.topluyo.com` neredeyse boştu; DB'deki `CDN::/...` yollarına karşılık gelen `.webp` dosyaları yoktu ve `router.js` eksik dosyada `404 not found` dönüyordu.

Çözüm:
- `D:\webdn\cdn.topluyo.com` ve `D:\topluyo-new\.yedek\2026-12-19_2047\cdn` içindeki geçerli orijinal görseller `.storage/cdn.topluyo.com/{profile,group,banner}` altına geri yüklendi (bozuk 9–11 baytlık dosyalar atlandı).
- DB'deki 9 `CDN::/` yolunun tamamı artık geçerli orijinal dosyaya karşılık geliyor (DB değiştirilmedi).
- `router.js`: `.storage/cdn.topluyo.com` CDN köklerinin başına eklendi; eksik dosya durumunda bozuk ikon yerine türüne göre (`profile`, `group`, `banner`) varsayılan görsel döndürülüyor.

Doğrulama: `https://engelsizmeydan.engelsizforum.com/!cdn/...` için 9 yolun tamamı 200 + geçerli WebP; giriş yokken ve giriş yapılmışken bozuk `<img>` ve 404 sayısı 0.

Ek önlem (önbellek): eski 404 yanıtları Cloudflare PoP'larında ve tarayıcıda `max-age=14400` ile saklanabildiğinden:
- `router.js` `/!cdn` yanıtlarına `Cache-Control: no-cache, must-revalidate` (404 için `no-store`) ekler.
- `Components.CdnUrl` yerel `CDN::/` adreslerine `?v=20261226` sürüm parametresi ekler; böylece eski önbellekli URL'ler atlanır (router query'yi yok sayar).

## 2. Google / Kick girişi (ortam ayarı, `.env` commit edilmez)
`sites/auth.topluyo.com/.env` içindeki `MYSQL_DSN` `/db_crty` gösterdiği için OAuth oturumları `db_crty.session`'a yazılıyor, `apis` servisi ise `db.session`'ı okuyordu. `.env` değeri `/db` olarak düzeltildi ve `auth.exe` yeniden başlatıldı. `.env` dosyası commit'lenmez; bu not yalnızca kayıt amaçlıdır.
