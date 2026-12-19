# İkon entegrasyonu

1. `icons/` klasörünü, statik dosyaların servis edildiği yere koyun (varsayılan yol: `/icons/`).
   Router `/!cdn` üzerinden servis ediyorsa `head-snippet.html` ve `site.webmanifest` içindeki yolları güncelleyin.
2. `head-snippet.html` içeriğini `!INDEX/index.go.html` içindeki `<head>`e ekleyin; mevcut eski favicon/`theme-color` satırlarını kaldırın.
3. `favicon.ico` aynı zamanda sitenin kök dizininde (`/favicon.ico`) olmalı; birçok istemci doğrudan bunu ister.
4. Derleyin; `frontend/build/` ile `backend/public/` içeriğinin aynı olduğunu doğrulayın, `go build` ile uygulamayı yeniden derleyip yığını yeniden başlatın.
5. Kontrol: sekmede ikon görünüyor mu, `/icons/site.webmanifest` 200 dönüyor mu, paylaşım önizlemesi çıkıyor mu.

Not: `og-image.png` sadece logo içerir, yazı yok. İsim yazısı eklemek istersen Space Grotesk ile `og-image`'ı yeniden üretmek gerekir.
